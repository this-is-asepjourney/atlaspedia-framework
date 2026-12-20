import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  MessageSquare,
  Search,
  ThumbsUp,
  X,
} from 'lucide-react';
import { FEATURE_LABELS, GENRE_FILTERS } from '../data/games';
import type { AppView, ForumPostRecord, GamePack, GenreCategory } from '../types/game';
import { formatRelativeTimeID } from '../utils/calculators';
import { SEARCH_TYPE_LABELS, searchGlobalIndex } from '../utils/search';
import { GameArtwork } from './GameArtwork';

interface CatalogViewProps {
  games: GamePack[];
  forumPosts: ForumPostRecord[];
  bookmarkedGameIds: Set<string>;
  onToggleGameBookmark: (game: GamePack) => void;
  onNavigate: (view: AppView) => void;
  onOpenSearchModal: (initialQuery?: string) => void;
}

export function CatalogView({
  games,
  forumPosts,
  bookmarkedGameIds,
  onToggleGameBookmark,
  onNavigate,
  onOpenSearchModal,
}: CatalogViewProps) {
  const [genreFilter, setGenreFilter] = useState<GenreCategory>('all');
  const [inlineQuery, setInlineQuery] = useState('');

  const filteredGames = useMemo(() => {
    const q = inlineQuery.trim().toLowerCase();
    return games.filter((g) => {
      const matchGenre = genreFilter === 'all' || g.genreKey === genreFilter;
      if (!matchGenre) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.genre.toLowerCase().includes(q) ||
        g.tagline.toLowerCase().includes(q) ||
        g.platforms.toLowerCase().includes(q)
      );
    });
  }, [games, genreFilter, inlineQuery]);

  const liveMatches = useMemo(
    () => (inlineQuery.trim().length >= 2 ? searchGlobalIndex(inlineQuery, games, forumPosts, 5) : []),
    [inlineQuery, games, forumPosts],
  );

  const featuredGame = games[0];
  const recentPosts = useMemo(() => forumPosts.slice(0, 3), [forumPosts]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-14">
      {/* Hero + Quick Search Workspace */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
          <div className="space-y-3">
            <h1
              className="font-display text-3xl sm:text-4xl lg:text-[46px] font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-[1.12]"
              style={{ textWrap: 'balance' }}
            >
              Pilih paket game, temukan panduan lengkap dalam satu tempat.
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-400 max-w-xl leading-relaxed">
              Setiap paket memuat panduan bergambar, matriks counter game aksi, kalkulator damage dan profit farming RPG, peta interaktif open world, serta resep crafting.
            </p>
          </div>

          {/* Instant Search Input */}
          <div className="relative max-w-xl">
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 focus-within:border-teal-600 dark:focus-within:border-teal-400 focus-within:ring-2 focus-within:ring-teal-600/15 transition-all">
              <Search className="w-5 h-5 text-slate-400 shrink-0" aria-hidden="true" />
              <label htmlFor="catalog-search-input" className="sr-only">
                Cari game, panduan, resep, counter, atau lokasi peta
              </label>
              <input
                id="catalog-search-input"
                type="text"
                value={inlineQuery}
                onChange={(e) => setInlineQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && inlineQuery.trim()) {
                    onOpenSearchModal(inlineQuery);
                  }
                }}
                placeholder="Cari cepat: Aether Blade, parry, Bluberi, resep baja..."
                className="w-full bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
              />
              {inlineQuery && (
                <button
                  type="button"
                  onClick={() => setInlineQuery('')}
                  aria-label="Hapus pencarian"
                  className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => onOpenSearchModal(inlineQuery)}
                className="px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Cari detail
              </button>
            </div>

            {/* Instant dropdown preview for deep cross-game hits */}
            {liveMatches.length > 0 && (
              <div className="mt-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
                {liveMatches.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (item.type === 'game') onNavigate({ kind: 'game', gameId: item.gameId, tab: 'guides' });
                      else if (item.type === 'guide') onNavigate({ kind: 'game', gameId: item.gameId, tab: 'guides', guideId: item.targetId });
                      else if (item.type === 'counter') onNavigate({ kind: 'game', gameId: item.gameId, tab: 'counters' });
                      else if (item.type === 'recipe') onNavigate({ kind: 'game', gameId: item.gameId, tab: 'recipes' });
                      else if (item.type === 'map') onNavigate({ kind: 'game', gameId: item.gameId, tab: 'map', mapMarkerId: item.targetId });
                      else onNavigate({ kind: 'forum', gameId: item.gameId, postId: item.targetId });
                    }}
                    className="w-full px-4 py-2.5 text-left flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {SEARCH_TYPE_LABELS[item.type]} · {item.gameTitle} · {item.subtitle}
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Featured Game Pack spotlight */}
        {featuredGame && (
          <div className="lg:col-span-5">
            <button
              type="button"
              onClick={() => onNavigate({ kind: 'game', gameId: featuredGame.id, tab: 'guides' })}
              className="group relative w-full h-full min-h-[260px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 text-left block cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
            >
              <GameArtwork
                src={featuredGame.coverImage}
                alt={`Sampul paket game ${featuredGame.title}`}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/65 to-slate-950/10 flex flex-col justify-end p-6">
                <p className="text-xs text-teal-200 font-medium mb-1">
                  Paket unggulan · {featuredGame.genre} · Patch {featuredGame.patchVersion}
                </p>
                <h2 className="font-display text-2xl font-bold text-white">
                  {featuredGame.title}
                </h2>
                <p className="text-sm text-slate-200 mt-1 line-clamp-2">
                  {featuredGame.tagline}
                </p>
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-white mt-4 group-hover:text-teal-200 transition-colors">
                  Buka paket panduan
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </span>
              </div>
            </button>
          </div>
        )}
      </section>

      {/* Catalog Section: Genre Filter + Multi-Game Pack Grid */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
              Paket Game Tersedia
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
              Menampilkan {filteredGames.length} dari {games.length} paket panduan lengkap
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800/80 overflow-x-auto max-w-full">
            {GENRE_FILTERS.map((f) => {
              const active = genreFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setGenreFilter(f.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        {filteredGames.length === 0 ? (
          <div className="py-14 text-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <p className="text-base font-medium text-slate-800 dark:text-slate-200">
              Tidak ada paket game yang cocok
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Coba ubah filter genre atau gunakan pencarian detail untuk mencari isi panduan.
            </p>
            <div className="mt-4 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setGenreFilter('all');
                  setInlineQuery('');
                }}
                className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Reset filter
              </button>
              <button
                type="button"
                onClick={() => onOpenSearchModal(inlineQuery)}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-teal-700 dark:bg-teal-500 text-white dark:text-slate-950 hover:bg-teal-800 cursor-pointer"
              >
                Cari di seluruh panduan
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredGames.map((game) => {
              const saved = bookmarkedGameIds.has(game.id);
              return (
                <article
                  key={game.id}
                  className="group flex flex-col rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-teal-600/60 dark:hover:border-teal-500/50 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onNavigate({ kind: 'game', gameId: game.id, tab: 'guides' })}
                    className="relative aspect-[16/9] w-full overflow-hidden block cursor-pointer focus:outline-none"
                  >
                    <GameArtwork
                      src={game.coverImage}
                      alt={`Sampul ${game.title}`}
                      variant={game.artVariant}
                      accentColor={game.accentColor}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </button>

                  <div className="p-4 flex flex-col flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {game.genre} · Patch {game.patchVersion}
                      </p>
                      <button
                        type="button"
                        onClick={() => onToggleGameBookmark(game)}
                        aria-label={saved ? `Hapus simpanan ${game.title}` : `Simpan ${game.title}`}
                        className={`p-1 -m-1 rounded transition-colors cursor-pointer ${
                          saved
                            ? 'text-teal-700 dark:text-teal-400'
                            : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                        }`}
                      >
                        <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onNavigate({ kind: 'game', gameId: game.id, tab: 'guides' })}
                      className="text-left mt-1.5 cursor-pointer focus:outline-none"
                    >
                      <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100 group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
                        {game.title}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                        {game.tagline}
                      </p>
                    </button>

                    <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800/80 space-y-2.5">
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                        {game.features.map((f) => FEATURE_LABELS[f]).join(' · ')}
                      </p>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                          {game.guides.length} panduan
                          {game.recipes.length > 0 ? ` · ${game.recipes.length} resep` : ''}
                          {game.mapMarkers.length > 0 ? ` · ${game.mapMarkers.length} lokasi` : ''}
                        </span>
                        <button
                          type="button"
                          onClick={() => onNavigate({ kind: 'game', gameId: game.id, tab: 'guides' })}
                          className="font-semibold text-teal-700 dark:text-teal-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Buka
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Recent Community Forum & Tips Preview */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
              Diskusi &amp; Tips Komunitas Terbaru
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Berbagi build, counter terbaru, dan rute farming antar pemain.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ kind: 'forum' })}
            className="text-sm font-semibold text-teal-700 dark:text-teal-400 hover:underline whitespace-nowrap shrink-0 inline-flex items-center gap-1 cursor-pointer"
          >
            Lihat semua
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          {recentPosts.map((post) => {
            const game = games.find((g) => g.id === post.gameId);
            return (
              <button
                key={post.id}
                type="button"
                onClick={() => onNavigate({ kind: 'forum', gameId: post.gameId, postId: post.id })}
                className="w-full p-5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer"
              >
                <div className="space-y-1 min-w-0">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    <span>{game?.title || 'Komunitas'}</span>
                    <span aria-hidden="true"> · </span>
                    <span className="capitalize">{post.category}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{post.authorName}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{formatRelativeTimeID(post.createdAtMs)}</span>
                  </p>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {post.title}
                  </h3>
                </div>
                <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400 shrink-0 tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                    {post.likesCount}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                    {post.repliesCount}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
