import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { AppView, ForumPostRecord, GamePack } from '../types/game';
import { formatRelativeTimeID } from '../utils/calculators';

interface TipsViewProps {
  games: GamePack[];
  forumPosts: ForumPostRecord[];
  onNavigate: (view: AppView) => void;
}

export function TipsView({ games, forumPosts, onNavigate }: TipsViewProps) {
  const [gameFilter, setGameFilter] = useState<string>('all');

  const curatedTips = useMemo(() => {
    const list: {
      id: string;
      gameId: string;
      gameTitle: string;
      tag: string;
      title: string;
      body: string;
      meta: string;
      target: AppView;
    }[] = [];

    for (const game of games) {
      if (gameFilter !== 'all' && game.id !== gameFilter) continue;
      for (const tip of game.quickTips) {
        list.push({
          id: `cur-${game.id}-${tip.id}`,
          gameId: game.id,
          gameTitle: game.title,
          tag: tip.tag,
          title: tip.title,
          body: tip.body,
          meta: tip.updatedAt,
          target: { kind: 'game', gameId: game.id, tab: 'tips' },
        });
      }
    }

    for (const post of forumPosts) {
      if (post.category !== 'tips' && post.category !== 'counter') continue;
      if (gameFilter !== 'all' && post.gameId !== gameFilter) continue;
      const g = games.find((item) => item.id === post.gameId);
      list.push({
        id: `com-${post.id}`,
        gameId: post.gameId,
        gameTitle: g?.title || 'Komunitas',
        tag: post.category === 'counter' ? 'Counter Komunitas' : 'Tips Komunitas',
        title: post.title,
        body: post.body,
        meta: `${post.authorName} · ${formatRelativeTimeID(post.createdAtMs)}`,
        target: { kind: 'forum', gameId: post.gameId, postId: post.id },
      });
    }

    return list;
  }, [games, forumPosts, gameFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-slate-100">
            Tips &amp; Trik Terbaru
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Ringkasan trik cepat dari tim panduan dan kontribusi komunitas pemain.
          </p>
        </div>

        <div>
          <label htmlFor="tips-game-filter" className="sr-only">
            Filter game
          </label>
          <select
            id="tips-game-filter"
            value={gameFilter}
            onChange={(e) => setGameFilter(e.target.value)}
            className="px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
          >
            <option value="all">Semua paket game</option>
            {games.map((g) => (
              <option key={g.id} value={g.id}>
                {g.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {curatedTips.map((tip) => (
          <article
            key={tip.id}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {tip.gameTitle} · {tip.tag} · {tip.meta}
              </p>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                {tip.title}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">
                {tip.body}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate(tip.target)}
              className="self-start inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline cursor-pointer"
            >
              Baca selengkapnya
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}
