import { ExternalLink, Globe } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { ProviderProfile } from '../types';

interface ProviderDirectoryProps {
  providers: ProviderProfile[];
  activeProviderFilter: string;
  onSelectProviderFilter: (providerName: string) => void;
  onRunProviderDigest: (providerName: string) => void;
}

const CATEGORIES: ('All' | ProviderProfile['category'])[] = [
  'All',
  'Hyperscaler',
  'Frontier Lab',
  'Hardware & Inference',
  'Data & Tooling',
];

export default function ProviderDirectory({
  providers,
  activeProviderFilter,
  onSelectProviderFilter,
  onRunProviderDigest,
}: ProviderDirectoryProps) {
  const [categoryFilter, setCategoryFilter] =
    useState<'All' | ProviderProfile['category']>('All');

  const visibleProviders = useMemo(() => {
    if (categoryFilter === 'All') return providers;
    return providers.filter((p) => p.category === categoryFilter);
  }, [providers, categoryFilter]);

  return (
    <section id="providers" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div className="max-w-2xl">
          <p className="text-xs font-mono uppercase tracking-widest text-[#7AA2F7] mb-2">
            04. Provider &amp; Partner Directory
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F3F4F6] mb-3">
            Global AI Provider &amp; Partner Ecosystems
          </h2>
          <p className="text-sm sm:text-base text-[#A6AEBE] leading-relaxed">
            Select any provider to filter dispatches, certifications, and build blueprints across the ledger, or launch a live Search-grounded partner digest.
          </p>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto pb-1 lg:pb-0">
          {CATEGORIES.map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#EDEFF2] text-[#0D1017]'
                    : 'text-[#9CA3AF] hover:text-[#F3F4F6] hover:bg-[#1A202E]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {visibleProviders.map((provider) => {
          const isSelected = activeProviderFilter === provider.name;
          return (
            <div
              key={provider.id}
              className={`p-6 bg-[#121620] border rounded-md flex flex-col justify-between transition-colors ${
                isSelected ? 'border-[#60A5FA]' : 'border-[#232938]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#8B93A7] mb-2">
                  <span>{provider.category}</span>
                  <span className="font-mono tabular-nums text-[#8B93A7]">
                    {provider.certificationCount}{' '}
                    {provider.certificationCount === 1 ? 'track' : 'tracks'}
                  </span>
                </div>

                <h3 className="font-serif text-2xl font-semibold text-[#F3F4F6] mb-2">
                  {provider.name}
                </h3>

                <p className="text-xs text-[#A6AEBE] leading-relaxed mb-4">
                  {provider.recentHeadline}
                </p>

                <dl className="space-y-2 py-3 border-y border-[#232938] text-xs mb-4">
                  <div>
                    <dt className="text-[#8B93A7]">Core Stack</dt>
                    <dd className="font-medium text-[#F3F4F6] mt-0.5">{provider.flagshipStack}</dd>
                  </div>
                  <div>
                    <dt className="text-[#8B93A7]">Partner Network</dt>
                    <dd className="text-[#D1D5DB] mt-0.5">{provider.partnerProgram}</dd>
                  </div>
                </dl>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onSelectProviderFilter(isSelected ? 'All' : provider.name)
                    }
                    className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                      isSelected
                        ? 'bg-[#EDEFF2] text-[#0D1017] border-[#EDEFF2]'
                        : 'text-[#E5E7EB] bg-[#161B26] border-[#252C3C] hover:border-[#3B465E]'
                    }`}
                  >
                    {isSelected ? 'Showing Provider' : 'Filter Site'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onRunProviderDigest(provider.name)}
                    className="px-3 py-1.5 text-xs font-semibold text-[#93C5FD] bg-[#141822] border border-[#3B82F6]/40 rounded-md hover:bg-[#2563EB] hover:text-white hover:border-[#2563EB] transition-colors inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                  >
                    <Globe className="w-3 h-3" />
                    <span>Live Digest</span>
                  </button>
                </div>

                <a
                  href={provider.docsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${provider.name} documentation`}
                  className="p-1.5 text-[#8B93A7] hover:text-[#F3F4F6]"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
