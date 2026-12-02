import { useCallback, useEffect, useMemo, useState } from 'react';
import CertificationsDesk from './components/CertificationsDesk';
import { DispatchReaderModal, ReadingListDrawer } from './components/DispatchReaderModal';
import EditorialHero from './components/EditorialHero';
import LiveBriefingDesk from './components/LiveBriefingDesk';
import PartnerIdeasStudio from './components/PartnerIdeasStudio';
import ProviderDirectory from './components/ProviderDirectory';
import TopBar from './components/TopBar';
import {
  CERTIFICATIONS_CATALOG,
  EDITORIAL_DISPATCHES,
  PARTNER_BUILD_IDEAS,
  PROVIDER_DIRECTORY,
} from './data/editorialData';
import type {
  DispatchCategory,
  EditorialDispatch,
  LiveBriefingItem,
  LiveBriefingResponse,
  PartnerBuildIdea,
  SavedBookmark,
} from './types';

const STORAGE_KEY = 'frontier_ledger_bookmarks_v1';

export default function App() {
  const [activeCategory, setActiveCategory] = useState<'All' | DispatchCategory>('All');
  const [activeProviderFilter, setActiveProviderFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [openDispatch, setOpenDispatch] = useState<EditorialDispatch | null>(null);
  const [savedDrawerOpen, setSavedDrawerOpen] = useState<boolean>(false);

  const [bookmarks, setBookmarks] = useState<SavedBookmark[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SavedBookmark[]) : [];
    } catch {
      return [];
    }
  });

  const [liveBriefing, setLiveBriefing] = useState<LiveBriefingResponse | null>(null);
  const [liveLoading, setLiveLoading] = useState<boolean>(false);
  const [liveError, setLiveError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
    } catch {
      // Ignore storage quota errors
    }
  }, [bookmarks]);

  const savedIds = useMemo(() => new Set(bookmarks.map((b) => b.id)), [bookmarks]);

  const toggleBookmark = useCallback((entry: Omit<SavedBookmark, 'savedAt'>) => {
    setBookmarks((prev) => {
      const exists = prev.some((b) => b.id === entry.id);
      if (exists) {
        return prev.filter((b) => b.id !== entry.id);
      }
      return [{ ...entry, savedAt: new Date().toISOString() }, ...prev];
    });
  }, []);

  const handleToggleSaveDispatch = useCallback(
    (dispatch: EditorialDispatch) => {
      toggleBookmark({
        id: dispatch.id,
        kind: 'dispatch',
        title: dispatch.title,
        subtitle: dispatch.deck,
        provider: dispatch.provider,
      });
    },
    [toggleBookmark]
  );

  const handleToggleSaveIdea = useCallback(
    (idea: PartnerBuildIdea) => {
      toggleBookmark({
        id: idea.id,
        kind: 'idea',
        title: idea.title,
        subtitle: idea.summary,
        provider: idea.primaryProvider,
      });
    },
    [toggleBookmark]
  );

  const handleToggleSaveLiveItem = useCallback(
    (item: LiveBriefingItem) => {
      toggleBookmark({
        id: `live-${item.headline}`,
        kind: 'live',
        title: item.headline,
        subtitle: item.summary,
        provider: item.provider,
      });
    },
    [toggleBookmark]
  );

  const filteredDispatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return EDITORIAL_DISPATCHES.filter((item) => {
      const catMatch = activeCategory === 'All' || item.category === activeCategory;
      const provMatch =
        activeProviderFilter === 'All' ||
        item.provider.toLowerCase().includes(activeProviderFilter.toLowerCase()) ||
        item.partners.some((p) => p.toLowerCase().includes(activeProviderFilter.toLowerCase()));
      const queryMatch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.deck.toLowerCase().includes(q) ||
        item.provider.toLowerCase().includes(q) ||
        item.partners.some((p) => p.toLowerCase().includes(q));
      return catMatch && provMatch && queryMatch;
    });
  }, [activeCategory, activeProviderFilter, searchQuery]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleFetchBriefing = useCallback(
    async ({ topic, provider, query }: { topic: string; provider: string; query: string }) => {
      setLiveLoading(true);
      setLiveError(null);
      try {
        const res = await fetch('/api/live-briefing', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ topic, provider, query }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Failed to retrieve live briefing.');
        }
        setLiveBriefing(data as LiveBriefingResponse);
      } catch (err) {
        setLiveError(err instanceof Error ? err.message : 'Unable to fetch live briefing.');
      } finally {
        setLiveLoading(false);
      }
    },
    []
  );

  const handleTriggerCertBriefing = useCallback(
    (providerName: string) => {
      scrollToSection('live-briefing');
      void handleFetchBriefing({
        topic: 'Certifications & Exam Updates',
        provider: providerName,
        query: 'new AI certifications exam updates and free training vouchers',
      });
    },
    [handleFetchBriefing]
  );

  const handleTriggerProviderDigest = useCallback(
    (providerName: string) => {
      scrollToSection('live-briefing');
      void handleFetchBriefing({
        topic: 'Partner Ecosystems & Build Ideas',
        provider: providerName,
        query: `${providerName} latest AI partner announcements certifications and build ideas`,
      });
    },
    [handleFetchBriefing]
  );

  return (
    <div id="top" className="min-h-screen bg-[#0D1017] text-[#EDEFF2] flex flex-col">
      <TopBar onJumpToLiveBriefing={() => scrollToSection('live-briefing')} />

      <main className="flex-1">
        <EditorialHero
          dispatches={filteredDispatches}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          activeProviderFilter={activeProviderFilter}
          onClearProviderFilter={() => setActiveProviderFilter('All')}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          onOpenDispatch={setOpenDispatch}
          savedIds={savedIds}
          onToggleSaveDispatch={handleToggleSaveDispatch}
          savedCount={bookmarks.length}
          onOpenSavedDrawer={() => setSavedDrawerOpen(true)}
        />

        <LiveBriefingDesk
          selectedProvider={activeProviderFilter}
          briefing={liveBriefing}
          loading={liveLoading}
          error={liveError}
          onFetchBriefing={handleFetchBriefing}
          savedLiveIds={savedIds}
          onToggleSaveLiveItem={handleToggleSaveLiveItem}
        />

        <CertificationsDesk
          certifications={CERTIFICATIONS_CATALOG}
          activeProviderFilter={activeProviderFilter}
          onCheckLiveCertNews={handleTriggerCertBriefing}
        />

        <PartnerIdeasStudio
          ideas={PARTNER_BUILD_IDEAS}
          activeProviderFilter={activeProviderFilter}
          savedIds={savedIds}
          onToggleSaveIdea={handleToggleSaveIdea}
        />

        <ProviderDirectory
          providers={PROVIDER_DIRECTORY}
          activeProviderFilter={activeProviderFilter}
          onSelectProviderFilter={(name) => {
            setActiveProviderFilter(name);
            scrollToSection('dispatches');
          }}
          onRunProviderDigest={handleTriggerProviderDigest}
        />
      </main>

      <footer className="border-t border-[#232938] bg-[#11151E] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <p className="font-serif text-lg font-semibold text-[#F3F4F6]">Frontier Ledger</p>
            <p className="text-xs text-[#8B93A7] mt-1">
              Independent editorial intelligence for AI news, provider certifications, and partner architectures.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[#9CA3AF]">
            <a href="#dispatches" className="hover:text-[#F3F4F6] whitespace-nowrap">
              Dispatches
            </a>
            <a href="#live-briefing" className="hover:text-[#F3F4F6] whitespace-nowrap">
              Live Briefing
            </a>
            <a href="#certifications" className="hover:text-[#F3F4F6] whitespace-nowrap">
              Certifications
            </a>
            <a href="#partner-ideas" className="hover:text-[#F3F4F6] whitespace-nowrap">
              Partner Ideas
            </a>
            <button
              type="button"
              onClick={() => setSavedDrawerOpen(true)}
              className="hover:text-[#F3F4F6] whitespace-nowrap"
            >
              Reading List ({bookmarks.length})
            </button>
          </div>
        </div>
      </footer>

      <DispatchReaderModal
        dispatch={openDispatch}
        onClose={() => setOpenDispatch(null)}
        isSaved={openDispatch ? savedIds.has(openDispatch.id) : false}
        onToggleSave={handleToggleSaveDispatch}
        onRunProviderBriefing={handleTriggerProviderDigest}
      />

      <ReadingListDrawer
        open={savedDrawerOpen}
        onClose={() => setSavedDrawerOpen(false)}
        bookmarks={bookmarks}
        onRemoveBookmark={(id) =>
          setBookmarks((prev) => prev.filter((item) => item.id !== id))
        }
        onClearAll={() => setBookmarks([])}
      />
    </div>
  );
}
