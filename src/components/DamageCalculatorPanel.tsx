import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { GamePack } from '../types/game';
import { calculateActionDamage, formatNumberID, type DamageInput } from '../utils/calculators';

interface DamageCalculatorPanelProps {
  game: GamePack;
}

const DEFAULT_INPUT: DamageInput = {
  baseAttack: 850,
  skillMultiplier: 160,
  critRate: 55,
  critDamage: 180,
  elementalBonus: 30,
  flatDamageBonus: 80,
  attackSpeed: 1.5,
  enemyDefense: 600,
  enemyResistance: 0,
  playerLevel: 50,
};

export function DamageCalculatorPanel({ game }: DamageCalculatorPanelProps) {
  const initial = game.damagePresets[0]
    ? {
        baseAttack: game.damagePresets[0].baseAttack,
        skillMultiplier: game.damagePresets[0].skillMultiplier,
        critRate: game.damagePresets[0].critRate,
        critDamage: game.damagePresets[0].critDamage,
        elementalBonus: game.damagePresets[0].elementalBonus,
        flatDamageBonus: game.damagePresets[0].flatDamageBonus,
        attackSpeed: game.damagePresets[0].attackSpeed,
        enemyDefense: game.damagePresets[0].enemyDefense,
        enemyResistance: game.damagePresets[0].enemyResistance,
        playerLevel: game.damagePresets[0].playerLevel,
      }
    : DEFAULT_INPUT;

  const [input, setInput] = useState<DamageInput>(initial);
  const [enemyHp, setEnemyHp] = useState<number>(35000);
  const [activePresetId, setActivePresetId] = useState<string>(game.damagePresets[0]?.id || '');

  const output = useMemo(() => calculateActionDamage(input), [input]);

  const applyPreset = (presetId: string) => {
    const p = game.damagePresets.find((item) => item.id === presetId);
    if (!p) return;
    setActivePresetId(p.id);
    setInput({
      baseAttack: p.baseAttack,
      skillMultiplier: p.skillMultiplier,
      critRate: p.critRate,
      critDamage: p.critDamage,
      elementalBonus: p.elementalBonus,
      flatDamageBonus: p.flatDamageBonus,
      attackSpeed: p.attackSpeed,
      enemyDefense: p.enemyDefense,
      enemyResistance: p.enemyResistance,
      playerLevel: p.playerLevel,
    });
  };

  const updateField = (key: keyof DamageInput, rawValue: string) => {
    const num = Number(rawValue);
    setActivePresetId('');
    setInput((prev) => ({
      ...prev,
      [key]: Number.isFinite(num) ? num : 0,
    }));
  };

  const critBarPct = output.critHit > 0 ? Math.round((output.averageHit / output.critHit) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
            Kalkulator Damage &amp; DPS
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Uji kombinasi attack, crit, bonus elemen, dan ketahanan musuh sebelum meningkatkan senjata.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setInput(initial);
            setActivePresetId(game.damagePresets[0]?.id || '');
            setEnemyHp(35000);
          }}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          Reset nilai
        </button>
      </div>

      {game.damagePresets.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Preset build:
          </span>
          {game.damagePresets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                activePresetId === preset.id
                  ? 'border-teal-700 dark:border-teal-400 bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {preset.name}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Input Controls */}
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <NumberField
              id="dmg-atk"
              label="Base Attack / Kekuatan"
              value={input.baseAttack}
              min={0}
              max={10000}
              onChange={(v) => updateField('baseAttack', v)}
            />
            <NumberField
              id="dmg-mult"
              label="Multiplier Skill (%)"
              value={input.skillMultiplier}
              min={10}
              max={2000}
              onChange={(v) => updateField('skillMultiplier', v)}
            />
            <NumberField
              id="dmg-crit-rate"
              label="Crit Rate (%)"
              value={input.critRate}
              min={0}
              max={100}
              onChange={(v) => updateField('critRate', v)}
            />
            <NumberField
              id="dmg-crit-dmg"
              label="Crit Damage Total (%)"
              value={input.critDamage}
              min={100}
              max={500}
              onChange={(v) => updateField('critDamage', v)}
            />
            <NumberField
              id="dmg-elem"
              label="Bonus Elemen (%)"
              value={input.elementalBonus}
              min={-50}
              max={300}
              onChange={(v) => updateField('elementalBonus', v)}
            />
            <NumberField
              id="dmg-flat"
              label="Bonus Damage Datar"
              value={input.flatDamageBonus}
              min={0}
              max={5000}
              onChange={(v) => updateField('flatDamageBonus', v)}
            />
            <NumberField
              id="dmg-spd"
              label="Kecepatan Serang (hit/dtk)"
              value={input.attackSpeed}
              min={0.1}
              max={15}
              step={0.1}
              onChange={(v) => updateField('attackSpeed', v)}
            />
            <NumberField
              id="dmg-lvl"
              label="Level Karakter"
              value={input.playerLevel}
              min={1}
              max={150}
              onChange={(v) => updateField('playerLevel', v)}
            />
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-3">
              Statistik Target / Musuh
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <NumberField
                id="dmg-def"
                label="Defense Musuh"
                value={input.enemyDefense}
                min={0}
                max={5000}
                onChange={(v) => updateField('enemyDefense', v)}
              />
              <NumberField
                id="dmg-res"
                label="Resistansi Elemen (%)"
                value={input.enemyResistance}
                min={-50}
                max={90}
                onChange={(v) => updateField('enemyResistance', v)}
              />
              <NumberField
                id="dmg-hp"
                label="HP Target (untuk TTK)"
                value={enemyHp}
                min={100}
                max={10000000}
                onChange={(v) => setEnemyHp(Math.max(100, Number(v) || 0))}
              />
            </div>
          </div>
        </div>

        {/* Result Summary */}
        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Estimasi DPS rata-rata</p>
            <p
              data-testid="damage-dps-output"
              className="font-mono text-4xl font-semibold text-teal-700 dark:text-teal-400 tabular-nums mt-1"
            >
              {formatNumberID(output.dps)}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
              Waktu kalahkan target ({formatNumberID(enemyHp)} HP):{' '}
              <span className="font-mono font-medium text-slate-900 dark:text-slate-100">
                {output.ttkSeconds(enemyHp)} detik
              </span>
            </p>
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600 dark:text-slate-400">Hit Normal</span>
              <span data-testid="damage-normal-output" className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                {formatNumberID(output.normalHit)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600 dark:text-slate-400">Hit Rata-rata</span>
              <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                {formatNumberID(output.averageHit)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600 dark:text-slate-400">Hit Kritikal</span>
              <span data-testid="damage-crit-output" className="font-mono font-semibold text-amber-700 dark:text-amber-400 tabular-nums">
                {formatNumberID(output.critHit)}
              </span>
            </div>
          </div>

          <div className="space-y-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Konsistensi rata-rata vs puncak crit</span>
              <span className="font-mono tabular-nums">{critBarPct}%</span>
            </div>
            <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-teal-600 dark:bg-teal-400 transition-all duration-200"
                style={{ width: `${Math.min(100, Math.max(0, critBarPct))}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70">
              <p className="text-slate-500 dark:text-slate-400">Faktor Defense</p>
              <p className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
                {Math.round(output.defenseMultiplier * 100)}% masuk
              </p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/70">
              <p className="text-slate-500 dark:text-slate-400">Faktor Resistansi</p>
              <p className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
                {Math.round(output.resistanceMultiplier * 100)}% masuk
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function NumberField({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-xs font-medium text-slate-700 dark:text-slate-300"
      >
        {label}
      </label>
      <input
        id={id}
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 text-sm font-mono tabular-nums rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-teal-600 dark:focus:border-teal-400 focus:ring-2 focus:ring-teal-600/15"
      />
    </div>
  );
}
