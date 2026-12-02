import { Bookmark, BookmarkCheck, ExternalLink, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import type { EditorialDispatch, SavedBookmark } from '../types';

interface DispatchReaderModalProps {
  dispatch: EditorialDispatch | null;
  onClose: () => void;
  isSaved: boolean;
  onToggleSave: (dispatch: EditorialDispatch) => void;
  onRunProviderBriefing: (provider: string) => void;
}

export function DispatchReaderModal({
  dispatch,
  onClose,
  isSaved,
  onToggleSave,
  onRunProviderBriefing,
}: DispatchReaderModalProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (!dispatch) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dispatch-reader-title"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <article
        className="bg-[#11151E] border border-[#2A3142] rounded-md max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-[#11151E]/95 backdrop-blur-sm px-6 sm:px-8 py-4 border-b border-[#232938] flex items-center justify-between gap-4">
          <div className="text-xs font-mono text-[#8B93A7] truncate">
            {dispatch.accessionCode} · {dispatch.category} · {dispatch.provider}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onToggleSave(dispatch)}
              className="px-3 py-1.5 text-xs font-medium text-[#D1D5DB] bg-[#161B26] border border-[#252C3C] rounded-md hover:border-[#3B465E] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              {isSaved ? (
                <>
                  <BookmarkCheck className="w-3.5 h-3.5 text-[#7AA2F7]" />
                  <span>Saved</span>
                </>
              ) : (
                <>
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>Save</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dispatch reader"
              className="p-2 text-[#9CA3AF] hover:text-[#F3F4F6] bg-[#161B26] border border-[#252C3C] rounded-md"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="px-6 sm:px-10 py-8">
          <header className="max-w-3xl mb-8">
            <p className="text-xs font-mono uppercase tracking-widest text-[#7AA2F7] mb-3">
              {dispatch.category} · {dispatch.publishedAt} · {dispatch.readTime}
            </p>
            <h2
              id="dispatch-reader-title"
              className="font-serif text-3xl sm:text-4xl font-semibold leading-tight text-[#F3F4F6] mb-4"
            >
              {dispatch.title}
            </h2>
            <p className="text-base sm:text-lg text-[#A6AEBE] leading-relaxed mb-4">
              {dispatch.deck}
            </p>
            <p className="text-xs text-[#8B93A7]">
              By <strong className="text-[#F3F4F6]">{dispatch.author}</strong> — {dispatch.role}
            </p>
          </header>

          {dispatch.image && !imgFailed && (
            <figure className="mb-8">
              <img
                src={dispatch.image}
                alt={dispatch.imageCaption || dispatch.title}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full max-h-96 object-cover border border-[#252C3C]"
              />
              {dispatch.imageCaption && (
                <figcaption className="text-xs font-serif italic text-[#8B93A7] mt-2">
                  {dispatch.imageCaption}
                </figcaption>
              )}
            </figure>
          )}

          {/* Pattern D: Asymmetric Reading Canvas with Margin Notes */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-8 space-y-5 max-w-prose">
              {dispatch.body.map((paragraph, idx) => (
                <p
                  key={idx}
                  className={`text-base leading-[1.8] tracking-[0.005em] text-[#D1D5DB] ${
                    idx === 0
                      ? 'first-letter:text-5xl first-letter:font-serif first-letter:font-bold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:text-[#F3F4F6]'
                      : ''
                  }`}
                >
                  {paragraph}
                </p>
              ))}

              {dispatch.pullQuote && (
                <blockquote className="my-8 py-6 border-y border-[#2A3142] font-serif italic text-xl sm:text-2xl text-[#F3F4F6] leading-snug">
                  “{dispatch.pullQuote}”
                </blockquote>
              )}
            </div>

            <aside className="lg:col-span-4 space-y-6">
              <div className="p-5 bg-[#161B26] border border-[#252C3C] rounded-md">
                <h3 className="text-xs font-mono uppercase tracking-wider text-[#8B93A7] mb-3">
                  Key Takeaways
                </h3>
                <ul className="space-y-2.5 text-xs text-[#D1D5DB] leading-relaxed">
                  {dispatch.keyTakeaways.map((point, idx) => (
                    <li key={idx}>
                      <span className="font-mono text-[#6B7280] mr-1.5">0{idx + 1}.</span>
                      {point}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-5 bg-[#161B26] border border-[#252C3C] rounded-md">
                <h3 className="text-xs font-mono uppercase tracking-wider text-[#8B93A7] mb-2">
                  Partners Referenced
                </h3>
                <p className="text-xs font-medium text-[#F3F4F6] mb-4">
                  {dispatch.provider} · {dispatch.partners.join(' · ')}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    const prov = dispatch.provider;
                    onClose();
                    onRunProviderBriefing(prov);
                  }}
                  className="w-full px-3 py-2 text-xs font-semibold text-white bg-[#2563EB] rounded-md hover:bg-[#1D4ED8] transition-colors whitespace-nowrap"
                >
                  Fetch Live {dispatch.provider} Updates
                </button>
              </div>

              {dispatch.citations.length > 0 && (
                <div className="p-5 bg-[#161B26] border border-[#252C3C] rounded-md">
                  <h3 className="text-xs font-mono uppercase tracking-wider text-[#8B93A7] mb-3">
                    Reference Citations
                  </h3>
                  <div className="space-y-2">
                    {dispatch.citations.map((c) => (
                      <a
                        key={c.uri}
                        href={c.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-[#7AA2F7] hover:underline flex items-center justify-between gap-2"
                      >
                        <span className="truncate">{c.title}</span>
                        <ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </aside>
          </div>
        </div>
      </article>
    </div>
  );
}

interface ReadingListDrawerProps {
  open: boolean;
  onClose: () => void;
  bookmarks: SavedBookmark[];
  onRemoveBookmark: (id: string) => void;
  onClearAll: () => void;
}

export function ReadingListDrawer({
  open,
  onClose,
  bookmarks,
  onRemoveBookmark,
  onClearAll,
}: ReadingListDrawerProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Saved Reading List"
      className="fixed inset-0 z-50 bg-black/70 flex justify-end"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#11151E] h-full border-l border-[#232938] p-6 flex flex-col justify-between overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div className="flex items-center justify-between pb-4 border-b border-[#232938] mb-6">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#F3F4F6]">Reading List</h2>
              <p className="text-xs text-[#8B93A7] mt-0.5">
                Saved dispatches, partner ideas, and live briefings
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close reading list"
              className="p-2 text-[#9CA3AF] hover:text-[#F3F4F6] bg-[#161B26] border border-[#252C3C] rounded-md"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {bookmarks.length === 0 ? (
            <div className="py-12 text-center">
              <p className="font-serif text-lg text-[#E5E7EB] mb-1">Your reading list is empty</p>
              <p className="text-xs text-[#8B93A7]">
                Bookmark any dispatch, live search update, or partner build idea to keep it here across sessions.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {bookmarks.map((item) => (
                <div
                  key={item.id}
                  className="p-4 bg-[#161B26] border border-[#252C3C] rounded-md flex items-start justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-mono text-[#7AA2F7] mb-1">
                      {item.kind.toUpperCase()} · {item.provider}
                    </p>
                    <h3 className="font-serif text-base font-semibold text-[#F3F4F6] leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#A6AEBE] mt-1 line-clamp-2">{item.subtitle}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveBookmark(item.id)}
                    aria-label={`Remove ${item.title}`}
                    className="p-1.5 text-[#6B7280] hover:text-red-400 shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {bookmarks.length > 0 && (
          <div className="pt-4 border-t border-[#232938] mt-6 flex items-center justify-between">
            <span className="text-xs font-mono tabular-nums text-[#8B93A7]">
              {bookmarks.length} saved
            </span>
            <button
              type="button"
              onClick={onClearAll}
              className="text-xs font-medium text-red-400 hover:underline"
            >
              Clear All
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
