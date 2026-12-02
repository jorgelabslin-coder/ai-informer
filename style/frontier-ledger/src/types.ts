export type DispatchCategory =
  | 'Model Releases'
  | 'Certifications'
  | 'Partner Ecosystems'
  | 'Build Ideas';

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface EditorialDispatch {
  id: string;
  accessionCode: string;
  category: DispatchCategory;
  provider: string;
  partners: string[];
  title: string;
  deck: string;
  author: string;
  role: string;
  publishedAt: string;
  readTime: string;
  image?: string;
  imageCaption?: string;
  pullQuote?: string;
  body: string[];
  keyTakeaways: string[];
  citations: GroundingSource[];
  tier: 'lead' | 'secondary' | 'wire';
}

export type CertificationLevel =
  | 'Foundational'
  | 'Associate'
  | 'Professional'
  | 'Specialty';

export interface CertificationItem {
  id: string;
  examCode: string;
  title: string;
  provider: string;
  level: CertificationLevel;
  durationMinutes: number;
  feeUsd: number;
  lastUpdated: string;
  recentNews: string;
  summary: string;
  domains: { name: string; weight: string }[];
  officialUrl: string;
  prepNote: string;
}

export interface PartnerBuildIdea {
  id: string;
  code: string;
  title: string;
  summary: string;
  primaryProvider: string;
  partnerStack: string[];
  industry: string;
  complexity: 'Weekend Prototype' | 'Production MVP' | 'Enterprise Scale';
  architectureSteps: string[];
  alignedCertification: string;
  monetizationOrImpact: string;
}

export interface ProviderProfile {
  id: string;
  name: string;
  category: 'Hyperscaler' | 'Frontier Lab' | 'Hardware & Inference' | 'Data & Tooling';
  flagshipStack: string;
  partnerProgram: string;
  certificationCount: number;
  recentHeadline: string;
  docsUrl: string;
}

export interface LiveBriefingItem {
  headline: string;
  category: string;
  provider: string;
  dateLabel: string;
  summary: string;
  actionableIdea: string;
  certificationAngle: string;
}

export interface LiveBriefingResponse {
  topic: string;
  provider: string;
  editorialOverview: string;
  items: LiveBriefingItem[];
  sources: GroundingSource[];
  searchQueries: string[];
  generatedAt: string;
}

export interface PartnerBlueprintResponse {
  title: string;
  executiveSummary: string;
  primaryProvider: string;
  secondaryPartner: string;
  industry: string;
  partnerSynergy: string;
  architectureSteps: string[];
  recommendedCertifications: {
    provider: string;
    credential: string;
    whyItMatters: string;
  }[];
  thirtyDayMilestones: string[];
  sources: GroundingSource[];
  generatedAt: string;
}

export interface SavedBookmark {
  id: string;
  kind: 'dispatch' | 'certification' | 'idea' | 'live';
  title: string;
  subtitle: string;
  provider: string;
  savedAt: string;
}
