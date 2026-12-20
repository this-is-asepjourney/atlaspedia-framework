import { useMemo, useState } from 'react';
import type { CropPreset, GamePack } from '../types/game';
import { calculateFarmingProfit, formatNumberID } from '../utils/calculators';

interface FarmingCalculatorPanelProps {
  game: GamePack;
}

const SEASONS: ('Semua' | CropPreset['season'])[] = ['Semua', 'Semi', 'Panas', 'Gugur', 'Dingin'];

export function FarmingCalculatorPanel({ game }: FarmingCalculatorPanelProps) {
  const [seasonFilter, setSeasonFilter] = useState<'Semua' | CropPreset['season']>('Semua');
  const [plots, setPlots] = useState(16);
  const [seasonDays, setSeasonDays] = useState(28);
  const [sellBonusPercent, setSellBonusPercent] = useState(0);
  const [growthSpeedPercent, setGrowthSpeedPercent] = useState(0);

  const computedRows = useMemo(() => {
    return game.cropPresets
      .filter((c) => seasonFilter === 'Semua' || c.season === seasonFilter)
      .map((preset) => ({
        preset,
        result: calculateFarmingProfit({
          preset,
          plots,
          seasonDays,
          sellBonusPercent,
          growthSpeedPercent,
        }),
      }))
      .sort((a, b) => b.result.netProfit - a.result.netProfit);
  }, [game.cropPresets, seasonFilter, plots, seasonDays, sellBonusPercent, growthSpeedPercent]);

  const topRow = computedRows[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
            Kalkulator Profit &amp; Energi Farming RPG
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Bandingkan laba bersih per musim, kecepatan panen dengan pupuk, serta efisiensi energi setiap tanaman.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800/80 overflow-x-auto max-w-full">
          {SEASONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSeasonFilter(s)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                seasonFilter === s
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="space-y-1.5">
          <label htmlFor="farm-plots" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Jumlah petak tanah
          </label>
          <input
            id="farm-plots"
            type="number"
            min={1}
            max={500}
            value={plots}
            onChange={(e) => setPlots(Math.max(1, Number(e.target.value) || 1))}
            className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-600"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="farm-days" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Sisa hari musim
          </label>
          <input
            id="farm-days"
            type="number"
            min={1}
            max={120}
            value={seasonDays}
            onChange={(e) => setSeasonDays(Math.max(1, Math.min(120, Number(e.target.value) || 1)))}
            className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-600"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="farm-bonus" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Bonus jual / Artisan (%)
          </label>
          <select
            id="farm-bonus"
            value={sellBonusPercent}
            onChange={(e) => setSellBonusPercent(Number(e.target.value))}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-600"
          >
            <option value={0}>Normal (0%)</option>
            <option value={10}>Kualitas Perak (+10%)</option>
            <option value={25}>Kualitas Emas (+25%)</option>
            <option value={45}>Olahan Artisan (+45%)</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="farm-speed" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            Pupuk percepat tumbuh
          </label>
          <select
            id="farm-speed"
            value={growthSpeedPercent}
            onChange={(e) => setGrowthSpeedPercent(Number(e.target.value))}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-600"
          >
            <option value={0}>Tanpa pupuk (0%)</option>
            <option value={15}>Pupuk Kompos (+15%)</option>
            <option value={25}>Pupuk Cepat (+25%)</option>
            <option value={40}>Pupuk Ajaib (+40%)</option>
          </select>
        </div>
      </div>

      {/* Best Pick Summary */}
      {topRow && (
        <div className="p-5 rounded-xl border border-teal-200 dark:border-teal-900/80 bg-teal-50/70 dark:bg-teal-950/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-teal-800 dark:text-teal-300">
              Rekomendasi paling menguntungkan · Musim {topRow.preset.season}
            </p>
            <h3 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100 mt-0.5">
              {topRow.preset.name}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              {topRow.preset.note}
            </p>
          </div>
          <div className="text-left sm:text-right shrink-0">
            <p className="text-xs text-slate-500 dark:text-slate-400">Estimasi profit bersih</p>
            <p
              data-testid="farm-top-profit"
              className="font-mono text-2xl sm:text-3xl font-semibold text-teal-800 dark:text-teal-300 tabular-nums"
            >
              {formatNumberID(topRow.result.netProfit)} Emas
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 tabular-nums mt-0.5">
              {formatNumberID(topRow.result.profitPerDay)} / hari · {topRow.result.harvestCount}x panen
            </p>
          </div>
        </div>
      )}

      {/* Comparison Table */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto">
        <table className="w-full text-sm text-left border-collapse min-w-[680px]">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <th className="py-3 px-4">Tanaman</th>
              <th className="py-3 px-4">Musim</th>
              <th className="py-3 px-4 text-right">Tumbuh</th>
              <th className="py-3 px-4 text-right">Panen</th>
              <th className="py-3 px-4 text-right">Modal Bibit</th>
              <th className="py-3 px-4 text-right">Profit Bersih</th>
              <th className="py-3 px-4 text-right">Profit / Hari</th>
              <th className="py-3 px-4 text-right">Emas / Energi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {computedRows.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-10 text-center text-slate-500 dark:text-slate-400">
                  Tidak ada data tanaman untuk musim ini.
                </td>
              </tr>
            ) : (
              computedRows.map(({ preset, result }) => (
                <tr
                  key={preset.id}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                >
                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-slate-900 dark:text-slate-100">{preset.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {preset.regrows ? `Tumbuh ulang ${preset.regrowDays} hr` : 'Sekali panen'}
                      {' · '}
                      {preset.yieldPerHarvest}x hasil
                    </p>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">{preset.season}</td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {result.adjustedGrowthDays} hr
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {result.harvestCount}x
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                    {formatNumberID(result.totalSeedCost)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-semibold tabular-nums text-teal-700 dark:text-teal-400">
                    {formatNumberID(result.netProfit)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {formatNumberID(result.profitPerDay)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-amber-700 dark:text-amber-400">
                    {result.goldPerEnergy}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
