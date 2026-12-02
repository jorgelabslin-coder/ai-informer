import { Bookmark, BookmarkCheck, ExternalLink, Layers, Loader2, Sparkles } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { PartnerBlueprintResponse, PartnerBuildIdea } from '../types';

interface PartnerIdeasStudioProps {
  ideas: PartnerBuildIdea[];
  activeProviderFilter: string;
  savedIds: Set<string>;
  onToggleSaveIdea: (idea: PartnerBuildIdea) => void;
}

const PROVIDER_OPTIONS = [
  'Google Cloud',
  'AWS',
  'Microsoft Azure',
  'OpenAI',
  'Anthropic',
  'NVIDIA',
  'Hugging Face',
  'Databricks',
  'Snowflake',
  'Mistral AI',
  'Cohere',
  'Cloudflare',
];

const PARTNER_OPTIONS = [
  'Snowflake',
  'Databricks',
  'NVIDIA NIM',
  'Hugging Face',
  'LangChain',
  'Stripe',
  'Twilio',
  'Salesforce',
  'SAP',
  'GitHub',
  'Cloudflare',
  'Cohere Rerank',
];

const INDUSTRY_OPTIONS = [
  'Financial Compliance',
  'Healthcare & Life Sciences',
  'Manufacturing & Robotics',
  'Enterprise Legal',
  'Cloud Engineering & FinOps',
  'Supply Chain & Logistics',
  'Retail & Commerce',
  'Education & Training',
];

export default function PartnerIdeasStudio({
  ideas,
  activeProviderFilter,
  savedIds,
  onToggleSaveIdea,
}: PartnerIdeasStudioProps) {
  const [industryFilter, setIndustryFilter] = useState('All');
  const [primaryProvider, setPrimaryProvider] = useState(
    activeProviderFilter !== 'All' ? activeProviderFilter : 'Google Cloud'
  );
  const [secondaryPartner, setSecondaryPartner] = useState('Snowflake');
  const [industry, setIndustry] = useState('Financial Compliance');
  const [goal, setGoal] = useState('');

  useEffect(() => {
    if (activeProviderFilter !== 'All') {
      setPrimaryProvider(activeProviderFilter);
    }
  }, [activeProviderFilter]);

  const [blueprint, setBlueprint] = useState<PartnerBlueprintResponse | null>(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const industries = useMemo(() => {
    return ['All', ...Array.from(new Set(ideas.map((i) => i.industry)))];
  }, [ideas]);

  const filteredIdeas = useMemo(() => {
    return ideas.filter((idea) => {
      const industryMatch = industryFilter === 'All' || idea.industry === industryFilter;
      const providerMatch =
        activeProviderFilter === 'All' ||
        idea.primaryProvider.toLowerCase().includes(activeProviderFilter.toLowerCase()) ||
        idea.partnerStack.some((p) =>
          p.toLowerCase().includes(activeProviderFilter.toLowerCase())
        );
      return industryMatch && providerMatch;
    });
  }, [ideas, industryFilter, activeProviderFilter]);

  const handleSynthesize = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    setError(null);

    try {
      const res = await fetch('/api/partner-idea', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          primaryProvider: primaryProvider.trim() || 'Google Cloud',
          secondaryPartner: secondaryPartner.trim() || 'Any Partner',
          industry: industry.trim() || 'Enterprise Operations',
          goal: goal.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to synthesize partner blueprint.');
      }
      setBlueprint(data as PartnerBlueprintResponse);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate blueprint.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <section id="partner-ideas" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-b border-[#232938]">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div className="max-w-2xl">
          <p className="text-xs font-mono uppercase tracking-widest text-[#7AA2F7] mb-2">
            03. Partner &amp; Provider Ideas Studio
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F3F4F6] mb-3">
            Cross-Provider Architecture &amp; Build Blueprints
          </h2>
          <p className="text-sm sm:text-base text-[#A6AEBE] leading-relaxed">
            Explore vetted multi-vendor AI project ideas or pair any primary provider with any ecosystem partner to synthesize a grounded 30-day architecture and certification plan.
          </p>
        </div>

        <select
          aria-label="Filter build ideas by industry"
          value={industryFilter}
          onChange={(e) => setIndustryFilter(e.target.value)}
          className="px-3 py-2 text-xs bg-[#141822] border border-[#252C3C] rounded-md text-[#E5E7EB] focus:outline-none focus:border-[#60A5FA] self-start lg:self-auto"
        >
          {industries.map((ind) => (
            <option key={ind} value={ind}>
              {ind === 'All' ? 'All Industries' : ind}
            </option>
          ))}
        </select>
      </div>

      {/* Interactive Partner Idea Synthesizer */}
      <div className="mb-12 bg-[#121620] border border-[#232938] rounded-md p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row gap-8">
          <form onSubmit={handleSynthesize} className="lg:w-5/12 space-y-4">
            <div>
              <h3 className="font-serif text-xl font-semibold text-[#F3F4F6] mb-1">
                Synthesize a Custom Partner Idea
              </h3>
              <p className="text-xs text-[#8B93A7]">
                Type or select any AI provider and any partner system—cloud, data, ERP, or payments.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="synth-provider" className="block text-xs font-semibold text-[#D1D5DB] mb-1">
                  Primary Provider
                </label>
                <input
                  id="synth-provider"
                  list="synth-provider-list"
                  type="text"
                  value={primaryProvider}
                  onChange={(e) => setPrimaryProvider(e.target.value)}
                  placeholder="e.g., Google Cloud, Groq..."
                  className="w-full px-3 py-2 text-xs bg-[#0D1017] border border-[#252C3C] rounded-md text-[#EDEFF2] placeholder:text-[#6B7280] focus:outline-none focus:border-[#60A5FA]"
                />
                <datalist id="synth-provider-list">
                  {PROVIDER_OPTIONS.map((p) => (
                    <option key={p} value={p} />
                  ))}
                </datalist>
              </div>

              <div>
                <label htmlFor="synth-partner" className="block text-xs font-semibold text-[#D1D5DB] mb-1">
                  Ecosystem Partner
                </label>
                <input
                  id="synth-partner"
                  list="synth-partner-list"
                  type="text"
                  value={secondaryPartner}
                  onChange={(e) => setSecondaryPartner(e.target.value)}
                  placeholder="e.g., Snowflake, Stripe..."
                  className="w-full px-3 py-2 text-xs bg-[#0D1017] border border-[#252C3C] rounded-md text-[#EDEFF2] placeholder:text-[#6B7280] focus:outline-none focus:border-[#60A5FA]"
                />
                <datalist id="synth-partner-list">
                  {PARTNER_OPTIONS.map((p) => (
                    <option key={p} value={p} />
                  ))}
                </datalist>
              </div>
            </div>

            <div>
              <label htmlFor="synth-industry" className="block text-xs font-semibold text-[#D1D5DB] mb-1">
                Target Industry or Domain
              </label>
              <input
                id="synth-industry"
                list="synth-industry-list"
                type="text"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#0D1017] border border-[#252C3C] rounded-md text-[#EDEFF2] focus:outline-none focus:border-[#60A5FA]"
              />
              <datalist id="synth-industry-list">
                {INDUSTRY_OPTIONS.map((ind) => (
                  <option key={ind} value={ind} />
                ))}
              </datalist>
            </div>

            <div>
              <label htmlFor="synth-goal" className="block text-xs font-semibold text-[#D1D5DB] mb-1">
                Specific Objective (Optional)
              </label>
              <input
                id="synth-goal"
                type="text"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                placeholder="e.g., automated invoice audit, multilingual voice intake"
                className="w-full px-3 py-2 text-xs bg-[#0D1017] border border-[#252C3C] rounded-md text-[#EDEFF2] placeholder:text-[#6B7280] focus:outline-none focus:border-[#60A5FA]"
              />
            </div>

            <button
              type="submit"
              disabled={generating}
              className="w-full px-4 py-2.5 text-xs font-semibold text-white bg-[#2563EB] rounded-md hover:bg-[#1D4ED8] disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
            >
              {generating ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Synthesizing Partner Blueprint...</span>
                </>
              ) : (
                <>
                  <Layers className="w-3.5 h-3.5" />
                  <span>Generate Partner Idea</span>
                </>
              )}
            </button>
          </form>

          {/* Synthesizer Output */}
          <div className="lg:w-7/12 lg:border-l lg:border-[#232938] lg:pl-8">
            {error && (
              <div role="alert" className="p-4 bg-red-950/40 border border-red-800/60 rounded-md text-xs text-red-200">
                {error}
              </div>
            )}

            {!blueprint && !generating && !error && (
              <div className="h-full flex flex-col justify-center py-6">
                <p className="text-xs font-mono uppercase tracking-wider text-[#6B7280] mb-2">
                  Architectural Output Canvas
                </p>
                <h4 className="font-serif text-lg font-medium text-[#F3F4F6] mb-2">
                  Pair any model provider with any enterprise partner
                </h4>
                <p className="text-sm text-[#A6AEBE] leading-relaxed mb-4">
                  Generated blueprints use Search Grounding to combine real partner integrations with a 3-step technical flow, recommended certifications for your engineering team, and 4-week MVP milestones.
                </p>
                <div className="flex flex-wrap gap-2">
                  {[
                    { p1: 'AWS', p2: 'Anthropic Claude', ind: 'Healthcare & Life Sciences' },
                    { p1: 'Microsoft Azure', p2: 'SAP', ind: 'Supply Chain & Logistics' },
                    { p1: 'Cloudflare', p2: 'Mistral AI', ind: 'Retail & Commerce' },
                  ].map((combo) => (
                    <button
                      key={`${combo.p1}-${combo.p2}`}
                      type="button"
                      onClick={() => {
                        setPrimaryProvider(combo.p1);
                        setSecondaryPartner(combo.p2);
                        setIndustry(combo.ind);
                      }}
                      className="px-3 py-1.5 text-xs text-[#D1D5DB] bg-[#161B26] border border-[#252C3C] rounded-md hover:border-[#60A5FA] hover:text-[#93C5FD] transition-colors whitespace-nowrap shrink-0"
                    >
                      {combo.p1} + {combo.p2}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {generating && (
              <div className="py-10 flex items-center gap-3 text-sm text-[#A6AEBE]">
                <Loader2 className="w-4 h-4 animate-spin text-[#7AA2F7]" />
                <span>
                  Researching {primaryProvider} + {secondaryPartner} integration patterns for {industry}...
                </span>
              </div>
            )}

            {blueprint && !generating && (
              <div className="space-y-5">
                <div>
                  <p className="text-xs font-mono text-[#7AA2F7] mb-1">
                    {blueprint.primaryProvider} + {blueprint.secondaryPartner} · {blueprint.industry}
                  </p>
                  <h4 className="font-serif text-2xl font-semibold text-[#F3F4F6] mb-2">
                    {blueprint.title}
                  </h4>
                  <p className="text-sm text-[#D1D5DB] leading-relaxed">
                    {blueprint.executiveSummary}
                  </p>
                </div>

                <div className="p-4 bg-[#161B26] border border-[#252C3C] rounded-md">
                  <p className="text-xs font-semibold text-[#F3F4F6] mb-1">Partner Technical Synergy</p>
                  <p className="text-xs text-[#A6AEBE] leading-relaxed">{blueprint.partnerSynergy}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs font-mono uppercase tracking-wider text-[#8B93A7] mb-2">
                      Architecture Flow
                    </p>
                    <ol className="space-y-2 text-xs text-[#D1D5DB] list-decimal list-inside">
                      {blueprint.architectureSteps.map((step, idx) => (
                        <li key={idx} className="leading-relaxed">
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div>
                    <p className="text-xs font-mono uppercase tracking-wider text-[#8B93A7] mb-2">
                      30-Day MVP Milestones
                    </p>
                    <ul className="space-y-2 text-xs text-[#D1D5DB]">
                      {blueprint.thirtyDayMilestones.map((m, idx) => (
                        <li key={idx} className="leading-relaxed">
                          <span className="font-mono text-[#6B7280] mr-1.5">0{idx + 1}.</span>
                          {m}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {blueprint.recommendedCertifications.length > 0 && (
                  <div className="pt-3 border-t border-[#232938]">
                    <p className="text-xs font-mono uppercase tracking-wider text-[#8B93A7] mb-2">
                      Aligned Partner Certifications
                    </p>
                    <div className="space-y-1.5">
                      {blueprint.recommendedCertifications.map((cert, idx) => (
                        <p key={idx} className="text-xs text-[#D1D5DB]">
                          <strong className="text-[#F3F4F6]">
                            {cert.provider} — {cert.credential}:
                          </strong>{' '}
                          {cert.whyItMatters}
                        </p>
                      ))}
                    </div>
                  </div>
                )}

                {blueprint.sources.length > 0 && (
                  <div className="pt-3 border-t border-[#232938] flex flex-wrap gap-4">
                    {blueprint.sources.slice(0, 5).map((src) => (
                      <a
                        key={src.uri}
                        href={src.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-[#7AA2F7] hover:underline inline-flex items-center gap-1 max-w-xs truncate"
                      >
                        <span className="truncate">{src.title}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Curated Partner Build Ideas Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredIdeas.map((idea) => {
          const isSaved = savedIds.has(idea.id);
          return (
            <article
              key={idea.id}
              className="p-6 bg-[#121620] border border-[#232938] rounded-md flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#8B93A7] mb-2.5">
                  <span className="font-mono tabular-nums text-[#6B7280]">{idea.code}</span>
                  <button
                    type="button"
                    onClick={() => onToggleSaveIdea(idea)}
                    aria-label={isSaved ? 'Remove idea from reading list' : 'Save idea to reading list'}
                    className="p-1 text-[#8B93A7] hover:text-[#7AA2F7]"
                  >
                    {isSaved ? (
                      <BookmarkCheck className="w-4 h-4 text-[#7AA2F7]" />
                    ) : (
                      <Bookmark className="w-4 h-4" />
                    )}
                  </button>
                </div>

                <p className="text-xs font-medium text-[#7AA2F7] mb-1.5">
                  {idea.industry} · {idea.complexity}
                </p>

                <h3 className="font-serif text-xl font-semibold text-[#F3F4F6] leading-snug mb-2.5">
                  {idea.title}
                </h3>

                <p className="text-sm text-[#A6AEBE] leading-relaxed mb-4">
                  {idea.summary}
                </p>

                <div className="py-3 border-y border-[#232938] mb-4 text-xs">
                  <p className="text-[#8B93A7] mb-1">Partner Stack</p>
                  <p className="font-medium text-[#F3F4F6]">
                    {idea.primaryProvider} · {idea.partnerStack.join(' · ')}
                  </p>
                </div>

                <ol className="space-y-1.5 text-xs text-[#A6AEBE] mb-4">
                  {idea.architectureSteps.map((step, index) => (
                    <li key={index} className="leading-relaxed">
                      <span className="font-mono text-[#6B7280] mr-1.5">0{index + 1}.</span>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>

              <div className="pt-3 border-t border-[#232938] space-y-1.5 text-xs">
                <p className="text-[#D1D5DB]">
                  <span className="font-semibold text-[#F3F4F6]">Cert Alignment: </span>
                  {idea.alignedCertification}
                </p>
                <p className="text-[#8B93A7]">{idea.monetizationOrImpact}</p>
                <button
                  type="button"
                  onClick={() => {
                    setPrimaryProvider(idea.primaryProvider);
                    setSecondaryPartner(idea.partnerStack[0] || '');
                    setIndustry(idea.industry);
                    setGoal(`Extend ${idea.title}`);
                    window.scrollTo({ top: document.getElementById('partner-ideas')?.offsetTop ? document.getElementById('partner-ideas')!.offsetTop - 70 : 0, behavior: 'smooth' });
                  }}
                  className="pt-2 text-xs font-semibold text-[#7AA2F7] hover:underline inline-flex items-center gap-1"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Customize in Synthesizer</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
