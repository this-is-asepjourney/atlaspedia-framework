import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  MessageSquare,
  Search,
} from 'lucide-react';
import { FEATURE_LABELS } from '../data/games';
import type {
  AppView,
  ForumPostRecord,
  GameFeature,
  GameGuide,
  GamePack,
} from '../types/game';
import { formatRelativeTimeID } from '../utils/calculators';
import { CountersPanel } from './CountersPanel';
import { DamageCalculatorPanel } from './DamageCalculatorPanel';
import { FarmingCalculatorPanel } from './FarmingCalculatorPanel';
import { GameArtwork } from './GameArtwork';
import { InteractiveMapPanel } from './InteractiveMapPanel';
import { RecipesPanel } from './RecipesPanel';

interface GamePackViewProps {
  game: GamePack;
  initialTab?: GameFeature;
  initialGuideId?: string;
  initialMapMarkerId?: string;
  forumPosts: ForumPostRecord[];
  bookmarkedIds: Set<string>;
  onToggleBookmark: (item: {
    itemType: 'game' | 'guide';
    itemId: string;
    gameId: string;
    title: string;
    subtitle: string;
  }) => void;
  onNavigate: (view: AppView) => void;
  onOpenSearchModal: (initialQuery?: string) => void;
}

export function GamePackView({
  game,
  initialTab,
  initialGuideId,
  initialMapMarkerId,
  forumPosts,
  bookmarkedIds,
  onToggleBookmark,
  onNavigate,
  onOpenSearchModal,
}: GamePackViewProps) {
  const validInitialTab =
    initialTab && game.features.includes(initialTab) ? initialTab : game.features[0];

  const [activeTab, setActiveTab] = useState<GameFeature>(validInitialTab);
  const [selectedGuideId, setSelectedGuideId] = useState<string>(
    initialGuideId || game.guides[0]?.id || '',
  );

  useEffect(() => {
    setActiveTab(
      initialTab && game.features.includes(initialTab) ? initialTab : game.features[0],
    );
  }, [game.id, initialTab, game.features]);

  useEffect(() => {
    if (initialGuideId && game.guides.some((g) => g.id === initialGuideId)) {
      setSelectedGuideId(initialGuideId);
    } else if (!game.guides.some((g) => g.id === selectedGuideId)) {
      setSelectedGuideId(game.guides[0]?.id || '');
    }
  }, [game.id, initialGuideId, game.guides, selectedGuideId]);

  const selectedGuide: GameGuide | undefined = useMemo(
    () => game.guides.find((g) => g.id === selectedGuideId) || game.guides[0],
    [game.guides, selectedGuideId],
  );

  const gameForumPosts = useMemo(
    () => forumPosts.filter((p) => p.gameId === game.id).slice(0, 5),
    [forumPosts, game.id],
  );

  const isGameSaved = bookmarkedIds.has(`game:${game.id}`);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
      {/* Breadcrumb & Quick Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate({ kind: 'catalog' })}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-teal-700 dark:hover:text-teal-400 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Semua paket game
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenSearchModal(game.title + ' ')}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" aria-hidden="true" />
            Cari di paket
          </button>
          <button
            type="button"
            onClick={() =>
              onToggleBookmark({
                itemType: 'game',
                itemId: game.id,
                gameId: game.id,
                title: game.title,
                subtitle: `${game.genre} · Patch ${game.patchVersion}`,
              })
            }
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              isGameSaved
                ? 'border-teal-700 dark:border-teal-400 bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300'
                : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" fill={isGameSaved ? 'currentColor' : 'none'} />
            {isGameSaved ? 'Tersimpan' : 'Simpan paket'}
          </button>
        </div>
      </div>

      {/* Game Pack Hero Banner */}
      <section className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 min-h-[220px] sm:min-h-[260px] flex items-end">
        <div className="absolute inset-0">
          <GameArtwork
            src={game.coverImage}
            alt={`Ilustrasi dunia ${game.title}`}
            variant={game.artVariant}
            accentColor={game.accentColor}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/92 via-slate-950/55 to-slate-950/15" />
        </div>
        <div className="relative z-10 p-6 sm:p-8 max-w-3xl space-y-2">
          <p className="text-xs font-medium text-teal-200">
            {game.genre} · {game.platforms} · Patch {game.patchVersion}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
            {game.title}
          </h1>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl">
            {game.summary}
          </p>
        </div>
      </section>

      {/* Pack Sub-Navigation Tabs */}
      <div className="border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
        <div className="flex items-center gap-1 min-w-max pb-px" role="tablist" aria-label="Fitur paket game">
          {game.features.map((feature) => {
            const active = activeTab === feature;
            return (
              <button
                key={feature}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(feature)}
                className={`relative px-4 py-3 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'text-teal-700 dark:text-teal-400'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {FEATURE_LABELS[feature]}
                {active && (
                  <span
                    className="absolute left-2 right-2 bottom-0 h-[2px] bg-teal-700 dark:bg-teal-400"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Feature Content */}
      <section className="min-h-[360px]">
        {activeTab === 'guides' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Guide List Rail */}
            <aside className="lg:col-span-4 space-y-3">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                Daftar panduan ({game.guides.length})
              </p>
              <div className="space-y-2.5">
                {game.guides.map((guide) => {
                  const isSelected = selectedGuide?.id === guide.id;
                  return (
                    <button
                      key={guide.id}
                      type="button"
                      onClick={() => setSelectedGuideId(guide.id)}
                      className={`w-full text-left rounded-xl border p-3.5 transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-teal-600 dark:border-teal-500 bg-teal-50/60 dark:bg-teal-950/35'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {guide.category} · {guide.difficulty} · {guide.readTimeMinutes} mnt
                      </p>
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1 leading-snug">
                        {guide.title}
                      </h3>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Illustrated Guide Reader */}
            <div className="lg:col-span-8">
              {selectedGuide ? (
                <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
                  <figure className="border-b border-slate-100 dark:border-slate-800">
                    <div className="aspect-[16/9] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                      <GameArtwork
                        src={selectedGuide.imageUrl || game.coverImage}
                        alt={selectedGuide.imageCaption}
                        variant={game.artVariant}
                        accentColor={selectedGuide.visualAccent}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <figcaption className="px-6 py-2.5 text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/80">
                      Ilustrasi: {selectedGuide.imageCaption}
                    </figcaption>
                  </figure>

                  <div className="p-6 sm:p-8 space-y-6">
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
                      <div className="space-y-2 max-w-2xl">
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {selectedGuide.category} · Tingkat {selectedGuide.difficulty} · Diperbarui {selectedGuide.updatedAt}
                        </p>
                        <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100 leading-tight">
                          {selectedGuide.title}
                        </h2>
                        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
                          {selectedGuide.summary}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onToggleBookmark({
                            itemType: 'guide',
                            itemId: selectedGuide.id,
                            gameId: game.id,
                            title: selectedGuide.title,
                            subtitle: `${game.title} · ${selectedGuide.category}`,
                          })
                        }
                        className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border shrink-0 cursor-pointer ${
                          bookmarkedIds.has(`guide:${selectedGuide.id}`)
                            ? 'border-teal-700 dark:border-teal-400 bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300'
                            : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <Bookmark
                          className="w-3.5 h-3.5"
                          fill={bookmarkedIds.has(`guide:${selectedGuide.id}`) ? 'currentColor' : 'none'}
                        />
                        {bookmarkedIds.has(`guide:${selectedGuide.id}`) ? 'Disimpan' : 'Simpan panduan'}
                      </button>
                    </div>

                    <div className="space-y-6 max-w-prose">
                      {selectedGuide.sections.map((section) => (
                        <div key={section.id} className="space-y-2.5">
                          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                            {section.heading}
                          </h3>
                          <p className="text-[15px] text-slate-700 dark:text-slate-300 leading-7">
                            {section.body}
                          </p>
                          {section.tip && (
                            <div className="mt-3 p-4 rounded-xl bg-amber-50/75 dark:bg-amber-950/25 border border-amber-200/80 dark:border-amber-900/60">
                              <p className="text-xs font-semibold text-amber-800 dark:text-amber-300 mb-1">
                                Catatan penting
                              </p>
                              <p className="text-sm text-amber-950 dark:text-amber-100 leading-relaxed">
                                {section.tip}
                              </p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </article>
              ) : (
                <div className="p-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center text-sm text-slate-500">
                  Belum ada panduan di paket ini.
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'counters' && <CountersPanel game={game} />}
        {activeTab === 'damageCalc' && <DamageCalculatorPanel game={game} />}
        {activeTab === 'farmingCalc' && <FarmingCalculatorPanel game={game} />}
        {activeTab === 'map' && (
          <InteractiveMapPanel game={game} initialMarkerId={initialMapMarkerId} />
        )}
        {activeTab === 'recipes' && <RecipesPanel game={game} />}

        {activeTab === 'tips' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {game.quickTips.map((tip) => (
                <article
                  key={tip.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2"
                >
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {tip.tag} · {tip.updatedAt}
                  </p>
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                    {tip.title}
                  </h3>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {tip.body}
                  </p>
                </article>
              ))}
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-3">
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                  Diskusi komunitas {game.title}
                </h3>
                <button
                  type="button"
                  onClick={() => onNavigate({ kind: 'forum', gameId: game.id })}
                  className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  Buka forum {game.title}
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              {gameForumPosts.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Belum ada diskusi untuk game ini. Jadilah yang pertama membagikan tips di forum!
                </p>
              ) : (
                <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                  {gameForumPosts.map((post) => (
                    <button
                      key={post.id}
                      type="button"
                      onClick={() =>
                        onNavigate({ kind: 'forum', gameId: game.id, postId: post.id })
                      }
                      className="w-full p-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          <span className="capitalize">{post.category}</span> · {post.authorName} ·{' '}
                          {formatRelativeTimeID(post.createdAtMs)}
                        </p>
                        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate mt-0.5">
                          {post.title}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                        <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                        {post.repliesCount}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
