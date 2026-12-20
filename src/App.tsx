import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { CatalogView } from './components/CatalogView';
import { ForumView } from './components/ForumView';
import { GamePackView } from './components/GamePackView';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { Header } from './components/Header';
import { SavedView } from './components/SavedView';
import { TipsView } from './components/TipsView';
import { SEED_FORUM_POSTS } from './data/forumSeed';
import { GAME_PACKS, getGameById } from './data/games';
import {
  auth,
  signInWithGoogle,
  signOutUser,
  testFirestoreConnection,
} from './firebase';
import {
  fetchForumPosts,
  fetchUserBookmarks,
  removeUserBookmark,
  saveUserBookmark,
} from './services/forumService';
import type { AppView, BookmarkRecord, ForumPostRecord, GamePack } from './types/game';

const LOCAL_BOOKMARKS_KEY = 'atlaspedia-local-bookmarks';

export default function App() {
  const [view, setView] = useState<AppView>({ kind: 'catalog' });
  const [isDark, setIsDark] = useState<boolean>(() =>
    typeof document !== 'undefined'
      ? document.documentElement.classList.contains('dark')
      : false,
  );
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchInitialQuery, setSearchInitialQuery] = useState('');

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [forumPosts, setForumPosts] = useState<ForumPostRecord[]>(SEED_FORUM_POSTS);
  const [bookmarks, setBookmarks] = useState<BookmarkRecord[]>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_BOOKMARKS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [toast, setToast] = useState<{ text: string; tone: 'ok' | 'error' } | null>(null);

  const notify = (text: string, tone: 'ok' | 'error' = 'ok') => {
    setToast({ text, tone });
    window.setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
    }, 3200);
  };

  // Initial Firestore connection validation + load public forum posts
  useEffect(() => {
    testFirestoreConnection();
    fetchForumPosts(40).then((remote) => {
      if (remote.length > 0) {
        setForumPosts([...remote, ...SEED_FORUM_POSTS]);
      }
    });
  }, []);

  // Auth listener & cloud bookmarks loader
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        try {
          const cloudBookmarks = await fetchUserBookmarks(nextUser.uid);
          setBookmarks(cloudBookmarks);
        } catch (err) {
          console.warn('Tidak dapat memuat bookmark cloud:', err);
        }
      } else {
        try {
          const raw = localStorage.getItem(LOCAL_BOOKMARKS_KEY);
          setBookmarks(raw ? JSON.parse(raw) : []);
        } catch {
          setBookmarks([]);
        }
      }
    });
    return unsub;
  }, []);

  // Keyboard shortcut Ctrl+K / Cmd+K for fast search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchInitialQuery('');
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Theme toggle synchronized with Tailwind v4 @custom-variant dark
  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle('dark', next);
      try {
        localStorage.setItem('atlaspedia-theme', next ? 'dark' : 'light');
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const navigate = (nextView: AppView) => {
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSearch = (initialQuery = '') => {
    setSearchInitialQuery(initialQuery);
    setSearchOpen(true);
  };

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
      notify('Berhasil masuk dengan Google.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal masuk.', 'error');
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutUser();
      notify('Berhasil keluar dari akun.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal keluar.', 'error');
    }
  };

  const bookmarkedIds = useMemo(() => {
    const set = new Set<string>();
    bookmarks.forEach((b) => set.add(`${b.itemType}:${b.itemId}`));
    return set;
  }, [bookmarks]);

  const bookmarkedGameIds = useMemo(() => {
    const set = new Set<string>();
    bookmarks.forEach((b) => {
      if (b.itemType === 'game') set.add(b.itemId);
    });
    return set;
  }, [bookmarks]);

  const toggleBookmark = async (item: {
    itemType: 'game' | 'guide';
    itemId: string;
    gameId: string;
    title: string;
    subtitle: string;
  }) => {
    const safeId = `${item.itemType}-${item.itemId}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 120);
    const existing = bookmarks.find(
      (b) => b.itemType === item.itemType && b.itemId === item.itemId,
    );

    if (existing) {
      setBookmarks((prev) => {
        const next = prev.filter((b) => b.id !== existing.id);
        if (!user) {
          try {
            localStorage.setItem(LOCAL_BOOKMARKS_KEY, JSON.stringify(next));
          } catch {}
        }
        return next;
      });
      if (user) {
        try {
          await removeUserBookmark(user.uid, existing.id);
        } catch (err) {
          console.warn(err);
        }
      }
      notify(`Dihapus dari tersimpan: ${item.title}`);
      return;
    }

    const localRecord: BookmarkRecord = {
      id: safeId,
      userId: user?.uid || 'local',
      itemType: item.itemType,
      itemId: item.itemId,
      gameId: item.gameId,
      title: item.title,
      subtitle: item.subtitle,
      createdAtMs: Date.now(),
    };
    setBookmarks((prev) => {
      const next = [localRecord, ...prev];
      if (!user) {
        try {
          localStorage.setItem(LOCAL_BOOKMARKS_KEY, JSON.stringify(next));
        } catch {}
      }
      return next;
    });
    if (user) {
      try {
        await saveUserBookmark(user.uid, item);
      } catch (err) {
        console.warn(err);
      }
    }
    notify(`Disimpan: ${item.title}`);
  };

  const handleToggleGameBookmark = (game: GamePack) => {
    toggleBookmark({
      itemType: 'game',
      itemId: game.id,
      gameId: game.id,
      title: game.title,
      subtitle: `${game.genre} · Patch ${game.patchVersion}`,
    });
  };

  const handleRemoveBookmark = async (bookmarkId: string) => {
    setBookmarks((prev) => {
      const next = prev.filter((b) => b.id !== bookmarkId);
      if (!user) {
        try {
          localStorage.setItem(LOCAL_BOOKMARKS_KEY, JSON.stringify(next));
        } catch {}
      }
      return next;
    });
    if (user) {
      try {
        await removeUserBookmark(user.uid, bookmarkId);
      } catch (err) {
        console.warn(err);
      }
    }
    notify('Bookmark dihapus.');
  };

  const activeGame = view.kind === 'game' ? getGameById(view.gameId) : undefined;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 transition-colors duration-150">
      <Header
        activeView={view}
        onNavigate={navigate}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        user={user}
        authReady={authReady}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      <main className="flex-1">
        {view.kind === 'catalog' && (
          <CatalogView
            games={GAME_PACKS}
            forumPosts={forumPosts}
            bookmarkedGameIds={bookmarkedGameIds}
            onToggleGameBookmark={handleToggleGameBookmark}
            onNavigate={navigate}
            onOpenSearchModal={handleOpenSearch}
          />
        )}

        {view.kind === 'game' && activeGame && (
          <GamePackView
            game={activeGame}
            initialTab={view.tab}
            initialGuideId={view.guideId}
            initialMapMarkerId={view.mapMarkerId}
            forumPosts={forumPosts}
            bookmarkedIds={bookmarkedIds}
            onToggleBookmark={toggleBookmark}
            onNavigate={navigate}
            onOpenSearchModal={handleOpenSearch}
          />
        )}

        {view.kind === 'forum' && (
          <ForumView
            games={GAME_PACKS}
            posts={forumPosts}
            user={user}
            initialGameId={view.gameId}
            initialPostId={view.postId}
            onPostsChange={setForumPosts}
            onSignIn={handleSignIn}
            onNotify={notify}
          />
        )}

        {view.kind === 'tips' && (
          <TipsView
            games={GAME_PACKS}
            forumPosts={forumPosts}
            onNavigate={navigate}
          />
        )}

        {view.kind === 'saved' && (
          <SavedView
            bookmarks={bookmarks}
            signedIn={Boolean(user)}
            onSignIn={handleSignIn}
            onRemoveBookmark={handleRemoveBookmark}
            onNavigate={navigate}
          />
        )}
      </main>

      <footer className="mt-16 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D131F]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="space-y-1">
            <p className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
              AtlasPedia
            </p>
            <p>Panduan game bergambar, kalkulator RPG, peta interaktif, resep crafting, dan forum komunitas.</p>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => navigate({ kind: 'catalog' })}
              className="hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
            >
              Paket Game
            </button>
            <button
              type="button"
              onClick={() => navigate({ kind: 'forum' })}
              className="hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
            >
              Forum
            </button>
            <button
              type="button"
              onClick={() => handleOpenSearch('')}
              className="hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
            >
              Pencarian Cepat (Ctrl+K)
            </button>
          </div>
        </div>
      </footer>

      <GlobalSearchModal
        open={searchOpen}
        initialQuery={searchInitialQuery}
        onClose={() => setSearchOpen(false)}
        games={GAME_PACKS}
        forumPosts={forumPosts}
        onSelectResult={navigate}
      />

      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-lg text-xs font-medium shadow-lg border ${
            toast.tone === 'error'
              ? 'bg-red-700 text-white border-red-800'
              : 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-800 dark:border-slate-300'
          }`}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}
