import "dotenv/config";
import express from "express";
import type { Request, Response } from "express";
import fs from "fs";
import { createServer as createHttpServer } from "http";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw Object.assign(
      new Error("GEMINI_API_KEY is not configured in server secrets."),
      { statusCode: 400 }
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function extractJsonObject<T>(rawText: string): T | null {
  const trimmed = rawText.trim();
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : trimmed;

  try {
    return JSON.parse(candidate) as T;
  } catch {
    const firstBrace = candidate.indexOf("{");
    const lastBrace = candidate.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      try {
        return JSON.parse(candidate.slice(firstBrace, lastBrace + 1)) as T;
      } catch {
        return null;
      }
    }
    return null;
  }
}

interface GroundingChunkLike {
  web?: {
    uri?: string;
    title?: string;
  };
}

function extractSources(
  chunks: GroundingChunkLike[] | undefined
): { title: string; uri: string }[] {
  if (!Array.isArray(chunks)) return [];
  const seen = new Set<string>();
  const results: { title: string; uri: string }[] = [];

  for (const chunk of chunks) {
    const uri = chunk?.web?.uri;
    const title = chunk?.web?.title;
    if (uri && !seen.has(uri)) {
      seen.add(uri);
      results.push({
        uri,
        title: title || uri,
      });
    }
  }
  return results;
}

function mapGeminiError(err: unknown): { status: number; message: string } {
  const errObj = err as { status?: number; statusCode?: number; message?: string };
  const status = errObj?.statusCode || errObj?.status || 500;
  const rawMessage = errObj?.message || "Failed to retrieve live AI intelligence.";

  if (status === 403 || rawMessage.includes("PERMISSION_DENIED") || rawMessage.includes("API_KEY_INVALID")) {
    return {
      status: 403,
      message: "Gemini API key was rejected or missing permissions. Verify your GEMINI_API_KEY in Settings > Secrets.",
    };
  }
  if (status === 429 || rawMessage.includes("RESOURCE_EXHAUSTED")) {
    return {
      status: 429,
      message: "Rate limit reached on the Gemini API quota. Please wait a moment and retry.",
    };
  }
  return {
    status: status >= 400 && status < 600 ? status : 500,
    message: rawMessage,
  };
}

const app = express();
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

app.post("/api/live-briefing", async (req: Request, res: Response) => {
  try {
    const body = req.body as {
      topic?: string;
      provider?: string;
      query?: string;
    };
    const topic = (body.topic || "AI News").trim().slice(0, 80);
    const provider = (body.provider || "All Providers").trim().slice(0, 80);
    const customQuery = (body.query || "").trim().slice(0, 160);

    const todayLabel = new Date().toISOString().slice(0, 10);
    const ai = getGeminiClient();

    const prompt = `Today's date is ${todayLabel}. Use Google Search to find the most current, factual developments for:
- Beat / Focus: ${topic}
- Provider or Partner Ecosystem: ${provider}
${customQuery ? `- Specific Topic / Question: ${customQuery}` : ""}

Cover concrete developments across:
1. Latest AI model, SDK, platform, or partner news
2. Relevant AI & cloud certification updates, new exams, syllabus changes, or free training/voucher initiatives
3. Practical product or engineering build ideas leveraging ${provider === "All Providers" ? "leading AI providers and partner integrations" : provider + " and its partner ecosystem"}.

Return strictly valid JSON (no commentary outside JSON) matching this schema:
{
  "editorialOverview": "2-3 sentence crisp broadsheet summary synthesizing what changed recently.",
  "items": [
    {
      "headline": "Specific factual headline",
      "category": "Model Releases | Certifications | Partner Ecosystems | Build Ideas",
      "provider": "Primary provider or partner name",
      "dateLabel": "Month Year or Recent date found in search",
      "summary": "2-3 sentence factual summary grounded in search results.",
      "actionableIdea": "One concrete engineering or business idea teams can build from this update.",
      "certificationAngle": "Relevant certification, exam track, or credential path to validate this skill."
    }
  ]
}
Provide 4 distinct, high-signal items.`;

    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: prompt,
      config: {
        systemInstruction:
          "You are the senior technology editor of Frontier Ledger. Always ground facts in Google Search results, never invent exam codes or fake release dates, and output clean JSON.",
        tools: [{ googleSearch: {} }],
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });

    const rawText = response.text ?? "";
    const parsed = extractJsonObject<{
      editorialOverview?: string;
      items?: Array<{
        headline?: string;
        category?: string;
        provider?: string;
        dateLabel?: string;
        summary?: string;
        actionableIdea?: string;
        certificationAngle?: string;
      }>;
    }>(rawText);

    const groundingMetadata = response.candidates?.[0]?.groundingMetadata as
      | {
          groundingChunks?: GroundingChunkLike[];
          webSearchQueries?: string[];
        }
      | undefined;

    const sources = extractSources(groundingMetadata?.groundingChunks);
    const searchQueries = groundingMetadata?.webSearchQueries ?? [];

    if (!parsed || !Array.isArray(parsed.items) || parsed.items.length === 0) {
      res.json({
        topic,
        provider,
        editorialOverview:
          rawText.slice(0, 500) ||
          "Live search briefing completed, though structured extraction returned prose.",
        items: [
          {
            headline: `${provider} — ${topic} Intelligence Note`,
            category: topic,
            provider,
            dateLabel: todayLabel,
            summary: rawText.slice(0, 600),
            actionableIdea: "Review the cited partner documentation links below to prototype an integration.",
            certificationAngle: "Verify current provider AI certification tracks in the Certifications Desk.",
          },
        ],
        sources,
        searchQueries,
        generatedAt: new Date().toISOString(),
      });
      return;
    }

    res.json({
      topic,
      provider,
      editorialOverview: parsed.editorialOverview || "",
      items: parsed.items.map((item) => ({
        headline: item.headline || "Untitled Dispatch",
        category: item.category || topic,
        provider: item.provider || provider,
        dateLabel: item.dateLabel || todayLabel,
        summary: item.summary || "",
        actionableIdea: item.actionableIdea || "",
        certificationAngle: item.certificationAngle || "",
      })),
      sources,
      searchQueries,
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    const mapped = mapGeminiError(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

app.post("/api/partner-idea", async (req: Request, res: Response) => {
  try {
    const body = req.body as {
      primaryProvider?: string;
      secondaryPartner?: string;
      industry?: string;
      goal?: string;
    };

    const primaryProvider = (body.primaryProvider || "Google Cloud").trim().slice(0, 80);
    const secondaryPartner = (body.secondaryPartner || "Any Ecosystem Partner").trim().slice(0, 80);
    const industry = (body.industry || "Enterprise Operations").trim().slice(0, 80);
    const goal = (body.goal || "").trim().slice(0, 200);

    const ai = getGeminiClient();

    const prompt = `Use Google Search to verify current capabilities, SDKs, partner integrations, and official certifications for:
- Primary AI/Cloud Provider: ${primaryProvider}
- Ecosystem Partner / Integration: ${secondaryPartner}
- Target Industry / Domain: ${industry}
${goal ? `- Specific Objective: ${goal}` : ""}

Synthesize a grounded, production-realistic AI build blueprint combining ${primaryProvider} with ${secondaryPartner}.
Return strictly valid JSON matching this schema:
{
  "title": "Concise, authoritative project title",
  "executiveSummary": "2-3 sentence summary of what the system solves and why this partner stack fits.",
  "partnerSynergy": "How ${primaryProvider} and ${secondaryPartner} complement each other technically.",
  "architectureSteps": [
    "Step 1: Ingestion & grounding...",
    "Step 2: Model orchestration...",
    "Step 3: Evaluation, security & telemetry..."
  ],
  "recommendedCertifications": [
    {
      "provider": "Provider or partner name",
      "credential": "Real certification or course track name",
      "whyItMatters": "1 sentence on what capability it validates for this build."
    }
  ],
  "thirtyDayMilestones": [
    "Week 1...",
    "Week 2...",
    "Week 3...",
    "Week 4..."
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-4-hydrogen",
      contents: prompt,
      config: {
        systemInstruction:
          "You are a principal solutions architect writing for Frontier Ledger. Ground every provider service and certification name via Google Search. Output strictly valid JSON.",
        tools: [{ googleSearch: {} }],
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });

    const rawText = response.text ?? "";
    const parsed = extractJsonObject<{
      title?: string;
      executiveSummary?: string;
      partnerSynergy?: string;
      architectureSteps?: string[];
      recommendedCertifications?: Array<{
        provider?: string;
        credential?: string;
        whyItMatters?: string;
      }>;
      thirtyDayMilestones?: string[];
    }>(rawText);

    const groundingMetadata = response.candidates?.[0]?.groundingMetadata as
      | { groundingChunks?: GroundingChunkLike[] }
      | undefined;

    const sources = extractSources(groundingMetadata?.groundingChunks);

    if (!parsed || !parsed.title) {
      res.status(502).json({
        error: "Unable to parse structured partner blueprint from model response. Please try refining the provider or industry.",
      });
      return;
    }

    res.json({
      title: parsed.title,
      executiveSummary: parsed.executiveSummary || "",
      primaryProvider,
      secondaryPartner,
      industry,
      partnerSynergy: parsed.partnerSynergy || "",
      architectureSteps: Array.isArray(parsed.architectureSteps) ? parsed.architectureSteps : [],
      recommendedCertifications: Array.isArray(parsed.recommendedCertifications)
        ? parsed.recommendedCertifications.map((c) => ({
            provider: c.provider || primaryProvider,
            credential: c.credential || "Provider AI Track",
            whyItMatters: c.whyItMatters || "",
          }))
        : [],
      thirtyDayMilestones: Array.isArray(parsed.thirtyDayMilestones) ? parsed.thirtyDayMilestones : [],
      sources,
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    const mapped = mapGeminiError(err);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

async function startServer() {
  const httpServer = createHttpServer(app);

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Frontier Ledger server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
