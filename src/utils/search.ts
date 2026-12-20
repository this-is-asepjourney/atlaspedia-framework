import type { ForumPostRecord, GamePack } from '../types/game';

export type SearchResultType =
  | 'game'
  | 'guide'
  | 'counter'
  | 'recipe'
  | 'map'
  | 'forum';

export interface SearchResultItem {
  id: string;
  type: SearchResultType;
  gameId: string;
  gameTitle: string;
  title: string;
  subtitle: string;
  targetId?: string;
  score: number;
}

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function computeScore(query: string, primary: string, secondary: string): number {
  const p = normalize(primary);
  const s = normalize(secondary);
  if (!query) return 0;
  if (p === query) return 100;
  if (p.startsWith(query)) return 85;
  if (p.includes(query)) return 70;

  const tokens = query.split(/\s+/).filter(Boolean);
  if (tokens.length > 1) {
    const allInPrimary = tokens.every((t) => p.includes(t));
    if (allInPrimary) return 65;
    const allInCombined = tokens.every((t) => p.includes(t) || s.includes(t));
    if (allInCombined) return 45;
  }

  if (s.includes(query)) return 40;
  return 0;
}

/**
 * Pencarian global cepat lintas paket game, panduan, counter, resep, lokasi peta, dan forum.
 */
export function searchGlobalIndex(
  rawQuery: string,
  games: GamePack[],
  forumPosts: ForumPostRecord[],
  maxResults = 18,
): SearchResultItem[] {
  const query = normalize(rawQuery);
  if (!query) return [];

  const results: SearchResultItem[] = [];

  for (const game of games) {
    const gameScore = computeScore(
      query,
      game.title,
      `${game.genre} ${game.tagline} ${game.platforms} ${game.summary}`,
    );
    if (gameScore > 0) {
      results.push({
        id: `game:${game.id}`,
        type: 'game',
        gameId: game.id,
        gameTitle: game.title,
        title: game.title,
        subtitle: `${game.genre} · ${game.platforms}`,
        score: gameScore + 10,
      });
    }

    for (const guide of game.guides) {
      const score = computeScore(
        query,
        guide.title,
        `${guide.category} ${guide.summary} ${guide.difficulty}`,
      );
      if (score > 0) {
        results.push({
          id: `guide:${game.id}:${guide.id}`,
          type: 'guide',
          gameId: game.id,
          gameTitle: game.title,
          title: guide.title,
          subtitle: `${guide.category} · ${guide.readTimeMinutes} mnt baca`,
          targetId: guide.id,
          score,
        });
      }
    }

    for (const counter of game.counters) {
      const score = computeScore(
        query,
        counter.targetName,
        `${counter.targetRole} ${counter.weaknesses.join(' ')} ${counter.recommendedCounters.join(' ')} ${counter.elementOrType}`,
      );
      if (score > 0) {
        results.push({
          id: `counter:${game.id}:${counter.id}`,
          type: 'counter',
          gameId: game.id,
          gameTitle: game.title,
          title: `Counter ${counter.targetName}`,
          subtitle: `${counter.targetRole} · Lemah: ${counter.weaknesses.slice(0, 2).join(', ')}`,
          targetId: counter.id,
          score,
        });
      }
    }

    for (const recipe of game.recipes) {
      const score = computeScore(
        query,
        recipe.name,
        `${recipe.category} ${recipe.station} ${recipe.effect} ${recipe.ingredients.map((i) => i.name).join(' ')}`,
      );
      if (score > 0) {
        results.push({
          id: `recipe:${game.id}:${recipe.id}`,
          type: 'recipe',
          gameId: game.id,
          gameTitle: game.title,
          title: recipe.name,
          subtitle: `${recipe.category} · ${recipe.station}`,
          targetId: recipe.id,
          score,
        });
      }
    }

    for (const marker of game.mapMarkers) {
      const score = computeScore(
        query,
        marker.name,
        `${marker.region} ${marker.type} ${marker.description} ${marker.loot.join(' ')}`,
      );
      if (score > 0) {
        results.push({
          id: `map:${game.id}:${marker.id}`,
          type: 'map',
          gameId: game.id,
          gameTitle: game.title,
          title: marker.name,
          subtitle: `${marker.region} · Peta Open World`,
          targetId: marker.id,
          score,
        });
      }
    }
  }

  for (const post of forumPosts) {
    const game = games.find((g) => g.id === post.gameId);
    const score = computeScore(query, post.title, `${post.category} ${post.body} ${post.authorName}`);
    if (score > 0) {
      results.push({
        id: `forum:${post.id}`,
        type: 'forum',
        gameId: post.gameId,
        gameTitle: game ? game.title : 'Komunitas',
        title: post.title,
        subtitle: `Forum ${post.category} · ${post.authorName}`,
        targetId: post.id,
        score: score - 2,
      });
    }
  }

  return results
    .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title, 'id'))
    .slice(0, maxResults);
}

export const SEARCH_TYPE_LABELS: Record<SearchResultType, string> = {
  game: 'Paket Game',
  guide: 'Panduan',
  counter: 'Counter',
  recipe: 'Resep',
  map: 'Peta',
  forum: 'Forum',
};
