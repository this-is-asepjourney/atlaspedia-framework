import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Gamepad2,
  Hammer,
  MapPin,
  MessageSquare,
  Search,
  Swords,
  X,
} from 'lucide-react';
import type { AppView, ForumPostRecord, GamePack } from '../types/game';
import { SEARCH_TYPE_LABELS, searchGlobalIndex, type SearchResultItem } from '../utils/search';

interface GlobalSearchModalProps {
  open: boolean;
  initialQuery?: string;
  onClose: () => void;
  games: GamePack[];
  forumPosts: ForumPostRecord[];
  onSelectResult: (view: AppView) => void;
}

function getTypeIcon(type: SearchResultItem['type']) {
  switch (type) {
    case 'game':
      return Gamepad2;
    case 'guide':
      return BookOpen;
    case 'counter':
      return Swords;
    case 'recipe':
      return Hammer;
    case 'map':
      return MapPin;
    case 'forum':
      return MessageSquare;
  }
}

export function GlobalSearchModal({
  open,
  initialQuery = '',
  onClose,
  games,
  forumPosts,
  onSelectResult,
}: GlobalSearchModalProps) {
  const [query, setQuery] = useState(initialQuery);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery(initialQuery);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open, initialQuery]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const results = useMemo(
    () => searchGlobalIndex(query, games, forumPosts, 20),
    [query, games, forumPosts],
  );

  if (!open) return null;

  const navigateForResult = (item: SearchResultItem) => {
    onClose();
    switch (item.type) {
      case 'game':
        onSelectResult({ kind: 'game', gameId: item.gameId, tab: 'guides' });
        break;
      case 'guide':
        onSelectResult({ kind: 'game', gameId: item.gameId, tab: 'guides', guideId: item.targetId });
        break;
      case 'counter':
        onSelectResult({ kind: 'game', gameId: item.gameId, tab: 'counters' });
        break;
      case 'recipe':
        onSelectResult({ kind: 'game', gameId: item.gameId, tab: 'recipes' });
        break;
      case 'map':
        onSelectResult({ kind: 'game', gameId: item.gameId, tab: 'map', mapMarkerId: item.targetId });
        break;
      case 'forum':
        onSelectResult({ kind: 'forum', gameId: item.gameId, postId: item.targetId });
        break;
    }
  };

  const quickSuggestions = ['Aether Blade', 'Bluberi', 'Parry', 'Batu Beku', 'Vanguard', 'Baja'];

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[8vh] px-4 bg-slate-950/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Pencarian cepat AtlasPedia"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-5 h-5 text-slate-400 shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari game, panduan, counter boss, resep, lokasi peta, atau diskusi..."
            className="w-full bg-transparent text-sm sm:text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Hapus kata kunci"
              className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="px-2 py-1 text-xs font-medium text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700 rounded hover:text-slate-800 dark:hover:text-slate-100 cursor-pointer whitespace-nowrap shrink-0"
          >
            Esc
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3">
          {!query.trim() ? (
            <div className="p-3 space-y-4">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                  Kata kunci populer
                </p>
                <div className="flex flex-wrap gap-2">
                  {quickSuggestions.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setQuery(term)}
                      className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-200 hover:border-teal-600 dark:hover:border-teal-400 transition-colors cursor-pointer"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                  Akses cepat paket game
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {games.slice(0, 6).map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectResult({ kind: 'game', gameId: g.id, tab: 'guides' });
                      }}
                      className="flex items-center justify-between px-3 py-2 rounded-lg text-left hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                          {g.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {g.genre}
                        </p>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-slate-400 shrink-0 ml-2" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : results.length === 0 ? (
            <div className="py-12 px-4 text-center">
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                Tidak ada hasil untuk &ldquo;{query}&rdquo;
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Coba kata kunci lain seperti nama game, bahan crafting, atau nama boss.
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              <p className="px-3 py-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {results.length} hasil ditemukan
              </p>
              {results.map((item) => {
                const Icon = getTypeIcon(item.type);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateForResult(item)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <div className="w-9 h-9 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-teal-700 dark:text-teal-400" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        <span>{SEARCH_TYPE_LABELS[item.type]}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{item.gameTitle}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{item.subtitle}</span>
                      </p>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
