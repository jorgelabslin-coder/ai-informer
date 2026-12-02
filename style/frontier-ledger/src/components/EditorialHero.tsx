import { Bookmark, BookmarkCheck, ArrowUpRight, Search } from 'lucide-react';
import { useState } from 'react';
import type { DispatchCategory, EditorialDispatch } from '../types';

interface EditorialHeroProps {
  dispatches: EditorialDispatch[];
  activeCategory: 'All' | DispatchCategory;
  onCategoryChange: (cat: 'All' | DispatchCategory) => void;
  activeProviderFilter: string;
  onClearProviderFilter: () => void;
  searchQuery: string;
  onSearchQueryChange: (q: string) => void;
  onOpenDispatch: (dispatch: EditorialDispatch) => void;
  savedIds: Set<string>;
  onToggleSaveDispatch: (dispatch: EditorialDispatch) => void;
  savedCount: number;
  onOpenSavedDrawer: () => void;
}

const CATEGORIES: ('All' | DispatchCategory)[] = [
  'All',
  'Model Releases',
  'Certifications',
  'Partner Ecosystems',
  'Build Ideas',
];

function EditorialImage({
  src,
  alt,
  aspectClass,
}: {
  src?: string;
  alt: string;
  aspectClass: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`${aspectClass} w-full bg-[#141822] border border-[#252C3C] flex flex-col items-center justify-center p-6 text-center`}
      >
        <div className="w-8 h-px bg-[#323B4E] mb-3" />
        <p className="font-serif text-sm text-[#9CA3AF] max-w-xs">{alt}</p>
        <div className="w-8 h-px bg-[#323B4E] mt-3" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${aspectClass} w-full object-cover bg-[#141822]`}
    />
  );
}

export default function EditorialHero({
  dispatches,
  activeCategory,
  onCategoryChange,
  activeProviderFilter,
  onClearProviderFilter,
  searchQuery,
  onSearchQueryChange,
  onOpenDispatch,
  savedIds,
  onToggleSaveDispatch,
  savedCount,
  onOpenSavedDrawer,
}: EditorialHeroProps) {
  const leadStory = dispatches[0];
  const secondaryFeatures = dispatches.slice(1, 4);
  const wireItems = dispatches.slice(4);

  return (
    <section id="dispatches" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
      {/* Edition Utility Strip & Workspace Toolbar */}
      <div className="pb-6 border-b border-[#232938] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono tracking-wide text-[#8B93A7]">
          <span>Edition No. 48</span>
          <span aria-hidden="true">·</span>
          <span>December 1, 2026</span>
          <span aria-hidden="true">·</span>
          <span>AI News, Certifications &amp; Partner Ecosystems</span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchQueryChange(e.target.value)}
              placeholder="Filter dispatches or providers..."
              aria-label="Filter dispatches or providers"
              className="pl-8 pr-3 py-1.5 text-xs bg-[#141822] border border-[#252C3C] rounded-md text-[#EDEFF2] placeholder:text-[#6B7280] focus:outline-none focus:border-[#60A5FA] w-56 sm:w-64"
            />
          </div>

          <button
            type="button"
            onClick={onOpenSavedDrawer}
            className="px-3 py-1.5 text-xs font-medium text-[#D1D5DB] bg-[#141822] border border-[#252C3C] rounded-md hover:border-[#3B465E] hover:text-[#F3F4F6] transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
          >
            <Bookmark className="w-3.5 h-3.5 text-[#7AA2F7]" />
            <span>Reading List</span>
            <span className="font-mono tabular-nums text-[#8B93A7]">({savedCount})</span>
          </button>
        </div>
      </div>

      {/* Interactive Category Segmented Bar */}
      <div className="py-4 border-b border-[#232938] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div
          role="tablist"
          aria-label="Dispatch category filter"
          className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0"
        >
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                role="tab"
                aria-selected={isActive}
                type="button"
                onClick={() => onCategoryChange(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-[#EDEFF2] text-[#0D1017]'
                    : 'text-[#9CA3AF] hover:text-[#F3F4F6] hover:bg-[#1A202E]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {activeProviderFilter !== 'All' && (
          <div className="flex items-center gap-2 text-xs text-[#9CA3AF]">
            <span>
              Filtered by provider: <strong className="font-semibold text-[#F3F4F6]">{activeProviderFilter}</strong>
            </span>
            <button
              type="button"
              onClick={onClearProviderFilter}
              className="text-[#7AA2F7] font-medium hover:underline whitespace-nowrap shrink-0"
            >
              Reset
            </button>
          </div>
        )}
      </div>

      {/* Empty State */}
      {dispatches.length === 0 && (
        <div className="py-16 text-center border-b border-[#232938]">
          <p className="font-serif text-2xl text-[#F3F4F6] mb-2">No matching dispatches in this edition</p>
          <p className="text-sm text-[#9CA3AF] mb-6">
            Try clearing the provider or keyword filter, or use the Live Briefing Desk below to query real-time search results.
          </p>
          <button
            type="button"
            onClick={() => {
              onCategoryChange('All');
              onClearProviderFilter();
              onSearchQueryChange('');
            }}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] rounded-md hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0"
          >
            Show All Dispatches
          </button>
        </div>
      )}

      {/* Tier 1: Lead Broadsheet Story */}
      {leadStory && (
        <article className="py-10 border-b border-[#232938] grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col">
            <button
              type="button"
              onClick={() => onOpenDispatch(leadStory)}
              className="group text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#60A5FA]"
            >
              <div className="overflow-hidden border border-[#252C3C] rounded-sm">
                <EditorialImage
                  src={leadStory.image}
                  alt={leadStory.imageCaption || leadStory.title}
                  aspectClass="aspect-video group-hover:scale-[1.01] transition-transform duration-300"
                />
              </div>
              {leadStory.imageCaption && (
                <p className="text-xs font-serif italic text-[#8B93A7] mt-2.5">
                  {leadStory.imageCaption}
                </p>
              )}
            </button>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#8B93A7] mb-4">
                <span className="font-mono text-[#D1D5DB]">{leadStory.accessionCode}</span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#7AA2F7]">{leadStory.category}</span>
                <span aria-hidden="true">·</span>
                <span>{leadStory.provider}</span>
                <span aria-hidden="true">·</span>
                <span>{leadStory.publishedAt}</span>
              </div>

              <h1
                className="font-serif text-3xl sm:text-4xl lg:text-[2.65rem] font-semibold leading-[1.12] tracking-tight text-[#F3F4F6] mb-4 cursor-pointer hover:text-[#93C5FD] transition-colors"
                onClick={() => onOpenDispatch(leadStory)}
              >
                {leadStory.title}
              </h1>

              <p className="text-base leading-relaxed text-[#A6AEBE] tracking-[0.005em] mb-6">
                {leadStory.deck}
              </p>

              <div className="py-4 border-y border-[#232938] mb-6">
                <p className="text-xs uppercase tracking-wider text-[#8B93A7] mb-1.5">
                  Ecosystem Partners Covered
                </p>
                <p className="text-sm font-medium text-[#E5E7EB]">
                  {leadStory.provider} · {leadStory.partners.join(' · ')}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 pt-2">
              <div className="text-xs text-[#8B93A7]">
                <span className="font-semibold text-[#E5E7EB]">{leadStory.author}</span>
                <span aria-hidden="true"> · </span>
                <span>{leadStory.readTime}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleSaveDispatch(leadStory)}
                  aria-label={savedIds.has(leadStory.id) ? 'Remove from reading list' : 'Save to reading list'}
                  className="p-2 border border-[#252C3C] bg-[#141822] rounded-md text-[#9CA3AF] hover:text-[#F3F4F6] hover:border-[#3B465E] transition-colors"
                >
                  {savedIds.has(leadStory.id) ? (
                    <BookmarkCheck className="w-4 h-4 text-[#7AA2F7]" />
                  ) : (
                    <Bookmark className="w-4 h-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenDispatch(leadStory)}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] rounded-md hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
                >
                  <span>Read Dispatch</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </article>
      )}

      {/* Tier 2: Secondary Features */}
      {secondaryFeatures.length > 0 && (
        <div className="py-10 border-b border-[#232938] grid grid-cols-1 md:grid-cols-3 gap-8">
          {secondaryFeatures.map((item) => {
            const isSaved = savedIds.has(item.id);
            return (
              <article key={item.id} className="flex flex-col justify-between">
                <div>
                  {item.image && (
                    <button
                      type="button"
                      onClick={() => onOpenDispatch(item)}
                      className="w-full text-left block mb-4 overflow-hidden border border-[#252C3C] rounded-sm group"
                    >
                      <EditorialImage
                        src={item.image}
                        alt={item.imageCaption || item.title}
                        aspectClass="aspect-[4/3] group-hover:scale-[1.02] transition-transform duration-300"
                      />
                    </button>
                  )}

                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#8B93A7] mb-2">
                    <span className="font-semibold text-[#7AA2F7]">{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.provider}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.readTime}</span>
                  </div>

                  <h2
                    onClick={() => onOpenDispatch(item)}
                    className="font-serif text-xl font-semibold leading-snug text-[#F3F4F6] mb-2.5 cursor-pointer hover:text-[#93C5FD] transition-colors"
                  >
                    {item.title}
                  </h2>

                  <p className="text-sm leading-relaxed text-[#A6AEBE] tracking-[0.005em] mb-4">
                    {item.deck}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#232938] flex items-center justify-between text-xs text-[#8B93A7]">
                  <span>
                    {item.author} · {item.publishedAt}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleSaveDispatch(item)}
                      aria-label={isSaved ? 'Remove from reading list' : 'Save to reading list'}
                      className="p-1.5 text-[#8B93A7] hover:text-[#7AA2F7] transition-colors"
                    >
                      {isSaved ? (
                        <BookmarkCheck className="w-4 h-4 text-[#7AA2F7]" />
                      ) : (
                        <Bookmark className="w-4 h-4" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenDispatch(item)}
                      className="font-semibold text-[#E5E7EB] hover:text-[#7AA2F7] whitespace-nowrap shrink-0"
                    >
                      Open
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Tier 3: Department & Archive Wire List */}
      {wireItems.length > 0 && (
        <div className="pt-8">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-xs font-mono uppercase tracking-widest text-[#8B93A7]">
              Department Wire &amp; Partner Notes
            </h3>
            <span className="text-xs font-mono tabular-nums text-[#8B93A7]">
              {wireItems.length} {wireItems.length === 1 ? 'item' : 'items'}
            </span>
          </div>

          <div className="divide-y divide-[#232938] border border-[#232938] rounded-md bg-[#121620]">
            {wireItems.map((item) => {
              const isSaved = savedIds.has(item.id);
              return (
                <div
                  key={item.id}
                  className="px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#171C29] transition-colors"
                >
                  <div className="max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#8B93A7] mb-1">
                      <span className="font-mono text-[#6B7280]">{item.accessionCode}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#7AA2F7]">{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {item.provider}
                        {item.partners.length > 0 ? ` + ${item.partners.join(', ')}` : ''}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.publishedAt}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenDispatch(item)}
                      className="text-left font-serif text-lg font-medium text-[#F3F4F6] hover:text-[#93C5FD] transition-colors"
                    >
                      {item.title}
                    </button>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs text-[#8B93A7] whitespace-nowrap">{item.readTime}</span>
                    <button
                      type="button"
                      onClick={() => onToggleSaveDispatch(item)}
                      aria-label={isSaved ? 'Remove from reading list' : 'Save to reading list'}
                      className="p-1.5 text-[#8B93A7] hover:text-[#7AA2F7]"
                    >
                      {isSaved ? (
                        <BookmarkCheck className="w-4 h-4 text-[#7AA2F7]" />
                      ) : (
                        <Bookmark className="w-4 h-4" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenDispatch(item)}
                      className="px-3 py-1.5 text-xs font-medium text-[#E5E7EB] border border-[#252C3C] bg-[#161B26] rounded-md hover:border-[#3B465E] transition-colors whitespace-nowrap shrink-0"
                    >
                      Read
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
