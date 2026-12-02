import { ArrowUpRight, ExternalLink, Globe, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { CertificationItem, CertificationLevel } from '../types';

interface CertificationsDeskProps {
  certifications: CertificationItem[];
  activeProviderFilter: string;
  onCheckLiveCertNews: (provider: string) => void;
}

const LEVELS: ('All' | CertificationLevel)[] = [
  'All',
  'Foundational',
  'Associate',
  'Professional',
  'Specialty',
];

export default function CertificationsDesk({
  certifications,
  activeProviderFilter,
  onCheckLiveCertNews,
}: CertificationsDeskProps) {
  const [selectedLevel, setSelectedLevel] = useState<'All' | CertificationLevel>('All');
  const [selectedProvider, setSelectedProvider] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'provider' | 'feeAsc' | 'feeDesc'>('provider');
  const [activeCert, setActiveCert] = useState<CertificationItem | null>(null);

  useEffect(() => {
    setSelectedProvider(activeProviderFilter);
  }, [activeProviderFilter]);

  const providers = useMemo(() => {
    const unique = Array.from(new Set(certifications.map((c) => c.provider)));
    return ['All', ...unique];
  }, [certifications]);

  const effectiveProvider = selectedProvider;

  const filtered = useMemo(() => {
    const list = certifications.filter((cert) => {
      const levelMatch = selectedLevel === 'All' || cert.level === selectedLevel;
      const providerMatch =
        effectiveProvider === 'All' ||
        cert.provider.toLowerCase().includes(effectiveProvider.toLowerCase());
      return levelMatch && providerMatch;
    });

    if (sortBy === 'feeAsc') return [...list].sort((a, b) => a.feeUsd - b.feeUsd);
    if (sortBy === 'feeDesc') return [...list].sort((a, b) => b.feeUsd - a.feeUsd);
    return list;
  }, [certifications, selectedLevel, effectiveProvider, sortBy]);

  return (
    <section id="certifications" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-b border-[#232938]">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div className="max-w-2xl">
          <p className="text-xs font-mono uppercase tracking-widest text-[#7AA2F7] mb-2">
            02. Certifications Desk
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F3F4F6] mb-3">
            AI &amp; Cloud Credentials Index
          </h2>
          <p className="text-sm sm:text-base text-[#A6AEBE] leading-relaxed">
            Track syllabus revisions, exam codes, fees, and domain weights across hyperscalers, silicon vendors, and AI data platforms.
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onCheckLiveCertNews(effectiveProvider === 'All' ? 'All Providers' : effectiveProvider)
          }
          className="px-4 py-2 text-xs font-semibold text-[#93C5FD] bg-[#141822] border border-[#3B82F6]/40 rounded-md hover:bg-[#2563EB] hover:text-white hover:border-[#2563EB] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 self-start lg:self-auto"
        >
          <Globe className="w-3.5 h-3.5" />
          <span>Check Live Certification Updates</span>
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="pb-5 mb-6 border-b border-[#232938] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-1 overflow-x-auto pb-1 md:pb-0">
          {LEVELS.map((lvl) => {
            const active = selectedLevel === lvl;
            return (
              <button
                key={lvl}
                type="button"
                onClick={() => setSelectedLevel(lvl)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#EDEFF2] text-[#0D1017]'
                    : 'text-[#9CA3AF] hover:text-[#F3F4F6] hover:bg-[#1A202E]'
                }`}
              >
                {lvl}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Filter certifications by provider"
            value={selectedProvider}
            onChange={(e) => setSelectedProvider(e.target.value)}
            className="px-3 py-1.5 text-xs bg-[#141822] border border-[#252C3C] rounded-md text-[#E5E7EB] focus:outline-none focus:border-[#60A5FA]"
          >
            {providers.map((p) => (
              <option key={p} value={p}>
                {p === 'All' ? 'All Providers' : p}
              </option>
            ))}
          </select>

          <select
            aria-label="Sort certifications"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'provider' | 'feeAsc' | 'feeDesc')}
            className="px-3 py-1.5 text-xs bg-[#141822] border border-[#252C3C] rounded-md text-[#E5E7EB] focus:outline-none focus:border-[#60A5FA]"
          >
            <option value="provider">Sort: Provider</option>
            <option value="feeAsc">Sort: Fee (Low to High)</option>
            <option value="feeDesc">Sort: Fee (High to Low)</option>
          </select>
        </div>
      </div>

      {/* Broadsheet Catalog Table */}
      {filtered.length === 0 ? (
        <div className="py-12 text-center bg-[#121620] border border-[#232938] rounded-md">
          <p className="font-serif text-lg text-[#F3F4F6] mb-1">No matching certifications in the baseline catalog</p>
          <p className="text-xs text-[#8B93A7] mb-4">
            Query live search updates for {effectiveProvider} or reset your filters.
          </p>
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSelectedLevel('All');
                setSelectedProvider('All');
              }}
              className="px-3 py-1.5 text-xs font-medium border border-[#252C3C] rounded-md text-[#D1D5DB] hover:border-[#3B465E]"
            >
              Reset Filters
            </button>
            <button
              type="button"
              onClick={() => onCheckLiveCertNews(effectiveProvider)}
              className="px-3 py-1.5 text-xs font-semibold bg-[#2563EB] text-white rounded-md hover:bg-[#1D4ED8]"
            >
              Search Live Credentials
            </button>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto bg-[#121620] border border-[#232938] rounded-md">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#232938] bg-[#161B26] text-xs font-mono uppercase tracking-wider text-[#8B93A7]">
                <th className="py-3.5 px-4 font-medium">Code</th>
                <th className="py-3.5 px-4 font-medium">Credential &amp; Syllabus News</th>
                <th className="py-3.5 px-4 font-medium">Provider</th>
                <th className="py-3.5 px-4 font-medium">Level</th>
                <th className="py-3.5 px-4 font-medium text-right">Duration</th>
                <th className="py-3.5 px-4 font-medium text-right">Exam Fee</th>
                <th className="py-3.5 px-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#232938] text-sm">
              {filtered.map((cert) => (
                <tr key={cert.id} className="hover:bg-[#171C29] transition-colors">
                  <td className="py-4 px-4 font-mono text-xs tabular-nums text-[#8B93A7] whitespace-nowrap align-top">
                    {cert.examCode}
                  </td>
                  <td className="py-4 px-4 align-top max-w-md">
                    <button
                      type="button"
                      onClick={() => setActiveCert(cert)}
                      className="text-left font-serif text-base font-semibold text-[#F3F4F6] hover:text-[#93C5FD] transition-colors"
                    >
                      {cert.title}
                    </button>
                    <p className="text-xs text-[#A6AEBE] mt-1 leading-relaxed">
                      {cert.recentNews}
                    </p>
                  </td>
                  <td className="py-4 px-4 text-xs font-medium text-[#E5E7EB] whitespace-nowrap align-top">
                    {cert.provider}
                  </td>
                  <td className="py-4 px-4 text-xs text-[#A6AEBE] whitespace-nowrap align-top">
                    {cert.level}
                  </td>
                  <td className="py-4 px-4 font-mono text-xs tabular-nums text-[#D1D5DB] text-right whitespace-nowrap align-top">
                    {cert.durationMinutes} min
                  </td>
                  <td className="py-4 px-4 font-mono text-xs tabular-nums text-[#F3F4F6] font-medium text-right whitespace-nowrap align-top">
                    {cert.feeUsd === 0 ? 'Free' : `$${cert.feeUsd}`}
                  </td>
                  <td className="py-4 px-4 text-right whitespace-nowrap align-top">
                    <button
                      type="button"
                      onClick={() => setActiveCert(cert)}
                      className="px-3 py-1.5 text-xs font-medium text-[#E5E7EB] bg-[#161B26] border border-[#252C3C] rounded-md hover:border-[#60A5FA] hover:text-[#93C5FD] transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1"
                    >
                      <span>Syllabus</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Accession-Style Certification Syllabus Modal */}
      {activeCert && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cert-modal-title"
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setActiveCert(null)}
        >
          <div
            className="bg-[#121620] border border-[#2A3142] rounded-md max-w-2xl w-full max-h-[88vh] overflow-y-auto p-6 sm:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#232938]">
              <div>
                <p className="text-xs font-mono text-[#8B93A7] mb-1.5">
                  {activeCert.examCode} · {activeCert.provider} · Updated {activeCert.lastUpdated}
                </p>
                <h3 id="cert-modal-title" className="font-serif text-2xl font-semibold text-[#F3F4F6]">
                  {activeCert.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveCert(null)}
                aria-label="Close syllabus modal"
                className="p-2 text-[#9CA3AF] hover:text-[#F3F4F6] border border-[#252C3C] rounded-md bg-[#161B26]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-5 space-y-6">
              <p className="text-sm leading-relaxed text-[#D1D5DB]">{activeCert.summary}</p>

              <dl className="grid grid-cols-3 gap-4 py-4 border-y border-[#232938] text-xs">
                <div>
                  <dt className="text-[#8B93A7] mb-1">Level</dt>
                  <dd className="font-semibold text-[#F3F4F6]">{activeCert.level}</dd>
                </div>
                <div>
                  <dt className="text-[#8B93A7] mb-1">Exam Duration</dt>
                  <dd className="font-mono tabular-nums font-semibold text-[#F3F4F6]">
                    {activeCert.durationMinutes} minutes
                  </dd>
                </div>
                <div>
                  <dt className="text-[#8B93A7] mb-1">Standard Fee</dt>
                  <dd className="font-mono tabular-nums font-semibold text-[#F3F4F6]">
                    {activeCert.feeUsd === 0 ? 'Free / Open Track' : `$${activeCert.feeUsd} USD`}
                  </dd>
                </div>
              </dl>

              <div>
                <h4 className="text-xs font-mono uppercase tracking-wider text-[#8B93A7] mb-3">
                  Exam Domain Weightings
                </h4>
                <div className="divide-y divide-[#232938] border border-[#232938] bg-[#0D1017] rounded-md">
                  {activeCert.domains.map((domain) => (
                    <div
                      key={domain.name}
                      className="px-4 py-2.5 flex items-center justify-between gap-4 text-sm"
                    >
                      <span className="text-[#E5E7EB]">{domain.name}</span>
                      <span className="font-mono text-xs tabular-nums font-semibold text-[#7AA2F7] shrink-0">
                        {domain.weight}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-4 bg-[#161B26] border border-[#252C3C] rounded-md">
                <p className="text-xs font-semibold text-[#F3F4F6] mb-1">Editor Preparation Note</p>
                <p className="text-xs text-[#A6AEBE] leading-relaxed">{activeCert.prepNote}</p>
              </div>
            </div>

            <div className="pt-4 border-t border-[#232938] flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  const prov = activeCert.provider;
                  setActiveCert(null);
                  onCheckLiveCertNews(prov);
                }}
                className="px-3.5 py-2 text-xs font-medium text-[#93C5FD] border border-[#3B82F6]/40 rounded-md hover:bg-[#2563EB]/15 transition-colors whitespace-nowrap shrink-0"
              >
                Pull Live {activeCert.provider} Cert News
              </button>

              <a
                href={activeCert.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] rounded-md hover:bg-[#1D4ED8] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <span>Official Exam Page</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
