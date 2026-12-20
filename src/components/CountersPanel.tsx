import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { CounterEntry, GamePack } from '../types/game';

interface CountersPanelProps {
  game: GamePack;
}

export function CountersPanel({ game }: CountersPanelProps) {
  const [query, setQuery] = useState('');
  const [threatFilter, setThreatFilter] = useState<'Semua' | CounterEntry['threatLevel']>('Semua');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return game.counters.filter((c) => {
      if (threatFilter !== 'Semua' && c.threatLevel !== threatFilter) return false;
      if (!q) return true;
      return (
        c.targetName.toLowerCase().includes(q) ||
        c.targetRole.toLowerCase().includes(q) ||
        c.weaknesses.some((w) => w.toLowerCase().includes(q)) ||
        c.recommendedCounters.some((rc) => rc.toLowerCase().includes(q))
      );
    });
  }, [game.counters, query, threatFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
            Matriks Counter &amp; Kelemahan Target
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Cari boss, karakter, atau unit lawan untuk melihat kelemahan utama, timing parry, dan counter terbaik.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <label htmlFor="counter-search" className="sr-only">
            Cari boss atau kelemahan
          </label>
          <input
            id="counter-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari target atau kelemahan..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-teal-600"
          />
        </div>
      </div>

      <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800/80 overflow-x-auto max-w-full w-fit">
        {(['Semua', 'Sedang', 'Tinggi', 'Sangat Tinggi'] as const).map((level) => (
          <button
            key={level}
            type="button"
            onClick={() => setThreatFilter(level)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
              threatFilter === level
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            {level}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="py-12 text-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm text-slate-500 dark:text-slate-400">
          Tidak ada data counter untuk filter tersebut.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filtered.map((entry) => (
            <article
              key={entry.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {entry.targetRole} · {entry.elementOrType}
                  </p>
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                    {entry.targetName}
                  </h3>
                </div>
                <span className="text-xs font-semibold text-amber-700 dark:text-amber-400 shrink-0">
                  Ancaman: {entry.threatLevel}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    Kelemahan utama
                  </p>
                  <p className="text-slate-900 dark:text-slate-100 font-medium">
                    {entry.weaknesses.join(', ')}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    Rekomendasi counter
                  </p>
                  <p className="text-teal-700 dark:text-teal-400 font-medium">
                    {entry.recommendedCounters.join(', ')}
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-700 dark:text-slate-300">
                <span className="font-semibold text-slate-900 dark:text-slate-100">Timing parry / celah: </span>
                <span className="font-mono">{entry.timingWindow}</span>
              </div>

              <div className="space-y-2 text-sm leading-relaxed">
                <p className="text-slate-700 dark:text-slate-300">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">Strategi: </span>
                  {entry.strategy}
                </p>
                <p className="text-slate-600 dark:text-slate-400">
                  <span className="font-semibold text-red-700 dark:text-red-400">Hindari: </span>
                  {entry.avoid}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
