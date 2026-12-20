import { ArrowRight, Bookmark, Trash2 } from 'lucide-react';
import type { AppView, BookmarkRecord } from '../types/game';

interface SavedViewProps {
  bookmarks: BookmarkRecord[];
  signedIn: boolean;
  onSignIn: () => void;
  onRemoveBookmark: (bookmarkId: string) => void;
  onNavigate: (view: AppView) => void;
}

export function SavedView({
  bookmarks,
  signedIn,
  onSignIn,
  onRemoveBookmark,
  onNavigate,
}: SavedViewProps) {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5">
        <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-slate-100">
          Panduan &amp; Paket Tersimpan
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          {signedIn
            ? 'Tersinkronisasi otomatis ke akunmu agar mudah dibuka kembali di perangkat mana pun.'
            : 'Saat ini tersimpan lokal di browser ini. Masuk dengan Google untuk sinkronisasi lintas perangkat.'}
        </p>
      </div>

      {!signedIn && (
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-sm text-slate-700 dark:text-slate-300">
            Masuk dengan Google agar bookmark panduan tersimpan aman di cloud.
          </p>
          <button
            type="button"
            onClick={onSignIn}
            className="px-4 py-2 text-xs font-semibold rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Masuk dengan Google
          </button>
        </div>
      )}

      {bookmarks.length === 0 ? (
        <div className="py-16 text-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
          <Bookmark className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-700" aria-hidden="true" />
          <p className="text-base font-medium text-slate-800 dark:text-slate-200">
            Belum ada panduan atau paket yang disimpan
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Klik ikon simpan pada paket game atau artikel panduan untuk menandainya di sini.
          </p>
          <button
            type="button"
            onClick={() => onNavigate({ kind: 'catalog' })}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-teal-700 dark:bg-teal-500 text-white dark:text-slate-950 cursor-pointer"
          >
            Jelajahi paket game
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          {bookmarks.map((bm) => (
            <div
              key={bm.id}
              className="p-4 sm:p-5 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
            >
              <button
                type="button"
                onClick={() => {
                  if (bm.itemType === 'game') {
                    onNavigate({ kind: 'game', gameId: bm.gameId, tab: 'guides' });
                  } else if (bm.itemType === 'guide') {
                    onNavigate({
                      kind: 'game',
                      gameId: bm.gameId,
                      tab: 'guides',
                      guideId: bm.itemId,
                    });
                  } else if (bm.itemType === 'post') {
                    onNavigate({ kind: 'forum', gameId: bm.gameId, postId: bm.itemId });
                  } else {
                    onNavigate({ kind: 'game', gameId: bm.gameId, tab: 'guides' });
                  }
                }}
                className="text-left min-w-0 flex-1 cursor-pointer"
              >
                <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                  {bm.itemType === 'game' ? 'Paket Game' : bm.itemType}
                  {bm.subtitle ? ` · ${bm.subtitle}` : ''}
                </p>
                <p className="text-base font-semibold text-slate-900 dark:text-slate-100 truncate mt-0.5">
                  {bm.title}
                </p>
              </button>

              <button
                type="button"
                onClick={() => onRemoveBookmark(bm.id)}
                aria-label={`Hapus ${bm.title} dari tersimpan`}
                className="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 rounded-lg transition-colors cursor-pointer shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
