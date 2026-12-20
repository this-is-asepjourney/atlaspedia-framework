import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateActionDamage, calculateFarmingProfit } from './calculators';
import type { CropPreset } from '../types/game';

test('calculateActionDamage computes base, crit, average, and DPS accurately', () => {
  const result = calculateActionDamage({
    baseAttack: 1000,
    skillMultiplier: 150,
    critRate: 50,
    critDamage: 200,
    elementalBonus: 20,
    flatDamageBonus: 0,
    attackSpeed: 2,
    enemyDefense: 1000,
    enemyResistance: 0,
    playerLevel: 100, // defenseBase = 1000 -> defMult = 0.5
  });

  // raw = 1500, elemental = 1800, normal = 1800 * 0.5 = 900
  assert.equal(result.defenseMultiplier, 0.5);
  assert.equal(result.normalHit, 900);
  assert.equal(result.critHit, 1800);
  assert.equal(result.averageHit, 1350);
  assert.equal(result.dps, 2700);
  assert.equal(result.ttkSeconds(27000), 10);
});

test('calculateActionDamage clamps extreme and negative inputs safely', () => {
  const result = calculateActionDamage({
    baseAttack: -50,
    skillMultiplier: 100,
    critRate: 250,
    critDamage: 50,
    elementalBonus: -90,
    flatDamageBonus: -10,
    attackSpeed: 0,
    enemyDefense: -100,
    enemyResistance: 120,
    playerLevel: 0,
  });

  assert.equal(result.effectiveCritRate, 100);
  assert.equal(result.normalHit, 0);
  assert.equal(result.dps, 0);
  assert.equal(result.ttkSeconds(5000), 0);
});

test('calculateFarmingProfit handles regrowing crops correctly', () => {
  const blueberry: CropPreset = {
    id: 'blueberry',
    name: 'Bluberi Lembah',
    season: 'Panas',
    seedCost: 80,
    sellPrice: 50,
    growthDays: 10,
    regrows: true,
    regrowDays: 4,
    energyPerDay: 2,
    yieldPerHarvest: 3,
    note: 'Tumbuh ulang setiap 4 hari',
  };

  // In 28 days: first harvest day 10, then 14, 18, 22, 26 => 5 harvests
  const res = calculateFarmingProfit({
    preset: blueberry,
    plots: 10,
    seasonDays: 28,
    sellBonusPercent: 0,
    growthSpeedPercent: 0,
  });

  assert.equal(res.harvestCount, 5);
  assert.equal(res.totalSeedCost, 800);
  assert.equal(res.totalRevenue, 7500);
  assert.equal(res.netProfit, 6700);
  assert.equal(res.profitPerDay, Math.round(6700 / 28));
});

test('calculateFarmingProfit handles single-harvest crops with speed bonus', () => {
  const turnip: CropPreset = {
    id: 'turnip',
    name: 'Lobak Emas',
    season: 'Semi',
    seedCost: 20,
    sellPrice: 60,
    growthDays: 4,
    regrows: false,
    energyPerDay: 2,
    yieldPerHarvest: 1,
    note: 'Panen cepat awal musim',
  };

  const res = calculateFarmingProfit({
    preset: turnip,
    plots: 5,
    seasonDays: 12,
    sellBonusPercent: 10,
    growthSpeedPercent: 25, // 4 * 0.75 = 3 days -> 4 harvests
  });

  assert.equal(res.adjustedGrowthDays, 3);
  assert.equal(res.harvestCount, 4);
  assert.equal(res.totalSeedCost, 400);
  assert.equal(res.totalRevenue, 1320);
  assert.equal(res.netProfit, 920);
});
