import { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  ArrowLeft,
  MessageSquare,
  Plus,
  Send,
  ThumbsUp,
  Trash2,
} from 'lucide-react';
import { SEED_FORUM_REPLIES } from '../data/forumSeed';
import {
  checkUserLikedPost,
  createForumPost,
  createForumReply,
  deleteForumPost,
  fetchReplies,
  togglePostLike,
} from '../services/forumService';
import type { ForumCategory, ForumPostRecord, ForumReplyRecord, GamePack } from '../types/game';
import { formatRelativeTimeID } from '../utils/calculators';

interface ForumViewProps {
  games: GamePack[];
  posts: ForumPostRecord[];
  user: User | null;
  initialGameId?: string;
  initialPostId?: string;
  onPostsChange: (updater: (prev: ForumPostRecord[]) => ForumPostRecord[]) => void;
  onSignIn: () => void;
  onNotify: (msg: string, tone?: 'ok' | 'error') => void;
}

const CATEGORIES: { id: 'all' | ForumCategory; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'diskusi', label: 'Diskusi' },
  { id: 'tips', label: 'Tips & Trik' },
  { id: 'build', label: 'Build' },
  { id: 'counter', label: 'Counter' },
  { id: 'pertanyaan', label: 'Pertanyaan' },
];

export function ForumView({
  games,
  posts,
  user,
  initialGameId,
  initialPostId,
  onPostsChange,
  onSignIn,
  onNotify,
}: ForumViewProps) {
  const [gameFilter, setGameFilter] = useState<string>(initialGameId || 'all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | ForumCategory>('all');
  const [sortBy, setSortBy] = useState<'latest' | 'popular'>('latest');
  const [selectedPostId, setSelectedPostId] = useState<string | null>(initialPostId || null);

  // Composer state
  const [showComposer, setShowComposer] = useState(false);
  const [newGameId, setNewGameId] = useState(initialGameId || games[0]?.id || 'aether-blade');
  const [newCategory, setNewCategory] = useState<ForumCategory>('tips');
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Detail state
  const [replies, setReplies] = useState<ForumReplyRecord[]>([]);
  const [loadingReplies, setLoadingReplies] = useState(false);
  const [replyBody, setReplyBody] = useState('');
  const [replyError, setReplyError] = useState('');
  const [sendingReply, setSendingReply] = useState(false);
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    if (initialGameId) setGameFilter(initialGameId);
    if (initialPostId) setSelectedPostId(initialPostId);
  }, [initialGameId, initialPostId]);

  const filteredPosts = useMemo(() => {
    return posts
      .filter((p) => (gameFilter === 'all' ? true : p.gameId === gameFilter))
      .filter((p) => (categoryFilter === 'all' ? true : p.category === categoryFilter))
      .sort((a, b) =>
        sortBy === 'popular'
          ? b.likesCount - a.likesCount || b.createdAtMs - a.createdAtMs
          : b.createdAtMs - a.createdAtMs,
      );
  }, [posts, gameFilter, categoryFilter, sortBy]);

  const selectedPost = useMemo(
    () => posts.find((p) => p.id === selectedPostId) || null,
    [posts, selectedPostId],
  );

  useEffect(() => {
    if (!selectedPost) {
      setReplies([]);
      setLiked(false);
      return;
    }
    if (selectedPost.isSeed) {
      setReplies(SEED_FORUM_REPLIES[selectedPost.id] || []);
      setLiked(false);
      return;
    }
    let cancelled = false;
    setLoadingReplies(true);
    Promise.all([fetchReplies(selectedPost.id), user ? checkUserLikedPost(selectedPost.id) : Promise.resolve(false)])
      .then(([loadedReplies, isLiked]) => {
        if (cancelled) return;
        setReplies(loadedReplies);
        setLiked(isLiked);
      })
      .finally(() => {
        if (!cancelled) setLoadingReplies(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedPost?.id, selectedPost?.isSeed, user]);

  const handleSubmitPost = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!user) {
      setFormError('Silakan masuk dengan Google terlebih dahulu untuk memposting diskusi.');
      return;
    }
    if (newTitle.trim().length < 4) {
      setFormError('Judul diskusi minimal 4 karakter.');
      return;
    }
    if (newBody.trim().length < 10) {
      setFormError('Isi diskusi minimal 10 karakter agar jelas dibaca pemain lain.');
      return;
    }
    setSubmitting(true);
    try {
      const created = await createForumPost({
        gameId: newGameId,
        category: newCategory,
        title: newTitle,
        body: newBody,
      });
      onPostsChange((prev) => [created, ...prev]);
      setNewTitle('');
      setNewBody('');
      setShowComposer(false);
      setSelectedPostId(created.id);
      onNotify('Diskusi berhasil dipublikasikan.');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Gagal menyimpan diskusi.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPost) return;
    setReplyError('');
    if (!user) {
      setReplyError('Silakan masuk dengan Google untuk membalas diskusi.');
      return;
    }
    if (replyBody.trim().length < 2) {
      setReplyError('Balasan terlalu singkat.');
      return;
    }
    if (selectedPost.isSeed) {
      const localReply: ForumReplyRecord = {
        id: `local-${Date.now()}`,
        postId: selectedPost.id,
        body: replyBody.trim(),
        authorId: user.uid,
        authorName: user.displayName || user.email?.split('@')[0] || 'Pemain',
        isPublic: true,
        createdAtMs: Date.now(),
        isSeed: true,
      };
      setReplies((prev) => [...prev, localReply]);
      onPostsChange((prev) =>
        prev.map((p) =>
          p.id === selectedPost.id ? { ...p, repliesCount: p.repliesCount + 1 } : p,
        ),
      );
      setReplyBody('');
      onNotify('Balasan ditambahkan pada diskusi contoh.');
      return;
    }
    setSendingReply(true);
    try {
      const created = await createForumReply(selectedPost.id, replyBody);
      setReplies((prev) => [...prev, created]);
      onPostsChange((prev) =>
        prev.map((p) =>
          p.id === selectedPost.id ? { ...p, repliesCount: p.repliesCount + 1 } : p,
        ),
      );
      setReplyBody('');
      onNotify('Balasan berhasil dikirim.');
    } catch (err) {
      setReplyError(err instanceof Error ? err.message : 'Gagal mengirim balasan.');
    } finally {
      setSendingReply(false);
    }
  };

  const handleToggleLike = async () => {
    if (!selectedPost) return;
    if (!user) {
      onSignIn();
      return;
    }
    if (selectedPost.isSeed) {
      const next = !liked;
      setLiked(next);
      onPostsChange((prev) =>
        prev.map((p) =>
          p.id === selectedPost.id
            ? { ...p, likesCount: Math.max(0, p.likesCount + (next ? 1 : -1)) }
            : p,
        ),
      );
      return;
    }
    try {
      const next = await togglePostLike(selectedPost.id, liked);
      setLiked(next);
      onPostsChange((prev) =>
        prev.map((p) =>
          p.id === selectedPost.id
            ? { ...p, likesCount: Math.max(0, p.likesCount + (next ? 1 : -1)) }
            : p,
        ),
      );
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal memperbarui suka.', 'error');
    }
  };

  const handleDeletePost = async (post: ForumPostRecord) => {
    if (!user || post.isSeed || post.authorId !== user.uid) return;
    try {
      await deleteForumPost(post.id);
      onPostsChange((prev) => prev.filter((p) => p.id !== post.id));
      setSelectedPostId(null);
      onNotify('Diskusi telah dihapus.');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal menghapus diskusi.', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-slate-100">
            Forum Diskusi Komunitas
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Tanyakan strategi boss, bagikan build terbaru, atau diskusikan rute farming lintas semua paket game.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowComposer((v) => !v);
            setFormError('');
          }}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Buat diskusi baru
        </button>
      </div>

      {/* New Post Composer */}
      {showComposer && (
        <form
          onSubmit={handleSubmitPost}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
              Tulis Diskusi atau Tips Baru
            </h2>
            {!user && (
              <button
                type="button"
                onClick={onSignIn}
                className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
              >
                Masuk dengan Google
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="post-game" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Paket game
              </label>
              <select
                id="post-game"
                value={newGameId}
                onChange={(e) => setNewGameId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              >
                {games.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="post-category" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Kategori
              </label>
              <select
                id="post-category"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as ForumCategory)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              >
                {CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="post-title" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Judul diskusi
            </label>
            <input
              id="post-title"
              type="text"
              maxLength={140}
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Contoh: Tips mengalahkan boss tanpa ramuan di patch terbaru"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-600"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="post-body" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              Isi panduan / pertanyaan
            </label>
            <textarea
              id="post-body"
              rows={4}
              maxLength={4000}
              value={newBody}
              onChange={(e) => setNewBody(e.target.value)}
              placeholder="Tulis langkah, alasan, atau pertanyaan secara ringkas dan jelas..."
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-600"
            />
          </div>

          {formError && (
            <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
              {formError}
            </p>
          )}

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                setShowComposer(false);
                setFormError('');
              }}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 disabled:opacity-50 cursor-pointer"
            >
              {submitting ? 'Menyimpan...' : 'Publikasikan'}
            </button>
          </div>
        </form>
      )}

      {/* Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800/80 overflow-x-auto max-w-full">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategoryFilter(c.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                categoryFilter === c.id
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <label htmlFor="forum-game-filter" className="sr-only">
            Filter berdasarkan game
          </label>
          <select
            id="forum-game-filter"
            value={gameFilter}
            onChange={(e) => setGameFilter(e.target.value)}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
          >
            <option value="all">Semua paket game</option>
            {games.map((g) => (
              <option key={g.id} value={g.id}>
                {g.title}
              </option>
            ))}
          </select>

          <label htmlFor="forum-sort" className="sr-only">
            Urutkan diskusi
          </label>
          <select
            id="forum-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'latest' | 'popular')}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
          >
            <option value="latest">Terbaru</option>
            <option value="popular">Terpopuler</option>
          </select>
        </div>
      </div>

      {/* Main Split: Feed + Thread Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div
          className={`space-y-2.5 ${selectedPost ? 'hidden lg:block lg:col-span-5' : 'lg:col-span-12'}`}
        >
          {filteredPosts.length === 0 ? (
            <div className="py-12 text-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-500">
              Belum ada diskusi untuk filter ini.
            </div>
          ) : (
            filteredPosts.map((post) => {
              const game = games.find((g) => g.id === post.gameId);
              const active = selectedPost?.id === post.id;
              return (
                <button
                  key={post.id}
                  type="button"
                  onClick={() => setSelectedPostId(post.id)}
                  className={`w-full text-left p-5 rounded-xl border transition-colors cursor-pointer ${
                    active
                      ? 'border-teal-600 dark:border-teal-500 bg-teal-50/50 dark:bg-teal-950/30'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    <span>{game?.title || 'Komunitas'}</span>
                    <span aria-hidden="true"> · </span>
                    <span className="capitalize">{post.category}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{post.authorName}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{formatRelativeTimeID(post.createdAtMs)}</span>
                  </p>
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-100 mt-1.5">
                    {post.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                    {post.body}
                  </p>
                  <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400 mt-3 tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                      {post.likesCount}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                      {post.repliesCount} balasan
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Thread Detail View */}
        {selectedPost && (
          <div className="lg:col-span-7 lg:sticky lg:top-24 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-7 space-y-6">
            <button
              type="button"
              onClick={() => setSelectedPostId(null)}
              className="lg:hidden inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 dark:text-teal-400 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Kembali ke daftar diskusi
            </button>

            <div className="space-y-2 border-b border-slate-100 dark:border-slate-800 pb-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                <span>{games.find((g) => g.id === selectedPost.gameId)?.title || 'Komunitas'}</span>
                <span aria-hidden="true"> · </span>
                <span className="capitalize">{selectedPost.category}</span>
                <span aria-hidden="true"> · </span>
                <span>{selectedPost.authorName}</span>
                <span aria-hidden="true"> · </span>
                <span>{formatRelativeTimeID(selectedPost.createdAtMs)}</span>
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
                {selectedPost.title}
              </h2>
            </div>

            <p className="text-[15px] text-slate-700 dark:text-slate-300 leading-7 whitespace-pre-line">
              {selectedPost.body}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleToggleLike}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer tabular-nums ${
                    liked
                      ? 'border-teal-700 dark:border-teal-400 bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300'
                      : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                  Bermanfaat ({selectedPost.likesCount})
                </button>
              </div>

              {user && !selectedPost.isSeed && selectedPost.authorId === user.uid && (
                <button
                  type="button"
                  onClick={() => handleDeletePost(selectedPost)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Hapus diskusi
                </button>
              )}
            </div>

            {/* Replies List */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                Balasan ({replies.length})
              </h3>
              {loadingReplies ? (
                <p className="text-xs text-slate-500">Memuat balasan...</p>
              ) : replies.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Belum ada balasan. Bagikan pendapat atau pengalamanmu di bawah.
                </p>
              ) : (
                <div className="space-y-3">
                  {replies.map((rep) => (
                    <div
                      key={rep.id}
                      className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-1"
                    >
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {rep.authorName}
                        </span>{' '}
                        · {formatRelativeTimeID(rep.createdAtMs)}
                      </p>
                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {rep.body}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {/* Reply Form */}
              <form onSubmit={handleReplySubmit} className="space-y-2 pt-2">
                <label htmlFor="reply-input" className="sr-only">
                  Tulis balasan
                </label>
                <div className="flex gap-2">
                  <input
                    id="reply-input"
                    type="text"
                    maxLength={2000}
                    value={replyBody}
                    onChange={(e) => setReplyBody(e.target.value)}
                    placeholder={
                      user
                        ? 'Tulis balasan atau tips tambahan...'
                        : 'Masuk untuk membalas diskusi ini...'
                    }
                    className="flex-1 px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-600"
                  />
                  <button
                    type="submit"
                    disabled={sendingReply}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-teal-700 hover:bg-teal-800 dark:bg-teal-500 dark:hover:bg-teal-400 text-white dark:text-slate-950 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    Kirim
                  </button>
                </div>
                {replyError && (
                  <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                    {replyError}
                  </p>
                )}
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
