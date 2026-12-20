import type { CropPreset } from '../types/game';

export interface DamageInput {
  baseAttack: number;
  skillMultiplier: number; // percentage e.g. 150 = 150%
  critRate: number; // 0..100
  critDamage: number; // percentage e.g. 180 = 180% total crit hit (or bonus; we treat >= 100 as total multiplier)
  elementalBonus: number; // percentage e.g. 35 = +35%
  flatDamageBonus: number;
  attackSpeed: number; // hits per second
  enemyDefense: number;
  enemyResistance: number; // -50..90 percentage
  playerLevel: number;
}

export interface DamageOutput {
  normalHit: number;
  critHit: number;
  averageHit: number;
  dps: number;
  defenseMultiplier: number;
  resistanceMultiplier: number;
  effectiveCritRate: number;
  ttkSeconds: (enemyHp: number) => number;
}

export function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

/**
 * Menghitung estimasi damage per hit, critical, dan DPS secara deterministik.
 * Formula:
 *   raw = baseAttack * (skillMultiplier / 100) + flatDamageBonus
 *   elem = raw * (1 + elementalBonus / 100)
 *   defMult = (playerLevel * 5 + 500) / (playerLevel * 5 + 500 + enemyDefense)
 *   resMult = 1 - enemyResistance / 100
 *   normalHit = elem * defMult * resMult
 *   critHit = normalHit * (critDamage / 100)
 *   averageHit = normalHit * (1 - critChance) + critHit * critChance
 */
export function calculateActionDamage(input: DamageInput): DamageOutput {
  const baseAttack = Math.max(0, Number.isFinite(input.baseAttack) ? input.baseAttack : 0);
  const skillMultiplier = Math.max(0, Number.isFinite(input.skillMultiplier) ? input.skillMultiplier : 0);
  const effectiveCritRate = clamp(input.critRate, 0, 100);
  const critDamage = Math.max(100, Number.isFinite(input.critDamage) ? input.critDamage : 100);
  const elementalBonus = clamp(input.elementalBonus, -50, 500);
  const flatDamageBonus = Math.max(0, Number.isFinite(input.flatDamageBonus) ? input.flatDamageBonus : 0);
  const attackSpeed = clamp(input.attackSpeed, 0.1, 20);
  const enemyDefense = Math.max(0, Number.isFinite(input.enemyDefense) ? input.enemyDefense : 0);
  const enemyResistance = clamp(input.enemyResistance, -50, 95);
  const playerLevel = clamp(input.playerLevel, 1, 200);

  const raw = baseAttack * (skillMultiplier / 100) + flatDamageBonus;
  const elemental = raw * (1 + elementalBonus / 100);
  const defenseBase = playerLevel * 5 + 500;
  const defenseMultiplier = defenseBase / (defenseBase + enemyDefense);
  const resistanceMultiplier = 1 - enemyResistance / 100;

  const normalHit = Math.max(0, Math.round(elemental * defenseMultiplier * resistanceMultiplier));
  const critHit = Math.max(0, Math.round(normalHit * (critDamage / 100)));
  const critChance = effectiveCritRate / 100;
  const averageHit = Math.max(
    0,
    Math.round(normalHit * (1 - critChance) + critHit * critChance),
  );
  const dps = Math.max(0, Math.round(averageHit * attackSpeed));

  return {
    normalHit,
    critHit,
    averageHit,
    dps,
    defenseMultiplier: Math.round(defenseMultiplier * 1000) / 1000,
    resistanceMultiplier: Math.round(resistanceMultiplier * 1000) / 1000,
    effectiveCritRate,
    ttkSeconds: (enemyHp: number) => {
      if (dps <= 0 || enemyHp <= 0) return 0;
      return Math.round((enemyHp / dps) * 10) / 10;
    },
  };
}

export interface FarmingCalcInput {
  preset: CropPreset;
  plots: number;
  seasonDays: number;
  sellBonusPercent: number; // e.g., artisan / quality bonus
  growthSpeedPercent: number; // e.g., fertilizer speed boost 0..50%
}

export interface FarmingCalcOutput {
  harvestCount: number;
  adjustedGrowthDays: number;
  totalSeedCost: number;
  totalRevenue: number;
  netProfit: number;
  profitPerDay: number;
  roiPercent: number;
  totalEnergyUsed: number;
  goldPerEnergy: number;
}

/**
 * Menghitung keuntungan bersih tanaman farming RPG dalam satu rentang hari musim.
 */
export function calculateFarmingProfit(input: FarmingCalcInput): FarmingCalcOutput {
  const { preset } = input;
  const plots = Math.max(1, Math.floor(Number.isFinite(input.plots) ? input.plots : 1));
  const seasonDays = clamp(Math.floor(input.seasonDays), 1, 120);
  const sellBonusPercent = clamp(input.sellBonusPercent, 0, 200);
  const growthSpeedPercent = clamp(input.growthSpeedPercent, 0, 60);

  const speedFactor = 1 - growthSpeedPercent / 100;
  const adjustedGrowthDays = Math.max(1, Math.ceil(preset.growthDays * speedFactor));

  let harvestCount = 0;
  let totalSeedCost = 0;

  if (preset.regrows && preset.regrowDays && preset.regrowDays > 0) {
    if (seasonDays >= adjustedGrowthDays) {
      const remaining = seasonDays - adjustedGrowthDays;
      harvestCount = 1 + Math.floor(remaining / preset.regrowDays);
      totalSeedCost = preset.seedCost * plots;
    }
  } else {
    harvestCount = Math.floor(seasonDays / adjustedGrowthDays);
    totalSeedCost = preset.seedCost * plots * harvestCount;
  }

  const effectiveSellPrice = preset.sellPrice * (1 + sellBonusPercent / 100);
  const totalRevenue = Math.round(
    harvestCount * plots * preset.yieldPerHarvest * effectiveSellPrice,
  );
  const netProfit = totalRevenue - totalSeedCost;
  const profitPerDay = Math.round(netProfit / seasonDays);
  const roiPercent =
    totalSeedCost > 0 ? Math.round((netProfit / totalSeedCost) * 100) : 0;

  const totalEnergyUsed = Math.max(1, seasonDays * plots * preset.energyPerDay);
  const goldPerEnergy = Math.round((netProfit / totalEnergyUsed) * 10) / 10;

  return {
    harvestCount,
    adjustedGrowthDays,
    totalSeedCost,
    totalRevenue,
    netProfit,
    profitPerDay,
    roiPercent,
    totalEnergyUsed,
    goldPerEnergy,
  };
}

export function formatNumberID(value: number): string {
  return new Intl.NumberFormat('id-ID').format(Math.round(value));
}

export function formatRelativeTimeID(timestampMs: number, nowMs: number = Date.now()): string {
  const diffSec = Math.max(0, Math.floor((nowMs - timestampMs) / 1000));
  if (diffSec < 60) return 'baru saja';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} mnt lalu`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} jam lalu`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 30) return `${diffDay} hari lalu`;
  return new Date(timestampMs).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
