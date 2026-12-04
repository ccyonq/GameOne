export type Language = 'en' | 'th';

export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export type EquipmentSlot =
  | 'weapon'
  | 'headgear'
  | 'amulet'
  | 'armor'
  | 'gloves'
  | 'boots'
  | 'ring1'
  | 'ring2';

export const EQUIPMENT_SLOTS: EquipmentSlot[] = [
  'weapon',
  'headgear',
  'amulet',
  'armor',
  'gloves',
  'boots',
  'ring1',
  'ring2',
];

export type WeaponClass = 'exorcist' | 'hunter' | 'medium';

export type AffixType =
  | 'maxHp'
  | 'damage'
  | 'attackSpeed'
  | 'critChance'
  | 'critDamage'
  | 'moveSpeed'
  | 'armor'
  | 'pickupRadius'
  | 'goldFind'
  | 'hpRegen'
  | 'dashCooldown'
  | 'elementalBurn'
  | 'area'
  | 'lifesteal'
  | 'spiritDamage';

export interface ItemAffix {
  type: AffixType;
  value: number;
}

export interface Item {
  id: string;
  nameKey: string;
  prefixKey?: string;
  loreKey: string;
  slot: EquipmentSlot;
  rarity: Rarity;
  weaponClass?: WeaponClass;
  power: number;
  baseDamage?: number;
  baseArmor?: number;
  baseMaxHp?: number;
  affixes: ItemAffix[];
  sellValue: number;
  visualSeed: number;
}

export type EquippedGear = Record<EquipmentSlot, Item | null>;

export interface AltarEntry {
  id: string;
  item: Item;
  locked: boolean;
  lostAt: number;
  buybackCost: number;
}

export interface ShrineUpgrades {
  maxHp: number;
  baseDamage: number;
  goldFind: number;
  luck: number;
  moveSpeed: number;
  armorRevival: number;
}

export type ShrineUpgradeKey = keyof ShrineUpgrades;

export interface PlayerStats {
  totalRuns: number;
  victories: number;
  totalKills: number;
  totalGoldEarned: number;
  bestSurvivalSec: number;
  bossesSlain: number;
}

export interface PlayerSave {
  uid: string;
  spiritGold: number;
  equipped: EquippedGear;
  stash: Item[];
  altar: AltarEntry[];
  shrine: ShrineUpgrades;
  language: Language;
  stats: PlayerStats;
  schemaVersion: number;
}

export interface ComputedHeroStats {
  weaponClass: WeaponClass;
  maxHp: number;
  damage: number;
  attackSpeed: number; // multiplier, 1.0 base
  critChance: number; // 0..0.9
  critDamage: number; // multiplier, 1.5 base
  moveSpeed: number; // pixels/sec
  armor: number; // flat damage reduction
  pickupRadius: number;
  goldFind: number; // multiplier, 1.0 base
  luck: number; // additive luck bonus
  hpRegen: number; // hp per sec
  dashCooldown: number; // seconds
  elementalBurn: number; // burn dps
  area: number; // multiplier, 1.0 base
  lifesteal: number; // 0..0.35
  spiritDamage: number; // bonus multiplier vs spirits
  revivals: number;
  powerScore: number;
}

export interface TraitCard {
  id: string;
  titleKey: string;
  descKey: string;
  category: 'skill' | 'class' | 'universal';
  weaponClass?: WeaponClass;
  statTag: string;
  maxRank: number;
  currentRank: number;
}

export interface ActiveSkillSummary {
  id: string;
  rank: number;
}

export interface RunHudState {
  hp: number;
  maxHp: number;
  xp: number;
  xpToNext: number;
  level: number;
  elapsedSec: number;
  targetSec: number;
  kills: number;
  goldEarned: number;
  lootCount: number;
  recentLoot: { item: Item; timestamp: number } | null;
  dashCooldownRatio: number; // 0 ready, 1 cooling
  weaponClass: WeaponClass;
  bossActive: {
    nameKey: string;
    hp: number;
    maxHp: number;
    isFinal: boolean;
  } | null;
  bannerAlert: {
    textKey: string;
    subKey?: string;
    tone: 'warning' | 'boss' | 'legendary';
    until: number;
  } | null;
  revivalsLeft: number;
  activeSkills: ActiveSkillSummary[];
}

export interface RunResult {
  victory: boolean;
  durationSec: number;
  kills: number;
  goldEarned: number;
  levelReached: number;
  bossesSlain: number;
  collectedLoot: Item[];
  equippedAtStart: EquippedGear;
}

export type HubTab = 'play' | 'equipment' | 'altar' | 'shrine';

export type ScreenMode = 'hub' | 'playing';
