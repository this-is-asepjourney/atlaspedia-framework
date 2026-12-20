import { useEffect, useMemo, useState } from 'react';
import { Check, Search } from 'lucide-react';
import type { CraftingRecipe, GamePack } from '../types/game';
import { GameArtwork } from './GameArtwork';

interface RecipesPanelProps {
  game: GamePack;
}

const STORAGE_KEY = 'atlaspedia-crafting-checks';

export function RecipesPanel({ game }: RecipesPanelProps) {
  const [category, setCategory] = useState<'Semua' | CraftingRecipe['category']>('Semua');
  const [query, setQuery] = useState('');
  const [checkedKeys, setCheckedKeys] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(checkedKeys));
    } catch {
      // ignore storage errors
    }
  }, [checkedKeys]);

  const categories = useMemo(() => {
    const set = new Set<CraftingRecipe['category']>();
    game.recipes.forEach((r) => set.add(r.category));
    return Array.from(set);
  }, [game.recipes]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return game.recipes.filter((r) => {
      if (category !== 'Semua' && r.category !== category) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.station.toLowerCase().includes(q) ||
        r.effect.toLowerCase().includes(q) ||
        r.ingredients.some((i) => i.name.toLowerCase().includes(q))
      );
    });
  }, [game.recipes, category, query]);

  const toggleIngredient = (key: string) => {
    setCheckedKeys((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
            Resep Crafting &amp; Daftar Bahan
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Centang bahan yang sudah kamu kumpulkan agar progres crafting tersimpan otomatis di browser ini.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <label htmlFor="recipe-search" className="sr-only">
            Cari resep atau bahan
          </label>
          <input
            id="recipe-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari resep atau bahan..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-teal-600"
          />
        </div>
      </div>

      <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800/80 overflow-x-auto max-w-full w-fit">
        <button
          type="button"
          onClick={() => setCategory('Semua')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
            category === 'Semua'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
          }`}
        >
          Semua ({game.recipes.length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
              category === cat
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="py-12 text-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-500 dark:text-slate-400">
          Tidak ada resep yang sesuai dengan pencarian.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((recipe) => {
            const doneCount = recipe.ingredients.filter(
              (ing) => checkedKeys[`${game.id}:${recipe.id}:${ing.name}`],
            ).length;
            const totalIng = recipe.ingredients.length;
            const complete = doneCount === totalIng && totalIng > 0;

            return (
              <article
                key={recipe.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden flex flex-col"
              >
                {recipe.imageUrl && (
                  <div className="h-36 overflow-hidden border-b border-slate-100 dark:border-slate-800">
                    <GameArtwork
                      src={recipe.imageUrl}
                      alt={`Ilustrasi stasiun ${recipe.station}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div className="p-5 flex flex-col flex-1 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {recipe.category} · {recipe.rarity} · {recipe.station}
                      </p>
                      <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                        {recipe.name}
                      </h3>
                    </div>
                    <span
                      className={`text-xs font-mono tabular-nums shrink-0 ${
                        complete
                          ? 'text-teal-700 dark:text-teal-400 font-semibold'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {doneCount}/{totalIng} bahan
                    </span>
                  </div>

                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {recipe.effect}
                  </p>

                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    Waktu: {recipe.craftTime} · Biaya: {recipe.cost}
                  </p>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 mt-auto">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Checklist bahan:
                    </p>
                    {recipe.ingredients.map((ing) => {
                      const key = `${game.id}:${recipe.id}:${ing.name}`;
                      const checked = Boolean(checkedKeys[key]);
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => toggleIngredient(key)}
                          className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                            checked
                              ? 'border-teal-300 dark:border-teal-800 bg-teal-50/70 dark:bg-teal-950/40'
                              : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                                checked
                                  ? 'bg-teal-700 dark:bg-teal-500 border-teal-700 dark:border-teal-500 text-white dark:text-slate-950'
                                  : 'border-slate-400 dark:border-slate-600'
                              }`}
                              aria-hidden="true"
                            >
                              {checked && <Check className="w-3 h-3" strokeWidth={3} />}
                            </span>
                            <div className="min-w-0">
                              <p
                                className={`text-xs font-medium truncate ${
                                  checked
                                    ? 'line-through text-slate-500 dark:text-slate-400'
                                    : 'text-slate-900 dark:text-slate-100'
                                }`}
                              >
                                {ing.name}
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                {ing.source}
                              </p>
                            </div>
                          </div>
                          <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-300 tabular-nums shrink-0">
                            ×{ing.qty}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
