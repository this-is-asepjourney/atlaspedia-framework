export type GameFeature =
  | 'guides'
  | 'counters'
  | 'damageCalc'
  | 'farmingCalc'
  | 'map'
  | 'recipes'
  | 'tips';

export type GenreCategory =
  | 'all'
  | 'action-rpg'
  | 'farming-rpg'
  | 'souls-action'
  | 'survival-crafting'
  | 'tactical-action';

export type ForumCategory =
  | 'diskusi'
  | 'tips'
  | 'build'
  | 'counter'
  | 'pertanyaan';

export interface GuideSection {
  id: string;
  heading: string;
  body: string;
  tip?: string;
}

export interface GameGuide {
  id: string;
  gameId: string;
  title: string;
  summary: string;
  category: string;
  difficulty: 'Pemula' | 'Menengah' | 'Lanjutan';
  readTimeMinutes: number;
  imageUrl?: string;
  imageCaption: string;
  visualTheme: string;
  visualAccent: string;
  updatedAt: string;
  sections: GuideSection[];
}

export interface CounterEntry {
  id: string;
  gameId: string;
  targetName: string;
  targetRole: string;
  threatLevel: 'Sedang' | 'Tinggi' | 'Sangat Tinggi';
  elementOrType: string;
  weaknesses: string[];
  recommendedCounters: string[];
  timingWindow: string;
  strategy: string;
  avoid: string;
}

export interface RecipeIngredient {
  name: string;
  qty: number;
  source: string;
}

export interface CraftingRecipe {
  id: string;
  gameId: string;
  name: string;
  category: 'Senjata' | 'Armor' | 'Konsumsi' | 'Alat' | 'Material' | 'Bangunan';
  rarity: 'Umum' | 'Langka' | 'Epik' | 'Legendaris';
  station: string;
  craftTime: string;
  cost: string;
  effect: string;
  imageUrl?: string;
  ingredients: RecipeIngredient[];
}

export type MapMarkerType =
  | 'boss'
  | 'resource'
  | 'shrine'
  | 'merchant'
  | 'quest'
  | 'farm';

export interface MapMarker {
  id: string;
  gameId: string;
  name: string;
  type: MapMarkerType;
  region: string;
  x: number; // 0..100 percentage
  y: number; // 0..100 percentage
  recommendedLevel?: number;
  respawn?: string;
  description: string;
  loot: string[];
  tip: string;
}

export interface CropPreset {
  id: string;
  name: string;
  season: 'Semi' | 'Panas' | 'Gugur' | 'Dingin';
  seedCost: number;
  sellPrice: number;
  growthDays: number;
  regrows: boolean;
  regrowDays?: number;
  energyPerDay: number;
  yieldPerHarvest: number;
  note: string;
}

export interface DamagePreset {
  id: string;
  name: string;
  baseAttack: number;
  skillMultiplier: number;
  critRate: number;
  critDamage: number;
  elementalBonus: number;
  flatDamageBonus: number;
  attackSpeed: number;
  enemyDefense: number;
  enemyResistance: number;
  playerLevel: number;
}

export interface GamePack {
  id: string;
  title: string;
  tagline: string;
  genre: string;
  genreKey: Exclude<GenreCategory, 'all'>;
  platforms: string;
  patchVersion: string;
  releaseYear: number;
  coverImage?: string;
  mapImage?: string;
  accentColor: string;
  artVariant: 'skyhaven' | 'shadow' | 'default';
  features: GameFeature[];
  guidesCount: number;
  summary: string;
  guides: GameGuide[];
  counters: CounterEntry[];
  recipes: CraftingRecipe[];
  mapMarkers: MapMarker[];
  cropPresets: CropPreset[];
  damagePresets: DamagePreset[];
  quickTips: {
    id: string;
    title: string;
    body: string;
    tag: string;
    updatedAt: string;
  }[];
}

export interface ForumPostRecord {
  id: string;
  gameId: string;
  category: ForumCategory;
  title: string;
  body: string;
  authorId: string;
  authorName: string;
  isPublic: boolean;
  likesCount: number;
  repliesCount: number;
  createdAtMs: number;
  updatedAtMs: number;
  isSeed?: boolean;
}

export interface ForumReplyRecord {
  id: string;
  postId: string;
  body: string;
  authorId: string;
  authorName: string;
  isPublic: boolean;
  createdAtMs: number;
  isSeed?: boolean;
}

export interface BookmarkRecord {
  id: string;
  userId: string;
  itemType: 'game' | 'guide' | 'recipe' | 'counter' | 'post';
  itemId: string;
  gameId: string;
  title: string;
  subtitle: string;
  createdAtMs: number;
}

export type AppView =
  | { kind: 'catalog' }
  | { kind: 'game'; gameId: string; tab?: GameFeature; guideId?: string; mapMarkerId?: string }
  | { kind: 'forum'; gameId?: string; postId?: string }
  | { kind: 'tips' }
  | { kind: 'saved' };
