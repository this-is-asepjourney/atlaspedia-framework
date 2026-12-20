import test from 'node:test';
import assert from 'node:assert/strict';
import { searchGlobalIndex } from './search';
import type { ForumPostRecord, GamePack } from '../types/game';

const sampleGames: GamePack[] = [
  {
    id: 'aether-blade',
    title: 'Aether Blade',
    tagline: 'Action RPG dunia terbuka',
    genre: 'Action RPG',
    genreKey: 'action-rpg',
    platforms: 'PC, PS5',
    patchVersion: '2.4',
    releaseYear: 2026,
    accentColor: '#0F766E',
    artVariant: 'default',
    features: ['guides', 'counters', 'damageCalc', 'map', 'recipes', 'tips'],
    guidesCount: 1,
    summary: 'Panduan eksplorasi dunia terbuka.',
    guides: [
      {
        id: 'parry-guide',
        gameId: 'aether-blade',
        title: 'Teknik Parry Boss Naga Api',
        summary: 'Cara membaca animasi sebelum menangkis serangan api.',
        category: 'Pertarungan',
        difficulty: 'Menengah',
        readTimeMinutes: 5,
        imageCaption: 'Ilustrasi arena boss',
        visualTheme: 'slate',
        visualAccent: '#0F766E',
        updatedAt: '2026-12-10',
        sections: [],
      },
    ],
    counters: [
      {
        id: 'ember-lord',
        gameId: 'aether-blade',
        targetName: 'Pyro Sovereign',
        targetRole: 'Boss Api',
        threatLevel: 'Sangat Tinggi',
        elementOrType: 'Api',
        weaknesses: ['Es', 'Air'],
        recommendedCounters: ['Tombak Gletser'],
        timingWindow: '0.35 detik',
        strategy: 'Tunggu ayunan kedua lalu parry.',
        avoid: 'Berdiri di zona lava.',
      },
    ],
    recipes: [
      {
        id: 'frost-blade',
        gameId: 'aether-blade',
        name: 'Pedang Kristal Es',
        category: 'Senjata',
        rarity: 'Epik',
        station: 'Tempa Kuno',
        craftTime: '10 dtk',
        cost: '1.200 Emas',
        effect: '+35% Damage Es',
        ingredients: [{ name: 'Batu Beku', qty: 4, source: 'Puncak Utara' }],
      },
    ],
    mapMarkers: [
      {
        id: 'north-shrine',
        gameId: 'aether-blade',
        name: 'Kuil Angin Utara',
        type: 'shrine',
        region: 'Pegunungan Salju',
        x: 45,
        y: 20,
        description: 'Titik fast travel penting di utara.',
        loot: ['Batu Beku'],
        tip: 'Bawa ramuan hangat.',
      },
    ],
    cropPresets: [],
    damagePresets: [],
    quickTips: [],
  },
];

const samplePosts: ForumPostRecord[] = [
  {
    id: 'p1',
    gameId: 'aether-blade',
    category: 'tips',
    title: 'Rute cepat farming Batu Beku',
    body: 'Mulai dari Kuil Angin Utara lalu meluncur ke barat.',
    authorId: 'u1',
    authorName: 'Bima',
    isPublic: true,
    likesCount: 5,
    repliesCount: 1,
    createdAtMs: 1000,
    updatedAtMs: 1000,
  },
];

test('searchGlobalIndex returns empty list for blank query', () => {
  assert.deepEqual(searchGlobalIndex('   ', sampleGames, samplePosts), []);
});

test('searchGlobalIndex matches across games, counters, recipes, maps, and forum', () => {
  const iceResults = searchGlobalIndex('Batu Beku', sampleGames, samplePosts);
  const types = new Set(iceResults.map((r) => r.type));
  assert.ok(types.has('recipe'), 'should match recipe ingredient');
  assert.ok(types.has('map'), 'should match map marker loot');
  assert.ok(types.has('forum'), 'should match forum post');

  const bossResults = searchGlobalIndex('pyro sovereign', sampleGames, samplePosts);
  assert.equal(bossResults[0]?.type, 'counter');
  assert.equal(bossResults[0]?.gameId, 'aether-blade');
});
