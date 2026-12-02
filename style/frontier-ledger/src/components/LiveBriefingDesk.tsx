import { Bookmark, BookmarkCheck, ExternalLink, Globe, Loader2, RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { LiveBriefingItem, LiveBriefingResponse } from '../types';

interface LiveBriefingDeskProps {
  selectedProvider: string;
  briefing: LiveBriefingResponse | null;
  loading: boolean;
  error: string | null;
  onFetchBriefing: (params: { topic: string; provider: string; query: string }) => void;
  savedLiveIds: Set<string>;
  onToggleSaveLiveItem: (item: LiveBriefingItem) => void;
}

const TOPICS = [
  'AI News & Model Releases',
  'Certifications & Exam Updates',
  'Partner Ecosystems & Build Ideas',
];

const QUICK_PROVIDERS = [
  'All Providers',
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
  'Cloudflare',
];

export default function LiveBriefingDesk({
  selectedProvider,
  briefing,
  loading,
  error,
  onFetchBriefing,
  savedLiveIds,
  onToggleSaveLiveItem,
}: LiveBriefingDeskProps) {
  const [topic, setTopic] = useState(TOPICS[0]);
  const [providerInput, setProviderInput] = useState(
    selectedProvider === 'All' ? 'All Providers' : selectedProvider
  );
  const [customQuery, setCustomQuery] = useState('');

  useEffect(() => {
    setProviderInput(selectedProvider === 'All' ? 'All Providers' : selectedProvider);
  }, [selectedProvider]);

  useEffect(() => {
    if (briefing) {
      setProviderInput(briefing.provider);
      if (TOPICS.includes(briefing.topic)) {
        setTopic(briefing.topic);
      }
    }
  }, [briefing]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onFetchBriefing({
      topic,
      provider: providerInput.trim() || 'All Providers',
      query: customQuery.trim(),
    });
  };

  return (
    <section
      id="live-briefing"
      className="border-y border-[#232938] bg-[#11151E] py-14"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Control Column */}
          <div className="lg:col-span-4">
            <p className="text-xs font-mono uppercase tracking-widest text-[#7AA2F7] mb-2">
              01. Live Intelligence Desk
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#F3F4F6] mb-3">
              Search-Grounded Dispatches for Any Provider
            </h2>
            <p className="text-sm leading-relaxed text-[#A6AEBE] tracking-[0.005em] mb-6">
              Pull real-time news, certification syllabus announcements, and partner build angles across any cloud, silicon, or model provider with verified web citations.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="briefing-topic"
                  className="block text-xs font-semibold text-[#D1D5DB] mb-1.5"
                >
                  Coverage Beat
                </label>
                <select
                  id="briefing-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#0D1017] border border-[#252C3C] rounded-md text-[#EDEFF2] focus:outline-none focus:border-[#60A5FA]"
                >
                  {TOPICS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="briefing-provider"
                  className="block text-xs font-semibold text-[#D1D5DB] mb-1.5"
                >
                  Provider or Partner (Select or Type Any)
                </label>
                <input
                  id="briefing-provider"
                  list="provider-suggestions"
                  type="text"
                  value={providerInput}
                  onChange={(e) => setProviderInput(e.target.value)}
                  placeholder="e.g., Google Cloud, Groq, Perplexity, SAP..."
                  className="w-full px-3 py-2 text-sm bg-[#0D1017] border border-[#252C3C] rounded-md text-[#EDEFF2] placeholder:text-[#6B7280] focus:outline-none focus:border-[#60A5FA]"
                />
                <datalist id="provider-suggestions">
                  {QUICK_PROVIDERS.map((p) => (
                    <option key={p} value={p} />
                  ))}
                </datalist>
              </div>

              <div>
                <label
                  htmlFor="briefing-query"
                  className="block text-xs font-semibold text-[#D1D5DB] mb-1.5"
                >
                  Focus Topic (Optional)
                </label>
                <input
                  id="briefing-query"
                  type="text"
                  value={customQuery}
                  onChange={(e) => setCustomQuery(e.target.value)}
                  placeholder="e.g., free exam vouchers, MCP partners, agent SDKs"
                  className="w-full px-3 py-2 text-sm bg-[#0D1017] border border-[#252C3C] rounded-md text-[#EDEFF2] placeholder:text-[#6B7280] focus:outline-none focus:border-[#60A5FA]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full px-4 py-2.5 text-sm font-semibold text-white bg-[#2563EB] rounded-md hover:bg-[#1D4ED8] disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Searching Web Sources...</span>
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4" />
                    <span>Fetch Live Update</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Results Column */}
          <div className="lg:col-span-8">
            {error && (
              <div
                role="alert"
                className="p-5 bg-red-950/40 border border-red-800/60 rounded-md text-sm text-red-200 mb-4"
              >
                <p className="font-semibold mb-1">Unable to retrieve live briefing</p>
                <p className="text-red-300">{error}</p>
              </div>
            )}

            {!briefing && !loading && !error && (
              <div className="p-8 bg-[#161B26] border border-[#252C3C] rounded-md">
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#8B93A7] mb-3">
                  <Globe className="w-4 h-4 text-[#7AA2F7]" />
                  <span>Ready for Live Search Grounding</span>
                </div>
                <h3 className="font-serif text-xl font-semibold text-[#F3F4F6] mb-2">
                  Run a real-time intelligence briefing across any AI provider
                </h3>
                <p className="text-sm text-[#A6AEBE] leading-relaxed mb-6">
                  Select a beat and type any partner or provider name—whether a hyperscaler like AWS or Google Cloud, a frontier lab like Anthropic or Mistral, or specialized infrastructure like Groq, Together AI, or Salesforce—to pull current news, certification changes, and build ideas with direct source citations.
                </p>
                <div className="flex flex-wrap gap-2">
                  {[
                    { label: 'Google Cloud Cert Updates', topic: 'Certifications & Exam Updates', provider: 'Google Cloud', query: 'new AI certifications and updates' },
                    { label: 'NVIDIA Partner Blueprints', topic: 'Partner Ecosystems & Build Ideas', provider: 'NVIDIA', query: 'NIM partner ecosystem news' },
                    { label: 'AWS & Anthropic Bedrock News', topic: 'AI News & Model Releases', provider: 'AWS + Anthropic', query: 'Bedrock latest updates' },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setTopic(preset.topic);
                        setProviderInput(preset.provider);
                        setCustomQuery(preset.query);
                        onFetchBriefing(preset);
                      }}
                      className="px-3 py-1.5 text-xs font-medium text-[#D1D5DB] bg-[#121620] border border-[#252C3C] rounded-md hover:border-[#60A5FA] hover:text-[#93C5FD] transition-colors whitespace-nowrap shrink-0"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {loading && (
              <div className="p-8 bg-[#161B26] border border-[#252C3C] rounded-md space-y-4">
                <div className="flex items-center gap-2.5 text-sm font-medium text-[#D1D5DB]">
                  <Loader2 className="w-4 h-4 animate-spin text-[#7AA2F7]" />
                  <span>Querying Google Search for {providerInput || 'All Providers'}...</span>
                </div>
                <div className="space-y-3">
                  <div className="h-4 bg-[#232938] rounded w-3/4" />
                  <div className="h-4 bg-[#232938] rounded w-1/2" />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    <div className="h-28 bg-[#121620] border border-[#252C3C] rounded-md" />
                    <div className="h-28 bg-[#121620] border border-[#252C3C] rounded-md" />
                  </div>
                </div>
              </div>
            )}

            {briefing && !loading && (
              <div className="space-y-6">
                <div className="p-5 bg-[#161B26] border border-[#252C3C] rounded-md">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#8B93A7] mb-2">
                    <span>
                      {briefing.provider} · {briefing.topic}
                    </span>
                    <span>Updated {new Date(briefing.generatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <p className="text-sm leading-relaxed text-[#E5E7EB]">
                    {briefing.editorialOverview}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {briefing.items.map((item, idx) => {
                    const liveId = `live-${item.headline}`;
                    const isSaved = savedLiveIds.has(liveId);
                    return (
                      <article
                        key={`${item.headline}-${idx}`}
                        className="p-5 bg-[#141822] border border-[#252C3C] rounded-md flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 text-xs text-[#8B93A7] mb-2">
                            <span>
                              <strong className="text-[#7AA2F7] font-semibold">{item.category}</strong>
                              <span aria-hidden="true"> · </span>
                              <span>{item.provider}</span>
                              <span aria-hidden="true"> · </span>
                              <span>{item.dateLabel}</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => onToggleSaveLiveItem(item)}
                              aria-label={isSaved ? 'Remove from reading list' : 'Save to reading list'}
                              className="p-1 text-[#8B93A7] hover:text-[#7AA2F7]"
                            >
                              {isSaved ? (
                                <BookmarkCheck className="w-4 h-4 text-[#7AA2F7]" />
                              ) : (
                                <Bookmark className="w-4 h-4" />
                              )}
                            </button>
                          </div>

                          <h3 className="font-serif text-lg font-semibold text-[#F3F4F6] leading-snug mb-2">
                            {item.headline}
                          </h3>
                          <p className="text-sm text-[#A6AEBE] leading-relaxed mb-4">
                            {item.summary}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-[#232938] space-y-2 text-xs">
                          {item.actionableIdea && (
                            <p className="text-[#D1D5DB]">
                              <span className="font-semibold text-[#F3F4F6]">Build Idea: </span>
                              {item.actionableIdea}
                            </p>
                          )}
                          {item.certificationAngle && (
                            <p className="text-[#A6AEBE]">
                              <span className="font-semibold text-[#F3F4F6]">Certification Path: </span>
                              {item.certificationAngle}
                            </p>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>

                {briefing.sources.length > 0 && (
                  <div className="pt-4 border-t border-[#232938]">
                    <p className="text-xs font-mono uppercase tracking-wider text-[#8B93A7] mb-2.5">
                      Verified Search Citations
                    </p>
                    <div className="flex flex-wrap gap-x-5 gap-y-2">
                      {briefing.sources.slice(0, 8).map((src) => (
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
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
