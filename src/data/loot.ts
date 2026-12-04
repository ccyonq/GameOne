import {
  AffixType,
  AltarEntry,
  ComputedHeroStats,
  EQUIPMENT_SLOTS,
  EquipmentSlot,
  EquippedGear,
  Item,
  ItemAffix,
  PlayerSave,
  Rarity,
  ShrineUpgradeKey,
  ShrineUpgrades,
  WeaponClass,
} from '../types/game';
import { detectInitialLanguage } from './i18n';

export const MAX_ALTAR_ITEMS = 24;
export const MAX_LOCKED_ALTAR_ITEMS = 8;
export const MAX_STASH_ITEMS = 120;
export const MAX_SHRINE_RANK = 10;

export const RARITY_COLORS: Record<
  Rarity,
  { text: string; border: string; bg: string; glow: string; hex: string }
> = {
  common: {
    text: 'text-slate-200',
    border: 'border-slate-500/45',
    bg: 'bg-slate-800/55',
    glow: 'shadow-none',
    hex: '#e2e8f0',
  },
  uncommon: {
    text: 'text-emerald-300',
    border: 'border-emerald-500/55',
    bg: 'bg-emerald-950/50',
    glow: 'shadow-[0_0_12px_rgba(16,185,129,0.2)]',
    hex: '#34d399',
  },
  rare: {
    text: 'text-sky-300',
    border: 'border-sky-400/60',
    bg: 'bg-sky-950/50',
    glow: 'shadow-[0_0_14px_rgba(56,189,248,0.25)]',
    hex: '#38bdf8',
  },
  epic: {
    text: 'text-purple-300',
    border: 'border-purple-400/70',
    bg: 'bg-purple-950/55',
    glow: 'shadow-[0_0_18px_rgba(192,132,252,0.3)]',
    hex: '#c084fc',
  },
  legendary: {
    text: 'text-amber-300',
    border: 'border-amber-400/80',
    bg: 'bg-amber-950/50',
    glow: 'shadow-[0_0_22px_rgba(251,191,36,0.35)]',
    hex: '#fbbf24',
  },
};

const RARITY_MULTIPLIER: Record<Rarity, number> = {
  common: 1.0,
  uncommon: 1.35,
  rare: 1.8,
  epic: 2.45,
  legendary: 3.35,
};

const RARITY_AFFIX_COUNT: Record<Rarity, [number, number]> = {
  common: [0, 1],
  uncommon: [1, 2],
  rare: [2, 3],
  epic: [3, 4],
  legendary: [4, 5],
};

const PREFIX_KEYS = [
  'prefix.cursed',
  'prefix.blessed',
  'prefix.crimson',
  'prefix.jade',
  'prefix.ancient',
  'prefix.sacred',
];

interface ItemTemplate {
  nameKey: string;
  loreKey: string;
  slot: EquipmentSlot;
  weaponClass?: WeaponClass;
  baseDamage?: number;
  baseArmor?: number;
  baseMaxHp?: number;
}

const ITEM_TEMPLATES: ItemTemplate[] = [
  // Weapons (3 classes)
  {
    nameKey: 'item.meed_mor.name',
    loreKey: 'item.meed_mor.lore',
    slot: 'weapon',
    weaponClass: 'exorcist',
    baseDamage: 24,
  },
  {
    nameKey: 'item.krabi_spirit.name',
    loreKey: 'item.krabi_spirit.lore',
    slot: 'weapon',
    weaponClass: 'exorcist',
    baseDamage: 27,
  },
  {
    nameKey: 'item.thanu.name',
    loreKey: 'item.thanu.lore',
    slot: 'weapon',
    weaponClass: 'hunter',
    baseDamage: 22,
  },
  {
    nameKey: 'item.bow_night.name',
    loreKey: 'item.bow_night.lore',
    slot: 'weapon',
    weaponClass: 'hunter',
    baseDamage: 25,
  },
  {
    nameKey: 'item.khampee.name',
    loreKey: 'item.khampee.lore',
    slot: 'weapon',
    weaponClass: 'medium',
    baseDamage: 20,
  },
  {
    nameKey: 'item.censer_jade.name',
    loreKey: 'item.censer_jade.lore',
    slot: 'weapon',
    weaponClass: 'medium',
    baseDamage: 23,
  },
  // Headgear
  {
    nameKey: 'item.chada.name',
    loreKey: 'item.chada.lore',
    slot: 'headgear',
    baseArmor: 4,
    baseMaxHp: 22,
  },
  {
    nameKey: 'item.sakyant_bandana.name',
    loreKey: 'item.sakyant_bandana.lore',
    slot: 'headgear',
    baseArmor: 3,
    baseMaxHp: 16,
  },
  {
    nameKey: 'item.bamboo_hat.name',
    loreKey: 'item.bamboo_hat.lore',
    slot: 'headgear',
    baseArmor: 3,
    baseMaxHp: 18,
  },
  // Amulet
  {
    nameKey: 'item.takrut.name',
    loreKey: 'item.takrut.lore',
    slot: 'amulet',
    baseMaxHp: 24,
  },
  {
    nameKey: 'item.phra_khruang.name',
    loreKey: 'item.phra_khruang.lore',
    slot: 'amulet',
    baseArmor: 4,
    baseMaxHp: 18,
  },
  {
    nameKey: 'item.bone_pendant.name',
    loreKey: 'item.bone_pendant.lore',
    slot: 'amulet',
    baseDamage: 6,
  },
  // Body Armor
  {
    nameKey: 'item.saffron_robe.name',
    loreKey: 'item.saffron_robe.lore',
    slot: 'armor',
    baseArmor: 7,
    baseMaxHp: 34,
  },
  {
    nameKey: 'item.cursed_shroud.name',
    loreKey: 'item.cursed_shroud.lore',
    slot: 'armor',
    baseArmor: 5,
    baseMaxHp: 26,
    baseDamage: 5,
  },
  {
    nameKey: 'item.yantra_vest.name',
    loreKey: 'item.yantra_vest.lore',
    slot: 'armor',
    baseArmor: 8,
    baseMaxHp: 30,
  },
  // Gloves
  {
    nameKey: 'item.sacred_wraps.name',
    loreKey: 'item.sacred_wraps.lore',
    slot: 'gloves',
    baseDamage: 5,
    baseArmor: 2,
  },
  {
    nameKey: 'item.iron_gauntlets.name',
    loreKey: 'item.iron_gauntlets.lore',
    slot: 'gloves',
    baseArmor: 5,
    baseMaxHp: 14,
  },
  // Boots
  {
    nameKey: 'item.spirit_walkers.name',
    loreKey: 'item.spirit_walkers.lore',
    slot: 'boots',
    baseArmor: 3,
    baseMaxHp: 12,
  },
  {
    nameKey: 'item.mud_sandals.name',
    loreKey: 'item.mud_sandals.lore',
    slot: 'boots',
    baseArmor: 2,
    baseMaxHp: 16,
  },
  // Rings (can equip in ring1 or ring2)
  {
    nameKey: 'item.leklai_ring.name',
    loreKey: 'item.leklai_ring.lore',
    slot: 'ring1',
    baseArmor: 3,
    baseDamage: 4,
  },
  {
    nameKey: 'item.yantra_band.name',
    loreKey: 'item.yantra_band.lore',
    slot: 'ring1',
    baseDamage: 6,
  },
  {
    nameKey: 'item.jade_ring.name',
    loreKey: 'item.jade_ring.lore',
    slot: 'ring1',
    baseMaxHp: 18,
  },
];

const AFFIX_POOL: { type: AffixType; min: number; max: number }[] = [
  { type: 'maxHp', min: 10, max: 28 },
  { type: 'damage', min: 3, max: 11 },
  { type: 'attackSpeed', min: 4, max: 12 },
  { type: 'critChance', min: 3, max: 9 },
  { type: 'critDamage', min: 10, max: 28 },
  { type: 'moveSpeed', min: 3, max: 9 },
  { type: 'armor', min: 2, max: 6 },
  { type: 'pickupRadius', min: 12, max: 32 },
  { type: 'goldFind', min: 8, max: 22 },
  { type: 'hpRegen', min: 1, max: 3 },
  { type: 'dashCooldown', min: 4, max: 12 },
  { type: 'elementalBurn', min: 4, max: 14 },
  { type: 'area', min: 6, max: 16 },
  { type: 'lifesteal', min: 1, max: 4 },
  { type: 'spiritDamage', min: 6, max: 18 },
];

let uidCounter = 1;
function makeItemId(): string {
  uidCounter += 1;
  return `it_${Date.now().toString(36)}_${uidCounter}_${Math.floor(Math.random() * 9999).toString(36)}`;
}

export function rollRarity(
  source: 'normal' | 'elite' | 'miniboss' | 'finalboss',
  luckBonus = 0
): Rarity {
  // Luck softly increases odds of higher rarities while keeping Epic/Legendary rewarding
  const luckMult = 1 + Math.min(1.8, luckBonus * 0.08);
  const roll = Math.random() * 100;

  if (source === 'finalboss') {
    const leg = Math.min(28, 12 * luckMult);
    const epic = Math.min(44, 30 * luckMult);
    const rare = 38;
    if (roll < leg) return 'legendary';
    if (roll < leg + epic) return 'epic';
    if (roll < leg + epic + rare) return 'rare';
    return 'uncommon';
  }

  if (source === 'miniboss') {
    const leg = Math.min(12, 4.5 * luckMult);
    const epic = Math.min(30, 16 * luckMult);
    const rare = 38;
    if (roll < leg) return 'legendary';
    if (roll < leg + epic) return 'epic';
    if (roll < leg + epic + rare) return 'rare';
    return 'uncommon';
  }

  if (source === 'elite') {
    const leg = Math.min(5, 1.5 * luckMult);
    const epic = Math.min(16, 7.5 * luckMult);
    const rare = Math.min(34, 24 * luckMult);
    const uncommon = 38;
    if (roll < leg) return 'legendary';
    if (roll < leg + epic) return 'epic';
    if (roll < leg + epic + rare) return 'rare';
    if (roll < leg + epic + rare + uncommon) return 'uncommon';
    return 'common';
  }

  // normal drop
  const leg = Math.min(1.2, 0.3 * luckMult);
  const epic = Math.min(4.5, 1.8 * luckMult);
  const rare = Math.min(14, 8 * luckMult);
  const uncommon = 28;
  if (roll < leg) return 'legendary';
  if (roll < leg + epic) return 'epic';
  if (roll < leg + epic + rare) return 'rare';
  if (roll < leg + epic + rare + uncommon) return 'uncommon';
  return 'common';
}

export function generateItem(options?: {
  slot?: EquipmentSlot;
  rarity?: Rarity;
  weaponClass?: WeaponClass;
  tier?: number;
  source?: 'normal' | 'elite' | 'miniboss' | 'finalboss';
  luck?: number;
}): Item {
  const rarity = options?.rarity ?? rollRarity(options?.source ?? 'elite', options?.luck ?? 0);
  const tier = options?.tier ?? 1;

  let candidates = ITEM_TEMPLATES;
  if (options?.slot) {
    const targetSlot = options.slot === 'ring2' ? 'ring1' : options.slot;
    candidates = candidates.filter((t) => t.slot === targetSlot);
  }
  if (options?.weaponClass) {
    candidates = candidates.filter((t) => t.weaponClass === options.weaponClass);
  }
  const tpl = candidates[Math.floor(Math.random() * candidates.length)] ?? ITEM_TEMPLATES[0];

  const mult = RARITY_MULTIPLIER[rarity] * (1 + (tier - 1) * 0.14);
  const baseDamage = tpl.baseDamage ? Math.round(tpl.baseDamage * mult) : undefined;
  const baseArmor = tpl.baseArmor ? Math.round(tpl.baseArmor * mult) : undefined;
  const baseMaxHp = tpl.baseMaxHp ? Math.round(tpl.baseMaxHp * mult) : undefined;

  const [minAf, maxAf] = RARITY_AFFIX_COUNT[rarity];
  const affixCount = minAf + Math.floor(Math.random() * (maxAf - minAf + 1));

  const usedTypes = new Set<AffixType>();
  const affixes: ItemAffix[] = [];
  for (let i = 0; i < affixCount; i++) {
    const available = AFFIX_POOL.filter((a) => !usedTypes.has(a.type));
    if (!available.length) break;
    const picked = available[Math.floor(Math.random() * available.length)];
    usedTypes.add(picked.type);
    const raw = picked.min + Math.random() * (picked.max - picked.min);
    const scaled = Math.max(1, Math.round(raw * (0.75 + RARITY_MULTIPLIER[rarity] * 0.25)));
    affixes.push({ type: picked.type, value: scaled });
  }

  const power = Math.round(
    (baseDamage ?? 0) * 3.2 +
      (baseArmor ?? 0) * 4.5 +
      (baseMaxHp ?? 0) * 1.1 +
      affixes.reduce((acc, a) => acc + a.value * 2.1, 0) +
      RARITY_MULTIPLIER[rarity] * 14
  );

  const sellValue = Math.max(12, Math.round(power * 0.55));
  const prefixKey =
    rarity === 'common'
      ? undefined
      : PREFIX_KEYS[Math.floor(Math.random() * PREFIX_KEYS.length)];

  const item: Item = {
    id: makeItemId(),
    nameKey: tpl.nameKey,
    loreKey: tpl.loreKey,
    slot: options?.slot === 'ring2' ? 'ring2' : tpl.slot,
    rarity,
    power,
    affixes,
    sellValue,
    visualSeed: Math.floor(Math.random() * 10000),
  };

  if (prefixKey) item.prefixKey = prefixKey;
  if (tpl.weaponClass) item.weaponClass = tpl.weaponClass;
  if (baseDamage !== undefined) item.baseDamage = baseDamage;
  if (baseArmor !== undefined) item.baseArmor = baseArmor;
  if (baseMaxHp !== undefined) item.baseMaxHp = baseMaxHp;

  return item;
}

export function calculateBuybackCost(item: Item): number {
  const rarityFactor: Record<Rarity, number> = {
    common: 1.5,
    uncommon: 2.1,
    rare: 3.1,
    epic: 4.5,
    legendary: 6.5,
  };
  return Math.max(35, Math.round(item.power * rarityFactor[item.rarity]));
}

export function getShrineUpgradeCost(key: ShrineUpgradeKey, currentRank: number): number {
  const baseCost: Record<ShrineUpgradeKey, number> = {
    maxHp: 60,
    baseDamage: 80,
    goldFind: 75,
    luck: 90,
    moveSpeed: 70,
    armorRevival: 110,
  };
  return Math.round(baseCost[key] * Math.pow(1.62, currentRank));
}

export function createStarterSave(uid: string): PlayerSave {
  const starterDagger = generateItem({
    slot: 'weapon',
    weaponClass: 'exorcist',
    rarity: 'uncommon',
    tier: 1,
  });
  const starterCrossbow = generateItem({
    slot: 'weapon',
    weaponClass: 'hunter',
    rarity: 'common',
    tier: 1,
  });
  const starterIncense = generateItem({
    slot: 'weapon',
    weaponClass: 'medium',
    rarity: 'common',
    tier: 1,
  });
  const starterBandana = generateItem({
    slot: 'headgear',
    rarity: 'common',
    tier: 1,
  });
  const starterTakrut = generateItem({
    slot: 'amulet',
    rarity: 'uncommon',
    tier: 1,
  });
  const starterRobe = generateItem({
    slot: 'armor',
    rarity: 'common',
    tier: 1,
  });
  const starterSandals = generateItem({
    slot: 'boots',
    rarity: 'common',
    tier: 1,
  });

  return {
    uid,
    spiritGold: 160,
    equipped: {
      weapon: starterDagger,
      headgear: starterBandana,
      amulet: starterTakrut,
      armor: starterRobe,
      gloves: null,
      boots: null,
      ring1: null,
      ring2: null,
    },
    stash: [starterCrossbow, starterIncense, starterSandals],
    altar: [],
    shrine: {
      maxHp: 0,
      baseDamage: 0,
      goldFind: 0,
      luck: 0,
      moveSpeed: 0,
      armorRevival: 0,
    },
    language: detectInitialLanguage(),
    stats: {
      totalRuns: 0,
      victories: 0,
      totalKills: 0,
      totalGoldEarned: 0,
      bestSurvivalSec: 0,
      bossesSlain: 0,
    },
    schemaVersion: 1,
  };
}

export function computeHeroStats(
  equipped: EquippedGear,
  shrine: ShrineUpgrades
): ComputedHeroStats {
  const weaponClass: WeaponClass = equipped.weapon?.weaponClass ?? 'exorcist';

  let maxHp = 110 + shrine.maxHp * 18;
  let damage = 14;
  let attackSpeedPct = 0;
  let critChancePct = weaponClass === 'exorcist' ? 18 : 8;
  let critDamagePct = 155;
  let moveSpeedPct = weaponClass === 'hunter' ? 12 : 0;
  moveSpeedPct += shrine.moveSpeed * 4;
  let armor = shrine.armorRevival * 3;
  let pickupRadius = 78;
  let goldFindPct = shrine.goldFind * 12;
  const luck = shrine.luck;
  let hpRegen = 0.4;
  let dashCooldownReduction = 0;
  let elementalBurn = 0;
  let areaPct = weaponClass === 'medium' ? 15 : 0;
  let lifestealPct = 0;
  let spiritDamagePct = weaponClass === 'exorcist' ? 20 : 0;
  let powerScore = 0;

  for (const slot of EQUIPMENT_SLOTS) {
    const item = equipped[slot];
    if (!item) continue;
    powerScore += item.power;
    if (item.baseDamage) damage += item.baseDamage;
    if (item.baseArmor) armor += item.baseArmor;
    if (item.baseMaxHp) maxHp += item.baseMaxHp;

    for (const af of item.affixes) {
      switch (af.type) {
        case 'maxHp':
          maxHp += af.value;
          break;
        case 'damage':
          damage += af.value;
          break;
        case 'attackSpeed':
          attackSpeedPct += af.value;
          break;
        case 'critChance':
          critChancePct += af.value;
          break;
        case 'critDamage':
          critDamagePct += af.value;
          break;
        case 'moveSpeed':
          moveSpeedPct += af.value;
          break;
        case 'armor':
          armor += af.value;
          break;
        case 'pickupRadius':
          pickupRadius += af.value;
          break;
        case 'goldFind':
          goldFindPct += af.value;
          break;
        case 'hpRegen':
          hpRegen += af.value;
          break;
        case 'dashCooldown':
          dashCooldownReduction += af.value;
          break;
        case 'elementalBurn':
          elementalBurn += af.value;
          break;
        case 'area':
          areaPct += af.value;
          break;
        case 'lifesteal':
          lifestealPct += af.value;
          break;
        case 'spiritDamage':
          spiritDamagePct += af.value;
          break;
      }
    }
  }

  // Apply Shrine Base Damage multiplier
  damage = Math.round(damage * (1 + shrine.baseDamage * 0.06));

  const revivals = shrine.armorRevival >= 6 ? 2 : shrine.armorRevival >= 3 ? 1 : 0;

  return {
    weaponClass,
    maxHp: Math.round(maxHp),
    damage: Math.max(8, damage),
    attackSpeed: Math.max(0.5, 1 + attackSpeedPct / 100),
    critChance: Math.min(0.85, critChancePct / 100),
    critDamage: critDamagePct / 100,
    moveSpeed: Math.round(168 * (1 + moveSpeedPct / 100)),
    armor: Math.round(armor),
    pickupRadius: Math.round(pickupRadius),
    goldFind: 1 + goldFindPct / 100,
    luck,
    hpRegen,
    dashCooldown: Math.max(1.2, 3.2 * (1 - Math.min(0.6, dashCooldownReduction / 100))),
    elementalBurn,
    area: 1 + areaPct / 100,
    lifesteal: Math.min(0.35, lifestealPct / 100),
    spiritDamage: 1 + spiritDamagePct / 100,
    revivals,
    powerScore,
  };
}

/**
 * Adds lost equipped items + unextracted run drops to the Altar of Retrieval.
 * Enforces the 24-item cap: oldest UNLOCKED items are permanently destroyed first,
 * while up to 8 locked items are guaranteed to remain protected.
 */
export function sendItemsToAltar(
  currentAltar: AltarEntry[],
  lostItems: Item[]
): AltarEntry[] {
  const now = Date.now();
  const newEntries: AltarEntry[] = lostItems.map((item, idx) => ({
    id: `alt_${now.toString(36)}_${idx}_${item.id.slice(-4)}`,
    item,
    locked: false,
    lostAt: now + idx,
    buybackCost: calculateBuybackCost(item),
  }));

  // Queue keeps oldest -> newest; newest items go to the end
  const combined = [...currentAltar, ...newEntries];

  // Evict oldest unlocked entries until length <= MAX_ALTAR_ITEMS
  while (combined.length > MAX_ALTAR_ITEMS) {
    const oldestUnlockedIdx = combined.findIndex((entry) => !entry.locked);
    if (oldestUnlockedIdx === -1) {
      // All entries are locked (should never exceed 8, safety guard)
      combined.shift();
    } else {
      combined.splice(oldestUnlockedIdx, 1);
    }
  }

  return combined;
}
