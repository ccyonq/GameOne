import { AffixType, EquipmentSlot, Language, Rarity, ShrineUpgradeKey, WeaponClass } from '../types/game';

export const LANG_STORAGE_KEY = 'krasues_torment_lang';

export function detectInitialLanguage(): Language {
  if (typeof window !== 'undefined') {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'th' || saved === 'en') {
      return saved;
    }
    const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
    for (const l of langs) {
      if (l && l.toLowerCase().startsWith('th')) {
        return 'th';
      }
    }
  }
  return 'en';
}

type Dict = Record<string, string>;

const en: Dict = {
  // Brand & Nav
  appTitle: "Krasue's Torment",
  appSubtitle: 'Chibi Spirit Realm Survival',
  tabPlay: 'Realm',
  tabEquipment: 'Gear & Stash',
  tabAltar: 'Altar',
  tabShrine: 'Spirit Shrine',
  spiritGold: 'Spirit Gold',
  installApp: 'Install App',
  installIOS: 'Install iOS',
  offlineBanner: 'Offline Mode · Local cache active',
  soundOn: 'SFX On',
  soundOff: 'Muted',

  // Auth
  signInGoogle: 'Sign in with Google',
  continueGuest: 'Guest Mode',
  signedInAs: 'Cloud Synced',
  guestLocal: 'Guest Save',
  linkGoogle: 'Link Google',
  signOut: 'Sign Out',
  cloudSyncing: 'Syncing...',
  cloudSaved: 'Synced',
  authMergeNote: 'Guest progress merges automatically when you sign in with Google.',

  // Landscape Guard
  rotateTitle: 'Rotate to Landscape',
  rotateDesc: "Krasue's Torment is designed for wide landscape combat. Turn your device sideways to enter the Spirit Realm.",

  // Version Update Gate
  updateTitle: 'New Version Available',
  updateDesc: 'Updating Spirit Realm... Clearing cached spirits and reloading the latest build.',

  // Play / Realm Select
  realmTitle: 'Haunted Temple Grounds',
  realmSub: 'Wat Pa Aranyawat · 15-Minute Survival Trial',
  realmDesc: 'Survive escalating Thai folklore swarms under the blood moon. Elites emerge every 2 minutes, Preta & Mae Nak guard the 5m and 10m marks, and Phaya Yom descends at 15:00.',
  enterMap: 'Enter Map',
  checkingVersion: 'Checking Realm...',
  currentClass: 'Active Class',
  combatPower: 'Power',
  bestTime: 'Best Time',
  totalKills: 'Spirits Banished',
  victories: 'Clears',
  timelineTitle: 'Realm Escalation',
  timeline0: '00:00 · Phi Tai Hong & Kuman Thong',
  timeline5: '05:00 · Mini-Boss: Preta (Hungry Giant)',
  timeline10: '10:00 · Mini-Boss: Mae Nak Wraith',
  timeline15: '15:00 · Final Boss: Phaya Yom',
  noWellNote: 'High-Stakes Rule: No mid-run extraction well. Defeat Phaya Yom to safely extract all loot.',
  controlsHint: 'Desktop: WASD / Arrows + Space to Dash · Mobile: Left Touch Stick + Right Dash Button',

  // Risk Warning Modal
  riskTitle: 'High-Stakes Realm Warning',
  riskBody: 'If you die in the Spirit Realm, all equipped gear and unextracted drops will be lost to the Altar of Retrieval and must be bought back with Spirit Gold.',
  riskNoWell: 'There is NO mid-run extraction. Only defeating the Final Boss secures your gear and loot bag for free.',
  riskEquippedHeader: 'Equipped Gear At Risk',
  riskEmptySlot: 'Empty',
  riskHighValueWarn: 'You are risking Rare or higher relics!',
  riskSwapFirst: 'Swap Gear First',
  riskConfirm: 'Confirm & Enter Realm',

  // Classes
  'class.exorcist.name': 'Exorcist (Mor Phi)',
  'class.exorcist.weapon': 'Meed Mor Dagger',
  'class.exorcist.desc': 'Fast wide crescent melee slashes, +15% Crit Chance, and +20% bonus damage vs spirits.',
  'class.hunter.name': 'Spirit Hunter (Pran Pa)',
  'class.hunter.weapon': 'Thanu Cursed Crossbow',
  'class.hunter.desc': 'High-velocity piercing bolts that inflict cursed poison/bleed stacks and +12% Move Speed.',
  'class.medium.name': 'Medium (Rang Song)',
  'class.medium.weapon': 'Khampee Spirit Incense',
  'class.medium.desc': 'Orbiting spirit lanterns and sacred AoE ritual circles that scale with Area & Ritual power.',

  // Slots
  'slot.weapon': 'Weapon',
  'slot.headgear': 'Headgear',
  'slot.amulet': 'Amulet',
  'slot.armor': 'Body Armor',
  'slot.gloves': 'Gloves',
  'slot.boots': 'Boots',
  'slot.ring1': 'Ring 1',
  'slot.ring2': 'Ring 2',

  // Rarities
  'rarity.common': 'Common',
  'rarity.uncommon': 'Uncommon',
  'rarity.rare': 'Rare',
  'rarity.epic': 'Epic',
  'rarity.legendary': 'Legendary',

  // Affixes
  'affix.maxHp': 'Max HP',
  'affix.damage': 'Attack Power',
  'affix.attackSpeed': 'Attack Speed',
  'affix.critChance': 'Crit Chance',
  'affix.critDamage': 'Crit Damage',
  'affix.moveSpeed': 'Move Speed',
  'affix.armor': 'Armor',
  'affix.pickupRadius': 'Pickup Radius',
  'affix.goldFind': 'Spirit Gold Find',
  'affix.hpRegen': 'HP Regen /s',
  'affix.dashCooldown': 'Dash Cooldown',
  'affix.elementalBurn': 'Incense Burn DPS',
  'affix.area': 'Ritual Area',
  'affix.lifesteal': 'Spirit Lifesteal',
  'affix.spiritDamage': 'Vs Spirit Damage',

  // Equipment & Stash
  equippedHeader: '8 Equipment Slots',
  stashHeader: 'Sanctuary Stash',
  stashEmpty: 'Your stash is empty. Defeat elites and bosses to haul back relics.',
  equipAction: 'Equip',
  unequipAction: 'Unequip',
  sellAction: 'Sell',
  sellCommonAction: 'Sell Commons',
  compareEquipped: 'Currently Equipped',
  selectedItem: 'Selected Relic',
  noWeaponWarning: 'Equip a weapon to enter the Spirit Realm.',
  powerLabel: 'Power',
  statsSummary: 'Hero Stats',
  selectItemHint: 'Select any equipped slot or stash relic to inspect, compare, or sell.',
  ringSlotSelect: 'Equip Ring 1 / Ring 2',
  equipRing1: 'Ring 1',
  equipRing2: 'Ring 2',
  baseDamageLabel: 'Base Damage',
  baseArmorLabel: 'Base Armor',
  baseHpLabel: 'Base HP',

  // Altar of Retrieval
  altarTitle: 'Altar of Retrieval',
  altarDesc: 'Lost gear and unextracted drops from fallen runs appear here. Holds up to 24 items—newest losses permanently destroy the oldest unlocked relics.',
  altarQueueCount: 'Queue',
  altarLockedCount: 'Locked',
  altarLockLimit: 'Maximum 8 locked items reached.',
  altarEmpty: 'The Altar is quiet. None of your relics are bound to the spirits.',
  altarBuyback: 'Buy Back',
  altarLock: 'Lock',
  altarUnlock: 'Unlock',
  altarNotEnoughGold: 'Not enough Spirit Gold',
  altarLockedProtected: 'Protected from overflow',

  // Spirit Shrine
  shrineTitle: 'Spirit Shrine Blessings',
  shrineDesc: 'Offer Spirit Gold to permanently strengthen every future vessel across all weapon classes.',
  shrineUpgrade: 'Offer Gold',
  shrineMaxed: 'Max Rank',
  shrineRank: 'Rank',
  'shrine.maxHp.name': 'Vitality of the Banyan',
  'shrine.maxHp.desc': '+18 Max HP per rank',
  'shrine.baseDamage.name': 'Sacred Ink Empowerment',
  'shrine.baseDamage.desc': '+6% Base Attack Power per rank',
  'shrine.goldFind.name': 'Marigold Offering Fortune',
  'shrine.goldFind.desc': '+12% Spirit Gold gained per rank',
  'shrine.luck.name': 'Amulet of Rare Omens',
  'shrine.luck.desc': '+8% Rare/Epic/Legendary drop luck per rank',
  'shrine.moveSpeed.name': 'Mist-Walker Footwork',
  'shrine.moveSpeed.desc': '+4% Movement Speed per rank',
  'shrine.armorRevival.name': 'Guardian Takrut Ward',
  'shrine.armorRevival.desc': '+3 Armor per rank (+1 Second-Chance Revival at Rank 3 & 6)',

  // In-Run HUD & Modals
  hudLevel: 'Lv',
  hudKills: 'Kills',
  hudGold: 'Gold',
  hudBag: 'Bag',
  hudDash: 'DASH',
  hudPause: 'Pause',
  pauseTitle: 'Ritual Paused',
  pauseResume: 'Resume Battle',
  pauseRetreat: 'Abandon Run (Counts as Death)',
  pauseRetreatHint: 'Abandoning sends equipped gear and bag drops to the Altar of Retrieval.',
  levelUpTitle: 'Spirit Awakening',
  levelUpSub: 'Choose 1 blessing for this run',
  traitSkillTag: 'Active Skill',
  traitClassTag: 'Class Trait',
  traitUniversalTag: 'Universal',
  bossAlertPreta: 'PRETA AWAKENS',
  bossAlertMaeNak: 'MAE NAK APPROACHES',
  bossAlertPhayaYom: 'PHAYA YOM DESCENDS',
  eliteAlert: 'CURSED ELITE APPEARED',
  swarmAlert: 'SPIRIT SWARM CLOSING IN',
  legendaryDropAlert: 'LEGENDARY RELIC DROPPED',
  revivalAlert: 'GUARDIAN TAKRUT SAVED YOU',
  fullscreenBtn: 'Fullscreen',
  exitFullscreenBtn: 'Exit Full',

  // Boss Names
  'boss.preta': 'Preta · Towering Hungry Ghost',
  'boss.maenak': 'Mae Nak · Wraith of Phra Khanong',
  'boss.phayayom': 'Phaya Yom · Lord of the Spirit Realm',

  // Run Summary
  victoryTitle: 'Realm Purified!',
  victoryDesc: 'Phaya Yom has been banished. All equipped gear and loot collected in your bag have been safely extracted to your Stash!',
  defeatTitle: 'Claimed by the Torment',
  defeatDesc: 'Your vessel fell in the Haunted Temple. Equipped relics and unextracted loot were bound to the Altar of Retrieval.',
  summaryDuration: 'Survived',
  summaryKills: 'Spirits Slain',
  summaryGold: 'Spirit Gold Kept',
  summaryLootExtracted: 'Relics Extracted to Stash',
  summaryLootLost: 'Relics Sent to Altar of Retrieval',
  returnToCamp: 'Return to Camp Hub',

  // In-run Trait Cards
  'trait.ex_cleave.title': 'Twin Crescent Slash',
  'trait.ex_cleave.desc': '+28% melee slash arc & +18% base damage',
  'trait.ex_crit.title': 'Consecrated Edge',
  'trait.ex_crit.desc': '+12% Crit Chance & +35% Crit Damage',
  'trait.ex_bane.title': 'Exorcist Chant',
  'trait.ex_bane.desc': '+22% Attack Speed & +25% bonus damage to spirits',
  'trait.hu_multishot.title': 'Split Bamboo Volley',
  'trait.hu_multishot.desc': '+1 extra piercing crossbow bolt per volley',
  'trait.hu_venom.title': 'Cursed Resin Tips',
  'trait.hu_venom.desc': '+16 Incense/Poison Burn DPS & +20% damage',
  'trait.hu_swift.title': 'Hunter Stride',
  'trait.hu_swift.desc': '+15% Move Speed & -18% Dash Cooldown',
  'trait.me_orb.title': 'Additional Spirit Lantern',
  'trait.me_orb.desc': '+1 orbiting jade spirit lantern & +15% Area',
  'trait.me_ritual.title': 'Expanding Yantra Circle',
  'trait.me_ritual.desc': '+25% Ritual Area & +20% Incense Burn DPS',
  'trait.me_pulse.title': 'Medium Trance',
  'trait.me_pulse.desc': '+20% Attack Speed & +18% base damage',
  'trait.uni_haste.title': 'Frenzied Mantra',
  'trait.uni_haste.desc': '+16% Attack Speed across all weapons',
  'trait.uni_vitality.title': 'Iron Lotus Vessel',
  'trait.uni_vitality.desc': '+35 Max HP & instantly heal 35 HP',
  'trait.uni_lifesteal.title': 'Soul Siphon',
  'trait.uni_lifesteal.desc': '+4% Spirit Lifesteal & +2 HP/s Regen',
  'trait.uni_magnet.title': 'Offering Collector',
  'trait.uni_magnet.desc': '+38% Pickup Radius & +15% Spirit Gold Find',
  'trait.uni_area.title': 'Sacred Resonance',
  'trait.uni_area.desc': '+22% Area & +14% Attack Power',
  'trait.uni_crit.title': 'Blood Moon Precision',
  'trait.uni_crit.desc': '+10% Crit Chance & +25% Crit Damage',

  // Active Skills (Auto-Cast)
  'trait.skill_lightning.title': 'Sacred Thunderclap',
  'trait.skill_lightning.desc': 'Calls down crackling golden lightning bolts on nearby ghosts with AoE shock.',
  'trait.skill_holywater.title': 'Consecrated Holy Water',
  'trait.skill_holywater.desc': 'Splashes blessed pools that slow ghosts by 40% and burn them continuously.',
  'trait.skill_wisps.title': 'Seeking Spirit Wisps',
  'trait.skill_wisps.desc': 'Unleashes homing jade wisps that chase down enemies and detonate on impact.',
  'trait.skill_chakram.title': 'Blood Moon Chakram',
  'trait.skill_chakram.desc': 'Throws spinning boomerang yantra discs that slice out and return through crowds.',
  'trait.skill_naga.title': 'Naga Fire Nova',
  'trait.skill_naga.desc': 'Unleashes a ring of blazing Naga fireballs that pierce and ignite ghosts.',
  'trait.skill_saisin.title': 'Sai Sin Shockwave',
  'trait.skill_saisin.desc': 'Pulses an expanding sacred thread ring that knocks back swarms and purifies spirits.',

  // Item Prefixes
  'prefix.cursed': 'Cursed',
  'prefix.blessed': 'Blessed',
  'prefix.crimson': 'Crimson',
  'prefix.jade': 'Spectral Jade',
  'prefix.ancient': 'Ancient',
  'prefix.sacred': 'Sacred',

  // Item Base Names & Lore
  'item.meed_mor.name': 'Meed Mor Dagger',
  'item.meed_mor.lore': 'Ritual spirit knife forged from temple nails and inscribed with exorcism mantras.',
  'item.krabi_spirit.name': 'Yantra Ritual Blade',
  'item.krabi_spirit.lore': 'Curved sacred steel that hums whenever wandering spirits draw near.',
  'item.thanu.name': 'Thanu Crossbow',
  'item.thanu.lore': 'Forest hunter bow strung with sacred rattan to pierce phantasms.',
  'item.bow_night.name': 'Night-Stalker Arbalest',
  'item.bow_night.lore': 'Carved from lightning-struck tamarind wood dipped in spirit resin.',
  'item.khampee.name': 'Khampee Spirit Incense',
  'item.khampee.lore': 'Ancient palm-leaf grimoire bound with glowing jade spirit lanterns.',
  'item.censer_jade.name': 'Lotus Spirit Censer',
  'item.censer_jade.lore': 'Swinging bronze burner that weaves protective smoke circles.',

  'item.chada.name': 'Gilded Chada Crown',
  'item.chada.lore': 'Ceremonial headdress whispered to shield a medium from possession.',
  'item.sakyant_bandana.name': 'Sak Yant Bandana',
  'item.sakyant_bandana.lore': 'Red cloth stamped with protective five-line sacred geometry.',
  'item.bamboo_hat.name': 'Hunter Bamboo Hat',
  'item.bamboo_hat.lore': 'Wide woven ngob lined with talismanic silver threads.',

  'item.takrut.name': 'Bronze Takrut Scroll',
  'item.takrut.lore': 'Rolled metal yantra amulet worn against dark curses.',
  'item.phra_khruang.name': 'Phra Khruang Relic',
  'item.phra_khruang.lore': 'Venerated clay votive tablet unearthed from ruined stupas.',
  'item.bone_pendant.name': 'Spirit Bone Pendant',
  'item.bone_pendant.lore': 'Chilling ward that bends hostile ghosts into hesitant shadows.',

  'item.saffron_robe.name': 'Blessed Saffron Robe',
  'item.saffron_robe.lore': 'Faded monastic mantle radiating calm warmth in midnight fog.',
  'item.cursed_shroud.name': 'Cursed Temple Shroud',
  'item.cursed_shroud.lore': 'Burial cloth woven with dark silk that empowers forbidden rituals.',
  'item.yantra_vest.name': 'Inscribed Yantra Vest',
  'item.yantra_vest.lore': 'Heavy cotton vest inked top-to-bottom in ancient Khmer script.',

  'item.sacred_wraps.name': 'Sacred Thread Wraps',
  'item.sacred_wraps.lore': 'Blessed Sai Sin cotton cords wound tightly around the knuckles.',
  'item.iron_gauntlets.name': 'Lek Lai Gauntlets',
  'item.iron_gauntlets.lore': 'Forged from mystical cave metal impervious to spectral claws.',

  'item.spirit_walkers.name': 'Spirit Walkers',
  'item.spirit_walkers.lore': 'Soft-soled boots leaving faint jade embers over wet flagstones.',
  'item.mud_sandals.name': 'Swamp-Stalker Sandals',
  'item.mud_sandals.lore': 'Reliable woven sandals built for sprinting past banana groves.',

  'item.leklai_ring.name': 'Lek Lai Signet',
  'item.leklai_ring.lore': 'Glossy obsidian-like ring humming with protective spiritual heat.',
  'item.yantra_band.name': 'Brass Yantra Band',
  'item.yantra_band.lore': 'Engraved temple ring worn by seasoned ghost hunters.',
  'item.jade_ring.name': 'Ghostly Jade Ring',
  'item.jade_ring.lore': 'Cool luminous ring that sharpens spirit sight under blood moons.',
};

const th: Dict = {
  // Brand & Nav
  appTitle: 'ห้วงอเวจีจิบิ',
  appSubtitle: "Krasue's Torment · เอาชีวิตรอดแดนวิญญาณ",
  tabPlay: 'เข้าสู่แดนผี',
  tabEquipment: 'อุปกรณ์และคลัง',
  tabAltar: 'แท่นไถ่วิญญาณ',
  tabShrine: 'ศาลเจ้าอาคม',
  spiritGold: 'ทองวิญญาณ',
  installApp: 'ติดตั้งแอป',
  installIOS: 'ติดตั้ง iOS',
  offlineBanner: 'โหมดออฟไลน์ · ใช้ข้อมูลแคชในเครื่อง',
  soundOn: 'เปิดเสียง',
  soundOff: 'ปิดเสียง',

  // Auth
  signInGoogle: 'เข้าสู่ระบบ Google',
  continueGuest: 'เล่นแบบผู้เยี่ยมชม',
  signedInAs: 'ซิงค์คลาวด์แล้ว',
  guestLocal: 'เซฟผู้เยี่ยมชม',
  linkGoogle: 'ผูกบัญชี Google',
  signOut: 'ออกจากระบบ',
  cloudSyncing: 'กำลังซิงค์...',
  cloudSaved: 'บันทึกแล้ว',
  authMergeNote: 'ความคืบหน้าผู้เยี่ยมชมจะรวมเข้าบัญชี Google อัตโนมัติเมื่อเข้าสู่ระบบ',

  // Landscape Guard
  rotateTitle: 'กรุณาหมุนหน้าจอแนวนอน',
  rotateDesc: 'ห้วงอเวจีจิบิออกแบบมาสำหรับหน้าจอแนวนอน (Landscape) กรุณาหมุนอุปกรณ์ของคุณเพื่อเข้าสู่แดนวิญญาณ',

  // Version Update Gate
  updateTitle: 'พบเวอร์ชันใหม่',
  updateDesc: 'กำลังอัปเดตแดนวิญญาณ... ล้างแคชเก่าและโหลดเกมเวอร์ชันล่าสุด',

  // Play / Realm Select
  realmTitle: 'ลานวัดร้างอาถรรพ์',
  realmSub: 'วัดป่าอารัญวัตร · เอาชีวิตรอด 15 นาที',
  realmDesc: 'ฝ่าดงผีไทยใต้จันทราสีเลือด มอนสเตอร์ระดับอีลีทจะปรากฏทุก 2 นาที เปรตและแม่นาคเฝ้านาทีที่ 5 และ 10 และพญายมจะจุติในนาทีที่ 15:00',
  enterMap: 'เข้าสู่แผนที่',
  checkingVersion: 'ตรวจสอบเวอร์ชัน...',
  currentClass: 'สายอาชีพปัจจุบัน',
  combatPower: 'พลังรบ',
  bestTime: 'เวลาสูงสุด',
  totalKills: 'ปราบวิญญาณ',
  victories: 'ผ่านด่าน',
  timelineTitle: 'ลำดับเหตุการณ์ในด่าน',
  timeline0: '00:00 · ผีตายโหง & กุมารทอง',
  timeline5: '05:00 · มินิบอส: เปรตยักษ์หิวโหย',
  timeline10: '10:00 · มินิบอส: แม่นาคพระโขนง',
  timeline15: '15:00 · บอสใหญ่: พญายมผู้พิพากษา',
  noWellNote: 'กฎเดิมพันสูง: ไม่มีบ่อส่งของกลางด่าน ต้องปราบบอสใหญ่เพื่อนำของทั้งหมดกลับคลังฟรี',
  controlsHint: 'คอมพิวเตอร์: WASD / ลูกศร + Space พุ่งหลบ · มือถือ: จอยสติ๊กฝั่งซ้าย + ปุ่มพุ่งหลบฝั่งขวา',

  // Risk Warning Modal
  riskTitle: 'คำเตือนความเสี่ยงแดนวิญญาณ',
  riskBody: 'หากคุณเสียชีวิตในแดนวิญญาณ อุปกรณ์ที่สวมใส่ทั้งหมดและของที่ดรอปในรอบนี้จะตกไปยังแท่นไถ่วิญญาณ และต้องใช้ทองวิญญาณซื้อคืน',
  riskNoWell: 'ไม่มีระบบส่งของกลับกลางทาง มีเพียงการปราบบอสใหญ่เท่านั้นจึงจะรักษาอุปกรณ์และไอเทมทั้งหมดได้',
  riskEquippedHeader: 'อุปกรณ์ที่เดิมพันในรอบนี้',
  riskEmptySlot: 'ว่าง',
  riskHighValueWarn: 'คุณกำลังเดิมพันไอเทมระดับหายากขึ้นไป!',
  riskSwapFirst: 'กลับไปเปลี่ยนของ',
  riskConfirm: 'ยืนยันเข้าสู่แดนวิญญาณ',

  // Classes
  'class.exorcist.name': 'หมอผี (Exorcist)',
  'class.exorcist.weapon': 'มีดหมออาคม',
  'class.exorcist.desc': 'ฟันคลื่นจันทร์เสี้ยวระยะประชิดรวดเร็ว คริติคอล +15% และสร้างความเสียหายต่อผีเพิ่มขึ้น +20%',
  'class.hunter.name': 'พรานป่า (Spirit Hunter)',
  'class.hunter.weapon': 'หน้าไม้อาถรรพ์',
  'class.hunter.desc': 'ยิงลูกดอกทะลุทะลวงความเร็วสูง ติดสถานะพิษ/เลือดไหล และเพิ่มความเร็วเคลื่อนที่ +12%',
  'class.medium.name': 'ร่างทรง (Medium)',
  'class.medium.weapon': 'คัมภีร์ธูปวิญญาณ',
  'class.medium.desc': 'โคมวิญญาณโคจรรอบตัวและวงอาคมเผาผลาญเป็นวงกว้าง ขยายพลังตามค่าพื้นที่และอาคม',

  // Slots
  'slot.weapon': 'อาวุธ (กำหนดอาชีพ)',
  'slot.headgear': 'ศีรษะ',
  'slot.amulet': 'เครื่องราง',
  'slot.armor': 'ชุดเกราะ',
  'slot.gloves': 'ถุงมือ',
  'slot.boots': 'รองเท้า',
  'slot.ring1': 'แหวน 1',
  'slot.ring2': 'แหวน 2',

  // Rarities
  'rarity.common': 'ธรรมดา',
  'rarity.uncommon': 'ชั้นดี',
  'rarity.rare': 'หายาก',
  'rarity.epic': 'มหากาพย์',
  'rarity.legendary': 'ตำนาน',

  // Affixes
  'affix.maxHp': 'พลังชีวิตสูงสุด',
  'affix.damage': 'พลังโจมตี',
  'affix.attackSpeed': 'ความเร็วโจมตี',
  'affix.critChance': 'โอกาสคริติคอล',
  'affix.critDamage': 'ความแรงคริติคอล',
  'affix.moveSpeed': 'ความเร็วเคลื่อนที่',
  'affix.armor': 'เกราะป้องกัน',
  'affix.pickupRadius': 'ระยะดูดลูกแก้ว',
  'affix.goldFind': 'โบนัสทองวิญญาณ',
  'affix.hpRegen': 'ฟื้นฟูเลือด /วิ',
  'affix.dashCooldown': 'คูลดาวน์พุ่งหลบ',
  'affix.elementalBurn': 'เผาไหม้อาคม /วิ',
  'affix.area': 'ขอบเขตอาคม',
  'affix.lifesteal': 'ดูดเลือดวิญญาณ',
  'affix.spiritDamage': 'โบนัสปราบวิญญาณ',

  // Equipment & Stash
  equippedHeader: 'ช่องสวมใส่ทั้ง 8 ช่อง',
  stashHeader: 'คลังไอเทม',
  stashEmpty: 'คลังยังว่างเปล่า ปราบอีลีทและบอสเพื่อสะสมเครื่องรางและอาวุธ',
  equipAction: 'สวมใส่',
  unequipAction: 'ถอดออก',
  sellAction: 'ขาย',
  sellCommonAction: 'ขายของธรรมดาทั้งหมด',
  compareEquipped: 'ที่สวมใส่อยู่',
  selectedItem: 'ไอเทมที่เลือก',
  noWeaponWarning: 'กรุณาสวมใส่อาวุธก่อนเข้าสู่แดนวิญญาณ',
  powerLabel: 'พลัง',
  statsSummary: 'ค่าสถานะรวม',
  selectItemHint: 'เลือกช่องอุปกรณ์หรือไอเทมในคลังเพื่อดูรายละเอียด เปรียบเทียบ หรือขาย',
  ringSlotSelect: 'เลือกช่องแหวน',
  equipRing1: 'ใส่แหวน 1',
  equipRing2: 'ใส่แหวน 2',
  baseDamageLabel: 'พลังโจมตีพื้นฐาน',
  baseArmorLabel: 'เกราะพื้นฐาน',
  baseHpLabel: 'เลือดพื้นฐาน',

  // Altar of Retrieval
  altarTitle: 'แท่นไถ่วิญญาณ',
  altarDesc: 'ไอเทมที่สูญเสียจากความตายจะถูกเก็บไว้ที่นี่สูงสุด 24 ชิ้น หากเกินจำนวน ไอเทมเก่าสุดที่ไม่ได้ล็อกจะถูกทำลายถาวร',
  altarQueueCount: 'คิวไอเทม',
  altarLockedCount: 'ล็อกไว้',
  altarLockLimit: 'ล็อกไอเทมครบสูงสุด 8 ชิ้นแล้ว',
  altarEmpty: 'แท่นไถ่ยังว่างเปล่า ไม่มีอุปกรณ์ใดถูกวิญญาณยึดไว้',
  altarBuyback: 'ไถ่คืน',
  altarLock: 'ล็อก',
  altarUnlock: 'ปลดล็อก',
  altarNotEnoughGold: 'ทองวิญญาณไม่พอ',
  altarLockedProtected: 'ป้องกันการถูกลบ',

  // Spirit Shrine
  shrineTitle: 'ศาลเจ้าอาคม (อัปเกรดถาวร)',
  shrineDesc: 'ถวายทองวิญญาณเพื่อรับพรถาวร ส่งผลต่อทุกสายอาชีพในการลงด่านทุกครั้ง',
  shrineUpgrade: 'ถวายทอง',
  shrineMaxed: 'ระดับสูงสุด',
  shrineRank: 'ระดับ',
  'shrine.maxHp.name': 'พลังแห่งต้นไทร',
  'shrine.maxHp.desc': '+18 พลังชีวิตสูงสุด ต่อระดับ',
  'shrine.baseDamage.name': 'สักยันต์เสริมฤทธิ์',
  'shrine.baseDamage.desc': '+6% พลังโจมตีพื้นฐาน ต่อระดับ',
  'shrine.goldFind.name': 'พวงมาลัยเรียกทรัพย์',
  'shrine.goldFind.desc': '+12% ทองวิญญาณที่ได้รับ ต่อระดับ',
  'shrine.luck.name': 'เครื่องรางมหาโชค',
  'shrine.luck.desc': '+8% โอกาสได้ของหายาก/มหากาพย์/ตำนาน ต่อระดับ',
  'shrine.moveSpeed.name': 'ย่างก้าวพรายกระซิบ',
  'shrine.moveSpeed.desc': '+4% ความเร็วเคลื่อนที่ ต่อระดับ',
  'shrine.armorRevival.name': 'ตะกรุดคุ้มภัย',
  'shrine.armorRevival.desc': '+3 เกราะ ต่อระดับ (+1 ชีวิตสำรองที่ระดับ 3 และ 6)',

  // In-Run HUD & Modals
  hudLevel: 'เวล',
  hudKills: 'ปราบ',
  hudGold: 'ทอง',
  hudBag: 'กระเป๋า',
  hudDash: 'พุ่งหลบ',
  hudPause: 'พัก',
  pauseTitle: 'หยุดพิธีกรรมชั่วคราว',
  pauseResume: 'สู้ต่อ',
  pauseRetreat: 'ยอมแพ้ (นับว่าเสียชีวิต)',
  pauseRetreatHint: 'การยอมแพ้จะส่งอุปกรณ์ที่ใส่และของในกระเป๋าไปแท่นไถ่วิญญาณ',
  levelUpTitle: 'ปลุกพลังอาคม',
  levelUpSub: 'เลือกพร 1 อย่างสำหรับรอบนี้',
  traitSkillTag: 'สกิลโจมตีอัตโนมัติ',
  traitClassTag: 'สกิลประจำอาชีพ',
  traitUniversalTag: 'สกิลทั่วไป',
  bossAlertPreta: 'เปรตยักษ์ปรากฏกาย',
  bossAlertMaeNak: 'แม่นาคมาเยือน',
  bossAlertPhayaYom: 'พญายมจุติแล้ว',
  eliteAlert: 'วิญญาณอาฆาตระดับอีลีทปรากฏตัว',
  swarmAlert: 'ฝูงผีกำลังล้อมเข้ามา!',
  legendaryDropAlert: 'ดรอปไอเทมระดับตำนาน!',
  revivalAlert: 'ตะกรุดคุ้มภัยช่วยชีวิตคุณไว้!',
  fullscreenBtn: 'เต็มจอ',
  exitFullscreenBtn: 'ออกจากเต็มจอ',

  // Boss Names
  'boss.preta': 'เปรต · อสูรหิวโหยร่างสูงเสียดฟ้า',
  'boss.maenak': 'แม่นาค · วิญญาณอาฆาตพระโขนง',
  'boss.phayayom': 'พญายม · เจ้าแห่งห้วงอเวจี',

  // Run Summary
  victoryTitle: 'ชำระล้างแดนผีสำเร็จ!',
  victoryDesc: 'พญายมถูกขับไล่แล้ว อุปกรณ์ที่สวมใส่และไอเทมทั้งหมดในกระเป๋าถูกส่งเข้าคลังอย่างปลอดภัย!',
  defeatTitle: 'พ่ายแพ้ต่อห้วงอเวจี',
  defeatDesc: 'ร่างของคุณล้มลงในลานวัดร้าง อุปกรณ์ที่สวมใส่และของที่เก็บได้ถูกส่งไปยังแท่นไถ่วิญญาณ',
  summaryDuration: 'เวลาที่รอด',
  summaryKills: 'วิญญาณที่ปราบ',
  summaryGold: 'ทองวิญญาณที่ได้รับ',
  summaryLootExtracted: 'ไอเทมที่นำกลับคลังสำเร็จ',
  summaryLootLost: 'ไอเทมที่ส่งไปแท่นไถ่วิญญาณ',
  returnToCamp: 'กลับสู่ค่ายพัก',

  // In-run Trait Cards
  'trait.ex_cleave.title': 'คมมีดจันทร์เสี้ยวคู่',
  'trait.ex_cleave.desc': '+28% ขอบเขตฟันมีดหมอ และ +18% พลังโจมตี',
  'trait.ex_crit.title': 'คมมีดลงอักขระ',
  'trait.ex_crit.desc': '+12% โอกาสคริติคอล และ +35% ความแรงคริติคอล',
  'trait.ex_bane.title': 'คาถาไล่ผีเร่งรัด',
  'trait.ex_bane.desc': '+22% ความเร็วโจมตี และ +25% ความเสียหายต่อวิญญาณ',
  'trait.hu_multishot.title': 'ลูกดอกไผ่แยกเงา',
  'trait.hu_multishot.desc': 'ยิงลูกดอกทะลุเพิ่ม +1 ดอกต่อชุด',
  'trait.hu_venom.title': 'ยางไม้อาถรรพ์',
  'trait.hu_venom.desc': '+16 พิษ/เผาไหม้ต่อวิ และ +20% พลังโจมตี',
  'trait.hu_swift.title': 'ฝีเท้าพรานไพร',
  'trait.hu_swift.desc': '+15% ความเร็วเคลื่อนที่ และลดคูลดาวน์พุ่งหลบ 18%',
  'trait.me_orb.title': 'โคมวิญญาณเสริมดวง',
  'trait.me_orb.desc': 'เพิ่มโคมหยกโคจร +1 ดวง และ +15% ขอบเขตอาคม',
  'trait.me_ritual.title': 'วงยันต์ขยายอาณาเขต',
  'trait.me_ritual.desc': '+25% ขอบเขตอาคม และ +20% เผาไหม้อาคม',
  'trait.me_pulse.title': 'เข้าทรงเต็มขั้น',
  'trait.me_pulse.desc': '+20% ความเร็วโจมตี และ +18% พลังโจมตี',
  'trait.uni_haste.title': 'สวดมนต์เร่งจังหวะ',
  'trait.uni_haste.desc': '+16% ความเร็วโจมตีทุกสายอาชีพ',
  'trait.uni_vitality.title': 'กายาบัวเหล็ก',
  'trait.uni_vitality.desc': '+35 พลังชีวิตสูงสุด และฟื้นเลือดทันที 35 หน่วย',
  'trait.uni_lifesteal.title': 'สูบพลังวิญญาณ',
  'trait.uni_lifesteal.desc': '+4% ดูดเลือดวิญญาณ และฟื้นฟู +2 เลือด/วิ',
  'trait.uni_magnet.title': 'แรงดึงดูดเครื่องเซ่น',
  'trait.uni_magnet.desc': '+38% ระยะดูดลูกแก้ว และ +15% ทองวิญญาณ',
  'trait.uni_area.title': 'เสียงระฆังกังวาน',
  'trait.uni_area.desc': '+22% ขอบเขตอาคม และ +14% พลังโจมตี',
  'trait.uni_crit.title': 'แม่นยำใต้จันทร์แดง',
  'trait.uni_crit.desc': '+10% โอกาสคริติคอล และ +25% ความแรงคริติคอล',

  // Active Skills (Auto-Cast)
  'trait.skill_lightning.title': 'อสนีบาตอาคม',
  'trait.skill_lightning.desc': 'เรียกสายฟ้าศักดิ์สิทธิ์ฟาดลงใส่ฝูงผีเป็นระยะ พร้อมแรงระเบิดรอบจุดตก',
  'trait.skill_holywater.title': 'น้ำมนต์ชำระบาป',
  'trait.skill_holywater.desc': 'สาดน้ำมนต์สร้างบ่ออาคม ลดความเร็วผี 40% และแผดเผาต่อเนื่อง',
  'trait.skill_wisps.title': 'พรายกระซิบไล่ล่า',
  'trait.skill_wisps.desc': 'ปล่อยดวงวิญญาณหยกติดตามเป้าหมาย พุ่งชนและระเบิดใส่ศัตรู',
  'trait.skill_chakram.title': 'กงจักรอาคม',
  'trait.skill_chakram.desc': 'ขว้างกงจักรยันต์หมุนวนทะลุฝูงผีแล้ววนกลับมาสร้างความเสียหายซ้ำ',
  'trait.skill_naga.title': 'เพลิงพญานาค',
  'trait.skill_naga.desc': 'ปลดปล่อยลูกไฟพญานาครอบทิศทาง ทะลุศัตรูและเผาไหม้รุนแรง',
  'trait.skill_saisin.title': 'วงสายสิญจน์ระเบิด',
  'trait.skill_saisin.desc': 'แผ่คลื่นสายสิญจน์สีทองรอบตัว ผลักฝูงผีกระเด็นพร้อมชำระล้างวิญญาณ',

  // Item Prefixes
  'prefix.cursed': 'ต้องสาป',
  'prefix.blessed': 'ลงอาคม',
  'prefix.crimson': 'จันทราเลือด',
  'prefix.jade': 'หยกพราย',
  'prefix.ancient': 'โบราณ',
  'prefix.sacred': 'ศักดิ์สิทธิ์',

  // Item Base Names & Lore
  'item.meed_mor.name': 'มีดหมออาคม',
  'item.meed_mor.lore': 'มีดพิธีกรรมตีจากตะปูสังฆวานร จารอักขระขับไล่วิญญาณร้าย',
  'item.krabi_spirit.name': 'ดาบสั้นลงยันต์',
  'item.krabi_spirit.lore': 'เหล็กกล้าศักดิ์สิทธิ์ที่จะสั่นสะเทือนเมื่อผีร้ายเข้าใกล้',
  'item.thanu.name': 'หน้าไม้อาถรรพ์',
  'item.thanu.lore': 'หน้าไม้พรานป่าขึงด้วยหวายอาคม ยิงทะลุร่างวิญญาณ',
  'item.bow_night.name': 'หน้าไม้ล่าพราย',
  'item.bow_night.lore': 'แกะจากไม้มะขามฟ้าผ่า ชุบยางไม้อาถรรพ์',
  'item.khampee.name': 'คัมภีร์ธูปวิญญาณ',
  'item.khampee.lore': 'ใบลานโบราณผูกโคมหยกเรืองแสงสำหรับเรียกอาคมคุ้มกาย',
  'item.censer_jade.name': 'กระถางธูปบัวหยก',
  'item.censer_jade.lore': 'กระถางสำริดที่ปล่อยควันธูปสร้างวงอาคมแผดเผาผี',

  'item.chada.name': 'ชฎาโบราณ',
  'item.chada.lore': 'เครื่องศีรษะพิธีกรรมที่ช่วยปกป้องร่างทรงจากการถูกสิง',
  'item.sakyant_bandana.name': 'ผ้าประเจียดสักยันต์',
  'item.sakyant_bandana.lore': 'ผ้าแดงประทับยันต์ห้าแถวคุ้มครองผู้สวมใส่',
  'item.bamboo_hat.name': 'งอบพรานป่า',
  'item.bamboo_hat.lore': 'งอบสานปีกกว้างร้อยด้วยด้ายเงินกันอาถรรพ์',

  'item.takrut.name': 'ตะกรุดโทนสำริด',
  'item.takrut.lore': 'แผ่นโลหะจารยันต์ม้วนแน่น ปัดเป่าคุณไสยและมนต์ดำ',
  'item.phra_khruang.name': 'พระเครื่องกรุเก่า',
  'item.phra_khruang.lore': 'พระพิมพ์ดินเผาโบราณที่ขุดพบใต้เจดีย์ร้าง',
  'item.bone_pendant.name': 'จี้กระดูกอาถรรพ์',
  'item.bone_pendant.lore': 'เครื่องรางเย็นเยียบที่ทำให้วิญญาณเร่ร่อนหวาดหวั่น',

  'item.saffron_robe.name': 'จีวรลงอักขระ',
  'item.saffron_robe.lore': 'ผ้าสีกรักเก่าที่แผ่ไออุ่นสงบนิ่งท่ามกลางหมอกรัตติกาล',
  'item.cursed_shroud.name': 'ผ้าห่อศพต้องสาป',
  'item.cursed_shroud.lore': 'ผ้าทอมืดมนที่เร่งพลังอาคมต้องห้ามให้รุนแรงขึ้น',
  'item.yantra_vest.name': 'เสื้อยันต์ทอมือ',
  'item.yantra_vest.lore': 'เสื้อผ้าฝ้ายหนาที่เขียนอักขระโบราณทั่วทั้งผืน',

  'item.sacred_wraps.name': 'สายสิญจน์พันมือ',
  'item.sacred_wraps.lore': 'ด้ายสายสิญจน์ปลุกเสกพันรอบหมัด เพิ่มพลังฟาดฟัน',
  'item.iron_gauntlets.name': 'สนับมือเหล็กไหล',
  'item.iron_gauntlets.lore': 'หลอมจากแร่ถ้ำลึกลับ ป้องกันกรงเล็บวิญญาณได้ชะงัด',

  'item.spirit_walkers.name': 'รองเท้าเหยียบเงา',
  'item.spirit_walkers.lore': 'รองเท้าพื้นนุ่มที่ทิ้งประกายหยกจางๆ บนลานหินเปียก',
  'item.mud_sandals.name': 'รองเท้าแตะพรานโคลน',
  'item.mud_sandals.lore': 'รองเท้าสานทนทานสำหรับวิ่งหลบหนีในดงกล้วยอาถรรพ์',

  'item.leklai_ring.name': 'แหวนเหล็กไหล',
  'item.leklai_ring.lore': 'แหวนสีนิลเงางามที่แผ่ความอบอุ่นคุ้มภัยตลอดเวลา',
  'item.yantra_band.name': 'แหวนทองเหลืองลงยันต์',
  'item.yantra_band.lore': 'แหวนวัดโบราณที่พรานล่าผีนิยมสวมใส่',
  'item.jade_ring.name': 'แหวนหยกพราย',
  'item.jade_ring.lore': 'แหวนหยกเย็นเฉียบที่ช่วยให้มองเห็นจุดอ่อนของผีใต้จันทร์เลือด',
};

const dictionaries: Record<Language, Dict> = { en, th };

export function t(lang: Language, key: string): string {
  return dictionaries[lang]?.[key] ?? en[key] ?? key;
}

export function formatItemName(
  lang: Language,
  nameKey: string,
  prefixKey?: string
): string {
  const base = t(lang, nameKey);
  if (!prefixKey) return base;
  const pref = t(lang, prefixKey);
  return lang === 'th' ? `${base}${pref}` : `${pref} ${base}`;
}

export function formatAffix(lang: Language, type: AffixType, value: number): string {
  const label = t(lang, `affix.${type}`);
  const isPercent = [
    'attackSpeed',
    'critChance',
    'critDamage',
    'moveSpeed',
    'goldFind',
    'dashCooldown',
    'area',
    'lifesteal',
    'spiritDamage',
  ].includes(type);
  if (type === 'dashCooldown') {
    return `-${value}% ${label}`;
  }
  return `+${value}${isPercent ? '%' : ''} ${label}`;
}

export function getRarityLabel(lang: Language, rarity: Rarity): string {
  return t(lang, `rarity.${rarity}`);
}

export function getSlotLabel(lang: Language, slot: EquipmentSlot): string {
  return t(lang, `slot.${slot}`);
}

export function getClassLabel(lang: Language, wc: WeaponClass): string {
  return t(lang, `class.${wc}.name`);
}

export function getShrineLabel(lang: Language, key: ShrineUpgradeKey): { name: string; desc: string } {
  return {
    name: t(lang, `shrine.${key}.name`),
    desc: t(lang, `shrine.${key}.desc`),
  };
}
