import { generateItem } from '../data/loot';
import { soundEngine } from '../services/audio';
import {
  ComputedHeroStats,
  EquippedGear,
  Item,
  RunHudState,
  RunResult,
  TraitCard,
  WeaponClass,
} from '../types/game';
import {
  drawArenaGround,
  drawCombatEffects,
  drawEnemyChibi,
  drawPickup,
  drawPlayerChibi,
  EnemyKind,
  RenderEnemy,
  RenderFloatingText,
  RenderParticle,
  RenderPickup,
  RenderProjectile,
  RenderRitualCircle,
  RenderSlash,
  WorldProp,
} from './ChibiRenderer';

interface Enemy extends RenderEnemy {
  speed: number;
  damage: number;
  xpValue: number;
  goldValue: number;
  attackCooldown: number;
  bossAttackTimer: number;
  orbitHitCooldown: number;
}

interface Projectile extends RenderProjectile {
  damage: number;
  pierce: number;
  hitIds: Set<number>;
  isPlayer: boolean;
  life: number;
  applyPoison?: boolean;
  isCrit?: boolean;
}

interface Pickup extends RenderPickup {
  item?: Item;
}

interface EngineCallbacks {
  onHudUpdate: (hud: RunHudState) => void;
  onLevelUpChoices: (choices: TraitCard[]) => void;
  onRunEnd: (result: RunResult) => void;
}

const WORLD_SIZE = 3000;
const RUN_TARGET_SEC = 15 * 60; // 15 minutes

const ALL_TRAITS: Omit<TraitCard, 'currentRank'>[] = [
  // Exorcist
  {
    id: 'ex_cleave',
    titleKey: 'trait.ex_cleave.title',
    descKey: 'trait.ex_cleave.desc',
    category: 'class',
    weaponClass: 'exorcist',
    statTag: 'Arc +28% · DMG +18%',
    maxRank: 5,
  },
  {
    id: 'ex_crit',
    titleKey: 'trait.ex_crit.title',
    descKey: 'trait.ex_crit.desc',
    category: 'class',
    weaponClass: 'exorcist',
    statTag: 'Crit +12% · CDMG +35%',
    maxRank: 5,
  },
  {
    id: 'ex_bane',
    titleKey: 'trait.ex_bane.title',
    descKey: 'trait.ex_bane.desc',
    category: 'class',
    weaponClass: 'exorcist',
    statTag: 'ASPD +22% · Spirit +25%',
    maxRank: 5,
  },
  // Hunter
  {
    id: 'hu_multishot',
    titleKey: 'trait.hu_multishot.title',
    descKey: 'trait.hu_multishot.desc',
    category: 'class',
    weaponClass: 'hunter',
    statTag: '+1 Piercing Bolt',
    maxRank: 4,
  },
  {
    id: 'hu_venom',
    titleKey: 'trait.hu_venom.title',
    descKey: 'trait.hu_venom.desc',
    category: 'class',
    weaponClass: 'hunter',
    statTag: 'Burn/Poison +16 · DMG +20%',
    maxRank: 5,
  },
  {
    id: 'hu_swift',
    titleKey: 'trait.hu_swift.title',
    descKey: 'trait.hu_swift.desc',
    category: 'class',
    weaponClass: 'hunter',
    statTag: 'SPD +15% · Dash -18%',
    maxRank: 5,
  },
  // Medium
  {
    id: 'me_orb',
    titleKey: 'trait.me_orb.title',
    descKey: 'trait.me_orb.desc',
    category: 'class',
    weaponClass: 'medium',
    statTag: '+1 Spirit Lantern · Area +15%',
    maxRank: 4,
  },
  {
    id: 'me_ritual',
    titleKey: 'trait.me_ritual.title',
    descKey: 'trait.me_ritual.desc',
    category: 'class',
    weaponClass: 'medium',
    statTag: 'Area +25% · Burn +20%',
    maxRank: 5,
  },
  {
    id: 'me_pulse',
    titleKey: 'trait.me_pulse.title',
    descKey: 'trait.me_pulse.desc',
    category: 'class',
    weaponClass: 'medium',
    statTag: 'ASPD +20% · DMG +18%',
    maxRank: 5,
  },
  // Universal
  {
    id: 'uni_haste',
    titleKey: 'trait.uni_haste.title',
    descKey: 'trait.uni_haste.desc',
    category: 'universal',
    statTag: 'ASPD +16%',
    maxRank: 5,
  },
  {
    id: 'uni_vitality',
    titleKey: 'trait.uni_vitality.title',
    descKey: 'trait.uni_vitality.desc',
    category: 'universal',
    statTag: '+35 Max HP · Heal',
    maxRank: 5,
  },
  {
    id: 'uni_lifesteal',
    titleKey: 'trait.uni_lifesteal.title',
    descKey: 'trait.uni_lifesteal.desc',
    category: 'universal',
    statTag: 'Lifesteal +4% · Regen +2',
    maxRank: 4,
  },
  {
    id: 'uni_magnet',
    titleKey: 'trait.uni_magnet.title',
    descKey: 'trait.uni_magnet.desc',
    category: 'universal',
    statTag: 'Pickup +38% · Gold +15%',
    maxRank: 4,
  },
  {
    id: 'uni_area',
    titleKey: 'trait.uni_area.title',
    descKey: 'trait.uni_area.desc',
    category: 'universal',
    statTag: 'Area +22% · DMG +14%',
    maxRank: 5,
  },
  {
    id: 'uni_crit',
    titleKey: 'trait.uni_crit.title',
    descKey: 'trait.uni_crit.desc',
    category: 'universal',
    statTag: 'Crit +10% · CDMG +25%',
    maxRank: 5,
  },
];

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private callbacks: EngineCallbacks;
  private equippedAtStart: EquippedGear;

  // Dynamic run stats
  private stats: ComputedHeroStats;
  private extraProjectiles = 0;
  private orbitLanternCount = 3;
  private traitRanks: Record<string, number> = {};

  // Player state
  private px = WORLD_SIZE / 2;
  private py = WORLD_SIZE / 2;
  private facing = 0;
  private walkPhase = 0;
  private isMoving = false;
  private hp: number;
  private revivalsLeft: number;
  private invulnTimer = 0;
  private hitFlash = 0;
  private dashTimer = 0;
  private dashCooldownTimer = 0;
  private dashDirX = 1;
  private dashDirY = 0;

  // Progression state
  private level = 1;
  private xp = 0;
  private xpToNext = 30;
  private elapsedSec = 0;
  private kills = 0;
  private goldEarned = 0;
  private bossesSlain = 0;
  private collectedLoot: Item[] = [];
  private recentLoot: { item: Item; timestamp: number } | null = null;
  private bannerAlert: RunHudState['bannerAlert'] = null;

  // Timers & milestones
  private attackTimer = 0;
  private ritualTimer = 0;
  private spawnTimer = 0;
  private nextEliteSec = 120;
  private spawnedPreta = false;
  private spawnedMaeNak = false;
  private spawnedPhayaYom = false;

  // Entities
  private nextId = 1;
  private enemies: Enemy[] = [];
  private projectiles: Projectile[] = [];
  private slashes: RenderSlash[] = [];
  private rituals: RenderRitualCircle[] = [];
  private particles: RenderParticle[] = [];
  private floatingTexts: RenderFloatingText[] = [];
  private pickups: Pickup[] = [];
  private props: WorldProp[] = [];

  // Input state
  private keys = new Set<string>();
  private touchStick: {
    id: number;
    originX: number;
    originY: number;
    currX: number;
    currY: number;
  } | null = null;

  // Loop control
  private rafId: number | null = null;
  private lastFrameMs = 0;
  private paused = false;
  private ended = false;
  private hudSyncTimer = 0;
  private cameraShake = 0;

  constructor(
    canvas: HTMLCanvasElement,
    baseStats: ComputedHeroStats,
    equippedAtStart: EquippedGear,
    callbacks: EngineCallbacks
  ) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not acquire 2D canvas context');
    }
    this.ctx = context;
    this.stats = { ...baseStats };
    this.equippedAtStart = equippedAtStart;
    this.callbacks = callbacks;
    this.hp = baseStats.maxHp;
    this.revivalsLeft = baseStats.revivals;

    this.generateWorldProps();
    this.bindInputs();
    this.handleResize();

    // Seed initial small welcoming wave so action starts immediately
    for (let i = 0; i < 6; i++) {
      this.spawnEnemy('phi_tai_hong', false, false);
    }
  }

  private generateWorldProps(): void {
    const kinds: WorldProp['kind'][] = ['shrine', 'banana', 'stupa', 'lantern'];
    for (let i = 0; i < 64; i++) {
      const x = 140 + Math.random() * (WORLD_SIZE - 280);
      const y = 140 + Math.random() * (WORLD_SIZE - 280);
      // Keep center spawn area clear
      if (Math.hypot(x - WORLD_SIZE / 2, y - WORLD_SIZE / 2) < 220) continue;
      this.props.push({
        x,
        y,
        kind: kinds[i % kinds.length],
        scale: 0.85 + Math.random() * 0.35,
      });
    }
  }

  private handleResize = (): void => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(320, Math.floor(rect.width));
    const h = Math.max(240, Math.floor(rect.height));
    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  private handleKeyDown = (e: KeyboardEvent): void => {
    const code = e.code;
    if (
      code === 'KeyW' ||
      code === 'KeyA' ||
      code === 'KeyS' ||
      code === 'KeyD' ||
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight'
    ) {
      this.keys.add(code);
    }
    if (code === 'Space') {
      e.preventDefault();
      this.triggerDash();
    }
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };

  private handleTouchStart = (e: TouchEvent): void => {
    if (this.paused || this.ended) return;
    const rect = this.canvas.getBoundingClientRect();
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      const lx = touch.clientX - rect.left;
      const ly = touch.clientY - rect.top;
      // Floating joystick anywhere on left half of screen
      if (lx < rect.width * 0.55 && !this.touchStick) {
        this.touchStick = {
          id: touch.identifier,
          originX: lx,
          originY: ly,
          currX: lx,
          currY: ly,
        };
      }
    }
  };

  private handleTouchMove = (e: TouchEvent): void => {
    if (!this.touchStick) return;
    const rect = this.canvas.getBoundingClientRect();
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      if (touch.identifier === this.touchStick.id) {
        this.touchStick.currX = touch.clientX - rect.left;
        this.touchStick.currY = touch.clientY - rect.top;
      }
    }
  };

  private handleTouchEnd = (e: TouchEvent): void => {
    if (!this.touchStick) return;
    const stickId = this.touchStick.id;
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === stickId) {
        this.touchStick = null;
        break;
      }
    }
  };

  private bindInputs(): void {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    this.canvas.addEventListener('touchstart', this.handleTouchStart, { passive: true });
    this.canvas.addEventListener('touchmove', this.handleTouchMove, { passive: true });
    this.canvas.addEventListener('touchend', this.handleTouchEnd, { passive: true });
    this.canvas.addEventListener('touchcancel', this.handleTouchEnd, { passive: true });
  }

  public destroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    this.canvas.removeEventListener('touchstart', this.handleTouchStart);
    this.canvas.removeEventListener('touchmove', this.handleTouchMove);
    this.canvas.removeEventListener('touchend', this.handleTouchEnd);
    this.canvas.removeEventListener('touchcancel', this.handleTouchEnd);
  }

  public start(): void {
    this.lastFrameMs = performance.now();
    this.pushHud();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrameMs) / 1000));
      this.lastFrameMs = now;
      if (!this.paused && !this.ended) {
        this.update(dt);
      }
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public setPaused(p: boolean): void {
    this.paused = p;
    if (p) {
      this.keys.clear();
      this.touchStick = null;
    }
  }

  public triggerDash(): void {
    if (this.paused || this.ended || this.dashCooldownTimer > 0) return;
    this.dashTimer = 0.19;
    this.invulnTimer = Math.max(this.invulnTimer, 0.28);
    this.dashCooldownTimer = this.stats.dashCooldown;
    soundEngine.playDash();

    for (let i = 0; i < 10; i++) {
      this.particles.push({
        x: this.px,
        y: this.py,
        vx: (Math.random() - 0.5) * 90 - this.dashDirX * 80,
        vy: (Math.random() - 0.5) * 90 - this.dashDirY * 80,
        size: 5 + Math.random() * 4,
        color: '#5eead4',
        life: 0.35,
        maxLife: 0.35,
      });
    }
  }

  public abandonRun(): void {
    if (this.ended) return;
    this.finishRun(false);
  }

  public applyTraitChoice(traitId: string): void {
    this.traitRanks[traitId] = (this.traitRanks[traitId] || 0) + 1;

    switch (traitId) {
      case 'ex_cleave':
        this.stats.area += 0.28;
        this.stats.damage = Math.round(this.stats.damage * 1.18);
        break;
      case 'ex_crit':
        this.stats.critChance = Math.min(0.9, this.stats.critChance + 0.12);
        this.stats.critDamage += 0.35;
        break;
      case 'ex_bane':
        this.stats.attackSpeed += 0.22;
        this.stats.spiritDamage += 0.25;
        break;
      case 'hu_multishot':
        this.extraProjectiles += 1;
        break;
      case 'hu_venom':
        this.stats.elementalBurn += 16;
        this.stats.damage = Math.round(this.stats.damage * 1.2);
        break;
      case 'hu_swift':
        this.stats.moveSpeed = Math.round(this.stats.moveSpeed * 1.15);
        this.stats.dashCooldown = Math.max(0.85, this.stats.dashCooldown * 0.82);
        break;
      case 'me_orb':
        this.orbitLanternCount += 1;
        this.stats.area += 0.15;
        break;
      case 'me_ritual':
        this.stats.area += 0.25;
        this.stats.elementalBurn = Math.round((this.stats.elementalBurn + 10) * 1.2);
        break;
      case 'me_pulse':
        this.stats.attackSpeed += 0.2;
        this.stats.damage = Math.round(this.stats.damage * 1.18);
        break;
      case 'uni_haste':
        this.stats.attackSpeed += 0.16;
        break;
      case 'uni_vitality':
        this.stats.maxHp += 35;
        this.hp = Math.min(this.stats.maxHp, this.hp + 35);
        break;
      case 'uni_lifesteal':
        this.stats.lifesteal = Math.min(0.4, this.stats.lifesteal + 0.04);
        this.stats.hpRegen += 2;
        break;
      case 'uni_magnet':
        this.stats.pickupRadius = Math.round(this.stats.pickupRadius * 1.38);
        this.stats.goldFind += 0.15;
        break;
      case 'uni_area':
        this.stats.area += 0.22;
        this.stats.damage = Math.round(this.stats.damage * 1.14);
        break;
      case 'uni_crit':
        this.stats.critChance = Math.min(0.9, this.stats.critChance + 0.1);
        this.stats.critDamage += 0.25;
        break;
    }

    this.paused = false;
    this.pushHud();
  }

  private rollLevelUpCards(): TraitCard[] {
    const wc = this.stats.weaponClass;
    const pool = ALL_TRAITS.filter(
      (t) =>
        (t.category === 'universal' || t.weaponClass === wc) &&
        (this.traitRanks[t.id] || 0) < t.maxRank
    );
    const classPool = pool.filter((t) => t.category === 'class');
    const uniPool = pool.filter((t) => t.category === 'universal');

    const picked: Omit<TraitCard, 'currentRank'>[] = [];
    // Prioritize at least 1 class card if available
    if (classPool.length > 0) {
      const idx = Math.floor(Math.random() * classPool.length);
      picked.push(classPool.splice(idx, 1)[0]);
    }
    const rest = [...classPool, ...uniPool];
    while (picked.length < 3 && rest.length > 0) {
      const idx = Math.floor(Math.random() * rest.length);
      picked.push(rest.splice(idx, 1)[0]);
    }

    return picked.map((t) => ({
      ...t,
      currentRank: this.traitRanks[t.id] || 0,
    }));
  }

  private update(dt: number): void {
    this.elapsedSec += dt;
    if (this.invulnTimer > 0) this.invulnTimer -= dt;
    if (this.hitFlash > 0) this.hitFlash -= dt;
    if (this.dashCooldownTimer > 0) this.dashCooldownTimer = Math.max(0, this.dashCooldownTimer - dt);
    if (this.cameraShake > 0) this.cameraShake = Math.max(0, this.cameraShake - dt * 18);

    // Passive HP Regen
    if (this.hp < this.stats.maxHp && this.stats.hpRegen > 0) {
      this.hp = Math.min(this.stats.maxHp, this.hp + this.stats.hpRegen * dt);
    }

    // 1. Player Movement (Keyboard + Floating Mobile Joystick)
    let moveX = 0;
    let moveY = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) moveY -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) moveY += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) moveX -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) moveX += 1;

    if (this.touchStick) {
      const dx = this.touchStick.currX - this.touchStick.originX;
      const dy = this.touchStick.currY - this.touchStick.originY;
      const dist = Math.hypot(dx, dy);
      if (dist > 6) {
        const clamped = Math.min(1, dist / 46);
        moveX = (dx / dist) * clamped;
        moveY = (dy / dist) * clamped;
      }
    }

    const mag = Math.hypot(moveX, moveY);
    if (mag > 0.01) {
      const nx = moveX / Math.max(1, mag);
      const ny = moveY / Math.max(1, mag);
      this.dashDirX = nx;
      this.dashDirY = ny;
      this.isMoving = true;
      this.walkPhase += dt * 1.4;
      if (this.dashTimer <= 0) {
        this.px += nx * this.stats.moveSpeed * dt;
        this.py += ny * this.stats.moveSpeed * dt;
      }
    } else {
      this.isMoving = false;
    }

    if (this.dashTimer > 0) {
      this.dashTimer -= dt;
      this.px += this.dashDirX * this.stats.moveSpeed * 2.85 * dt;
      this.py += this.dashDirY * this.stats.moveSpeed * 2.85 * dt;
    }

    this.px = Math.max(54, Math.min(WORLD_SIZE - 54, this.px));
    this.py = Math.max(54, Math.min(WORLD_SIZE - 54, this.py));

    // 2. Spawner & Escalation Milestones
    this.updateSpawner(dt);

    // 3. Auto-Aim & Weapon-Class Attacks
    this.updatePlayerCombat(dt);

    // 4. Update Enemies & Collisions
    this.updateEnemies(dt);

    // 5. Update Projectiles & Visual FX
    this.updateProjectiles(dt);
    this.updatePickups(dt);
    this.updateEffects(dt);

    // 6. Periodic HUD Sync (12 Hz — smooth & zero React lag)
    this.hudSyncTimer += dt;
    if (this.hudSyncTimer >= 0.08) {
      this.hudSyncTimer = 0;
      this.pushHud();
    }
  }

  private setBanner(
    textKey: string,
    tone: 'warning' | 'boss' | 'legendary',
    durationSec = 3.2,
    subKey?: string
  ): void {
    this.bannerAlert = {
      textKey,
      subKey,
      tone,
      until: performance.now() + durationSec * 1000,
    };
  }

  private updateSpawner(dt: number): void {
    // Elite every 2 minutes
    if (this.elapsedSec >= this.nextEliteSec && this.elapsedSec < RUN_TARGET_SEC) {
      this.nextEliteSec += 120;
      const kinds: EnemyKind[] = ['phi_tai_hong', 'kuman_thong', 'phi_pop', 'krasue'];
      const kind = kinds[Math.floor(Math.random() * kinds.length)];
      this.spawnEnemy(kind, true, false);
      soundEngine.playBossHorn();
      this.setBanner('eliteAlert', 'warning', 2.8);
    }

    // Mini-Boss 1: Preta at 5:00 (300s)
    if (!this.spawnedPreta && this.elapsedSec >= 300) {
      this.spawnedPreta = true;
      this.spawnEnemy('preta', false, true);
      soundEngine.playBossHorn();
      this.setBanner('bossAlertPreta', 'boss', 4, 'boss.preta');
    }

    // Mini-Boss 2: Mae Nak at 10:00 (600s)
    if (!this.spawnedMaeNak && this.elapsedSec >= 600) {
      this.spawnedMaeNak = true;
      this.spawnEnemy('maenak', false, true);
      soundEngine.playBossHorn();
      this.setBanner('bossAlertMaeNak', 'boss', 4, 'boss.maenak');
    }

    // Final Boss: Phaya Yom at 15:00 (900s)
    if (!this.spawnedPhayaYom && this.elapsedSec >= RUN_TARGET_SEC) {
      this.spawnedPhayaYom = true;
      this.spawnEnemy('phayayom', false, true);
      soundEngine.playBossHorn();
      this.setBanner('bossAlertPhayaYom', 'boss', 5, 'boss.phayayom');
    }

    // Regular wave spawns
    const minute = this.elapsedSec / 60;
    const maxEnemies = Math.min(85, Math.floor(16 + minute * 5.2));
    const spawnInterval = Math.max(0.28, 1.35 - minute * 0.07);

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && this.enemies.length < maxEnemies) {
      this.spawnTimer = spawnInterval;
      const count = minute > 8 ? 3 : minute > 3 ? 2 : 1;
      for (let i = 0; i < count; i++) {
        this.spawnEnemy(this.pickWaveEnemyKind(minute), false, false);
      }
    }
  }

  private pickWaveEnemyKind(minute: number): EnemyKind {
    const r = Math.random();
    if (minute < 2) {
      return r < 0.65 ? 'phi_tai_hong' : 'kuman_thong';
    }
    if (minute < 5) {
      if (r < 0.4) return 'phi_tai_hong';
      if (r < 0.72) return 'kuman_thong';
      return 'phi_pop';
    }
    if (r < 0.28) return 'phi_tai_hong';
    if (r < 0.52) return 'kuman_thong';
    if (r < 0.78) return 'phi_pop';
    return 'krasue';
  }

  private spawnEnemy(kind: EnemyKind, isElite: boolean, isBoss: boolean): void {
    const angle = Math.random() * Math.PI * 2;
    const dist = 540 + Math.random() * 140;
    const x = Math.max(70, Math.min(WORLD_SIZE - 70, this.px + Math.cos(angle) * dist));
    const y = Math.max(70, Math.min(WORLD_SIZE - 70, this.py + Math.sin(angle) * dist));

    const minuteScale = 1 + (this.elapsedSec / 60) * 0.24;

    let baseHp = 34;
    let speed = 78;
    let damage = 11;
    let radius = 15;
    let xpValue = 10;
    let goldValue = 3;

    switch (kind) {
      case 'phi_tai_hong':
        baseHp = 34;
        speed = 76;
        damage = 10;
        radius = 15;
        xpValue = 10;
        goldValue = 3;
        break;
      case 'kuman_thong':
        baseHp = 26;
        speed = 104;
        damage = 9;
        radius = 13;
        xpValue = 12;
        goldValue = 4;
        break;
      case 'phi_pop':
        baseHp = 48;
        speed = 126;
        damage = 14;
        radius = 15;
        xpValue = 16;
        goldValue = 6;
        break;
      case 'krasue':
        baseHp = 64;
        speed = 92;
        damage = 16;
        radius = 16;
        xpValue = 22;
        goldValue = 9;
        break;
      case 'preta':
        baseHp = 1650;
        speed = 72;
        damage = 26;
        radius = 34;
        xpValue = 180;
        goldValue = 95;
        break;
      case 'maenak':
        baseHp = 2900;
        speed = 94;
        damage = 32;
        radius = 34;
        xpValue = 260;
        goldValue = 150;
        break;
      case 'phayayom':
        baseHp = 5200;
        speed = 86;
        damage = 40;
        radius = 40;
        xpValue = 500;
        goldValue = 320;
        break;
    }

    const hpMult = isBoss ? 1 : isElite ? 5.2 * minuteScale : minuteScale;
    const finalHp = Math.round(baseHp * hpMult);

    this.enemies.push({
      id: this.nextId++,
      kind,
      x,
      y,
      vx: 0,
      vy: 0,
      radius: isElite && !isBoss ? radius * 1.28 : radius,
      hp: finalHp,
      maxHp: finalHp,
      speed: isElite && !isBoss ? speed * 1.12 : speed,
      damage: Math.round(damage * (isElite ? 1.4 : 1) * (1 + (this.elapsedSec / 60) * 0.06)),
      xpValue: isElite ? xpValue * 4 : xpValue,
      goldValue: isElite ? goldValue * 5 : goldValue,
      isElite,
      isBoss,
      hitFlash: 0,
      phase: Math.random() * Math.PI * 2,
      burnTimer: 0,
      poisonStacks: 0,
      attackCooldown: 0,
      bossAttackTimer: 2.4,
      orbitHitCooldown: 0,
    });
  }

  private findPriorityTarget(maxRange: number): Enemy | null {
    let best: Enemy | null = null;
    let bestScore = Infinity;
    for (const e of this.enemies) {
      const d = Math.hypot(e.x - this.px, e.y - this.py);
      if (d > maxRange) continue;
      // Prioritize bosses/elites slightly if within range
      const score = d * (e.isBoss ? 0.78 : e.isElite ? 0.88 : 1);
      if (score < bestScore) {
        bestScore = score;
        best = e;
      }
    }
    return best;
  }

  private getOrbitLanternPositions(): { x: number; y: number }[] {
    if (this.stats.weaponClass !== 'medium') return [];
    const list: { x: number; y: number }[] = [];
    const orbitRadius = 68 * Math.min(1.85, this.stats.area);
    const speed = 2.4 * this.stats.attackSpeed;
    for (let i = 0; i < this.orbitLanternCount; i++) {
      const angle = this.elapsedSec * speed + (i * Math.PI * 2) / this.orbitLanternCount;
      list.push({
        x: this.px + Math.cos(angle) * orbitRadius,
        y: this.py + Math.sin(angle) * orbitRadius,
      });
    }
    return list;
  }

  private updatePlayerCombat(dt: number): void {
    const wc: WeaponClass = this.stats.weaponClass;
    const target = this.findPriorityTarget(440);
    if (target) {
      this.facing = Math.atan2(target.y - this.py, target.x - this.px);
    }

    // Medium orbiting spirit lanterns continuous collision
    if (wc === 'medium') {
      const orbs = this.getOrbitLanternPositions();
      for (const e of this.enemies) {
        if (e.orbitHitCooldown > 0) continue;
        for (const orb of orbs) {
          if (Math.hypot(e.x - orb.x, e.y - orb.y) < e.radius + 16) {
            e.orbitHitCooldown = 0.42;
            this.damageEnemy(e, this.stats.damage * 0.72, false, true);
            break;
          }
        }
      }

      // Medium AoE Ritual Yantra Circle pulse
      this.ritualTimer -= dt;
      if (this.ritualTimer <= 0) {
        this.ritualTimer = Math.max(0.95, 2.5 / this.stats.attackSpeed);
        const rx = target ? target.x : this.px;
        const ry = target ? target.y : this.py;
        const rad = 82 * this.stats.area;
        this.rituals.push({ x: rx, y: ry, radius: rad, life: 0.9, maxLife: 0.9 });
        soundEngine.playSpiritChime();
        for (const e of this.enemies) {
          if (Math.hypot(e.x - rx, e.y - ry) <= rad + e.radius) {
            this.damageEnemy(e, this.stats.damage * 1.15, false, true);
            e.burnTimer = Math.max(e.burnTimer, 3.0);
          }
        }
      }
    }

    // Primary Auto-Attack Timer
    this.attackTimer -= dt;
    if (this.attackTimer > 0 || !target) return;

    if (wc === 'exorcist') {
      this.attackTimer = Math.max(0.22, 0.56 / this.stats.attackSpeed);
      const slashRadius = 92 * this.stats.area;
      const slashArc = Math.min(Math.PI * 1.45, 1.85 * (0.85 + this.stats.area * 0.15));
      const isCrit = Math.random() < this.stats.critChance;
      this.slashes.push({
        x: this.px,
        y: this.py,
        angle: this.facing,
        radius: slashRadius,
        arc: slashArc,
        life: 0.2,
        maxLife: 0.2,
        isCrit,
      });
      soundEngine.playSlash();

      for (const e of this.enemies) {
        const dx = e.x - this.px;
        const dy = e.y - this.py;
        const dist = Math.hypot(dx, dy);
        if (dist <= slashRadius + e.radius + 8) {
          const ang = Math.atan2(dy, dx);
          let diff = ang - this.facing;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          if (Math.abs(diff) <= slashArc / 2 + 0.25) {
            this.damageEnemy(e, this.stats.damage * 1.28 * this.stats.spiritDamage, isCrit, true);
            // Slight knockback
            const kb = e.isBoss ? 8 : 24;
            if (dist > 1) {
              e.x += (dx / dist) * kb;
              e.y += (dy / dist) * kb;
            }
          }
        }
      }
    } else if (wc === 'hunter') {
      this.attackTimer = Math.max(0.24, 0.62 / this.stats.attackSpeed);
      const count = 1 + this.extraProjectiles;
      const spread = 0.14;
      soundEngine.playCrossbow();

      for (let i = 0; i < count; i++) {
        const offset = (i - (count - 1) / 2) * spread;
        const ang = this.facing + offset;
        const isCrit = Math.random() < this.stats.critChance;
        this.projectiles.push({
          x: this.px + Math.cos(ang) * 16,
          y: this.py + Math.sin(ang) * 16,
          vx: Math.cos(ang) * 540,
          vy: Math.sin(ang) * 540,
          angle: ang,
          radius: 7,
          kind: 'bolt',
          color: '#34d399',
          damage: this.stats.damage * 1.12,
          pierce: 3,
          hitIds: new Set(),
          isPlayer: true,
          life: 1.4,
          applyPoison: true,
          isCrit,
        });
      }
    } else {
      // Medium primary spectral wisp bolt toward priority foe
      this.attackTimer = Math.max(0.32, 0.78 / this.stats.attackSpeed);
      const isCrit = Math.random() < this.stats.critChance;
      this.projectiles.push({
        x: this.px,
        y: this.py,
        vx: Math.cos(this.facing) * 380,
        vy: Math.sin(this.facing) * 380,
        angle: this.facing,
        radius: 8,
        kind: 'enemy_orb',
        color: '#c084fc',
        damage: this.stats.damage * 0.95,
        pierce: 2,
        hitIds: new Set(),
        isPlayer: true,
        life: 1.5,
        isCrit,
      });
    }
  }

  private damageEnemy(
    e: Enemy,
    rawDamage: number,
    forcedCrit: boolean,
    allowLifesteal: boolean
  ): void {
    if (e.hp <= 0) return;
    const isCrit = forcedCrit || Math.random() < this.stats.critChance * 0.5;
    const dmg = Math.max(1, Math.round(rawDamage * (isCrit ? this.stats.critDamage : 1)));
    e.hp -= dmg;
    e.hitFlash = 0.11;

    if (this.stats.elementalBurn > 0) {
      e.burnTimer = Math.max(e.burnTimer, 2.2);
    }

    if (allowLifesteal && this.stats.lifesteal > 0) {
      const heal = dmg * this.stats.lifesteal;
      this.hp = Math.min(this.stats.maxHp, this.hp + heal);
    }

    // Floating damage number
    if (this.floatingTexts.length < 48) {
      this.floatingTexts.push({
        x: e.x + (Math.random() - 0.5) * 18,
        y: e.y - e.radius - 6,
        text: isCrit ? `${dmg}!` : `${dmg}`,
        color: isCrit ? '#fbbf24' : '#f8fafc',
        size: isCrit ? 16 : 12,
        life: 0.62,
        maxLife: 0.62,
      });
    }

    // Hit particles + crit sparkles
    const pCount = isCrit ? 6 : 3;
    for (let i = 0; i < pCount; i++) {
      this.particles.push({
        x: e.x,
        y: e.y,
        vx: (Math.random() - 0.5) * 140,
        vy: (Math.random() - 0.5) * 140,
        size: isCrit ? 4.5 : 3,
        color: isCrit ? '#fde047' : '#5eead4',
        life: 0.32,
        maxLife: 0.32,
        sparkle: isCrit,
      });
    }

    soundEngine.playHit(isCrit);

    if (e.hp <= 0) {
      this.handleEnemyKilled(e);
    }
  }

  private handleEnemyKilled(e: Enemy): void {
    this.kills += 1;

    // Death particle burst
    for (let i = 0; i < (e.isBoss ? 30 : e.isElite ? 16 : 8); i++) {
      this.particles.push({
        x: e.x,
        y: e.y,
        vx: (Math.random() - 0.5) * 220,
        vy: (Math.random() - 0.5) * 220,
        size: e.isBoss ? 7 : 4,
        color: e.isBoss ? '#fbbf24' : e.isElite ? '#c084fc' : '#2dd4bf',
        life: 0.55,
        maxLife: 0.55,
        sparkle: e.isBoss || e.isElite,
      });
    }

    // Drop XP Spirit Orb
    this.pickups.push({
      id: this.nextId++,
      x: e.x,
      y: e.y,
      kind: 'xp',
      value: e.xpValue,
      phase: Math.random() * Math.PI * 2,
    });

    // Drop Spirit Gold
    if (e.isBoss || e.isElite || Math.random() < 0.34) {
      this.pickups.push({
        id: this.nextId++,
        x: e.x + (Math.random() - 0.5) * 24,
        y: e.y + (Math.random() - 0.5) * 24,
        kind: 'gold',
        value: Math.max(1, Math.round(e.goldValue * this.stats.goldFind)),
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Occasional heart/lotus heal orb
    if (Math.random() < (e.isElite ? 0.5 : 0.035)) {
      this.pickups.push({
        id: this.nextId++,
        x: e.x + 12,
        y: e.y - 8,
        kind: 'heal',
        value: Math.round(this.stats.maxHp * 0.2),
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Equipment Chest Drops (Elites, Mini-Bosses, Final Boss, plus rare 1.4% swarm drop)
    const tier = Math.max(1, Math.floor(this.elapsedSec / 240) + 1);
    if (e.kind === 'phayayom') {
      this.bossesSlain += 1;
      // Final Boss Victory Loot Explosion (3 high-tier relics auto-collected on victory!)
      for (let i = 0; i < 3; i++) {
        const relic = generateItem({
          source: 'finalboss',
          luck: this.stats.luck,
          tier: tier + 1,
        });
        this.collectedLoot.push(relic);
      }
      soundEngine.playLegendaryFanfare();
      this.finishRun(true);
      return;
    }

    if (e.isBoss) {
      this.bossesSlain += 1;
      for (let i = 0; i < 2; i++) {
        const relic = generateItem({
          source: 'miniboss',
          luck: this.stats.luck,
          tier,
        });
        this.spawnLootChest(e.x + (i === 0 ? -18 : 18), e.y, relic);
      }
    } else if (e.isElite) {
      const relic = generateItem({
        source: 'elite',
        luck: this.stats.luck,
        tier,
      });
      this.spawnLootChest(e.x, e.y, relic);
    } else if (Math.random() < 0.014) {
      const relic = generateItem({
        source: 'normal',
        luck: this.stats.luck,
        tier,
      });
      this.spawnLootChest(e.x, e.y, relic);
    }
  }

  private spawnLootChest(x: number, y: number, item: Item): void {
    this.pickups.push({
      id: this.nextId++,
      x,
      y,
      kind: 'chest',
      value: 1,
      rarity: item.rarity,
      item,
      phase: Math.random() * Math.PI * 2,
    });
    if (item.rarity === 'legendary') {
      soundEngine.playLegendaryFanfare();
      this.setBanner('legendaryDropAlert', 'legendary', 3.4);
    }
  }

  private updateEnemies(dt: number): void {
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.hp <= 0) {
        this.enemies.splice(i, 1);
        continue;
      }

      if (e.hitFlash > 0) e.hitFlash -= dt;
      if (e.attackCooldown > 0) e.attackCooldown -= dt;
      if (e.orbitHitCooldown > 0) e.orbitHitCooldown -= dt;

      // Burn & Poison DoT ticks
      if (e.burnTimer > 0) {
        e.burnTimer -= dt;
        const burnDps = Math.max(6, this.stats.elementalBurn);
        e.hp -= burnDps * dt;
        if (e.hp <= 0) {
          this.handleEnemyKilled(e);
          this.enemies.splice(i, 1);
          continue;
        }
      }
      if (e.poisonStacks > 0) {
        const poisonDps = e.poisonStacks * (5 + this.stats.elementalBurn * 0.45);
        e.hp -= poisonDps * dt;
        if (e.hp <= 0) {
          this.handleEnemyKilled(e);
          this.enemies.splice(i, 1);
          continue;
        }
      }

      // Move toward player
      const dx = this.px - e.x;
      const dy = this.py - e.y;
      const dist = Math.hypot(dx, dy) || 1;
      e.x += (dx / dist) * e.speed * dt;
      e.y += (dy / dist) * e.speed * dt;

      // Soft separation between nearby enemies
      for (let j = i - 1; j >= Math.max(0, i - 6); j--) {
        const other = this.enemies[j];
        const sdx = e.x - other.x;
        const sdy = e.y - other.y;
        const sdist = Math.hypot(sdx, sdy);
        const minSep = e.radius + other.radius;
        if (sdist > 0.1 && sdist < minSep) {
          const push = (minSep - sdist) * 0.35;
          e.x += (sdx / sdist) * push;
          e.y += (sdy / sdist) * push;
        }
      }

      // Krasue & Bosses fire spectral projectiles
      if (e.kind === 'krasue' || e.isBoss) {
        e.bossAttackTimer -= dt;
        if (e.bossAttackTimer <= 0 && dist < 440) {
          if (e.kind === 'krasue') {
            e.bossAttackTimer = 3.2;
            const ang = Math.atan2(dy, dx);
            this.projectiles.push({
              x: e.x,
              y: e.y,
              vx: Math.cos(ang) * 190,
              vy: Math.sin(ang) * 190,
              angle: ang,
              radius: 7,
              kind: 'enemy_orb',
              color: '#fb7185',
              damage: e.damage,
              pierce: 1,
              hitIds: new Set(),
              isPlayer: false,
              life: 2.6,
            });
          } else if (e.kind === 'preta') {
            e.bossAttackTimer = 2.8;
            // Radial 8-orb shockwave
            for (let k = 0; k < 8; k++) {
              const ang = (k * Math.PI * 2) / 8 + this.elapsedSec * 0.4;
              this.projectiles.push({
                x: e.x,
                y: e.y,
                vx: Math.cos(ang) * 175,
                vy: Math.sin(ang) * 175,
                angle: ang,
                radius: 9,
                kind: 'boss_flame',
                color: '#f59e0b',
                damage: e.damage,
                pierce: 1,
                hitIds: new Set(),
                isPlayer: false,
                life: 3.0,
              });
            }
          } else if (e.kind === 'maenak') {
            e.bossAttackTimer = 2.3;
            const baseAng = Math.atan2(dy, dx);
            for (let k = -2; k <= 2; k++) {
              const ang = baseAng + k * 0.24;
              this.projectiles.push({
                x: e.x,
                y: e.y,
                vx: Math.cos(ang) * 215,
                vy: Math.sin(ang) * 215,
                angle: ang,
                radius: 8,
                kind: 'enemy_orb',
                color: '#e879f9',
                damage: e.damage,
                pierce: 1,
                hitIds: new Set(),
                isPlayer: false,
                life: 2.8,
              });
            }
          } else if (e.kind === 'phayayom') {
            e.bossAttackTimer = 2.0;
            // 12-petal blazing ring of Phaya Yom
            for (let k = 0; k < 12; k++) {
              const ang = (k * Math.PI * 2) / 12 + this.elapsedSec * 0.8;
              this.projectiles.push({
                x: e.x,
                y: e.y,
                vx: Math.cos(ang) * 205,
                vy: Math.sin(ang) * 205,
                angle: ang,
                radius: 9,
                kind: 'boss_flame',
                color: '#ef4444',
                damage: e.damage,
                pierce: 1,
                hitIds: new Set(),
                isPlayer: false,
                life: 3.2,
              });
            }
          }
        }
      }

      // Contact damage to player
      if (dist < e.radius + 14 && e.attackCooldown <= 0) {
        e.attackCooldown = 0.7;
        this.damagePlayer(e.damage);
      }
    }
  }

  private damagePlayer(rawDmg: number): void {
    if (this.invulnTimer > 0 || this.ended) return;
    const reduced = Math.max(2, Math.round(rawDmg - this.stats.armor * 0.65));
    this.hp -= reduced;
    this.invulnTimer = 0.45;
    this.hitFlash = 0.2;
    this.cameraShake = 7;

    this.floatingTexts.push({
      x: this.px,
      y: this.py - 28,
      text: `-${reduced}`,
      color: '#fb7185',
      size: 14,
      life: 0.7,
      maxLife: 0.7,
    });

    soundEngine.playHit(false);

    if (this.hp <= 0) {
      if (this.revivalsLeft > 0) {
        this.revivalsLeft -= 1;
        this.hp = Math.round(this.stats.maxHp * 0.55);
        this.invulnTimer = 2.2;
        soundEngine.playLevelUpGong();
        this.setBanner('revivalAlert', 'legendary', 3.0);
        // Push back nearby ghosts
        for (const e of this.enemies) {
          const dx = e.x - this.px;
          const dy = e.y - this.py;
          const d = Math.hypot(dx, dy) || 1;
          if (d < 260) {
            e.x += (dx / d) * 140;
            e.y += (dy / d) * 140;
          }
        }
      } else {
        this.hp = 0;
        soundEngine.playDeathBell();
        this.finishRun(false);
      }
    }
  }

  private updateProjectiles(dt: number): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      pr.life -= dt;
      if (pr.life <= 0) {
        this.projectiles.splice(i, 1);
        continue;
      }

      if (pr.isPlayer) {
        for (const e of this.enemies) {
          if (pr.hitIds.has(e.id) || e.hp <= 0) continue;
          if (Math.hypot(e.x - pr.x, e.y - pr.y) < e.radius + pr.radius + 4) {
            pr.hitIds.add(e.id);
            if (pr.applyPoison) {
              e.poisonStacks = Math.min(5, e.poisonStacks + 1);
            }
            this.damageEnemy(e, pr.damage, Boolean(pr.isCrit), true);
            pr.pierce -= 1;
            if (pr.pierce <= 0) {
              this.projectiles.splice(i, 1);
              break;
            }
          }
        }
      } else {
        if (Math.hypot(this.px - pr.x, this.py - pr.y) < 14 + pr.radius) {
          this.damagePlayer(pr.damage);
          this.projectiles.splice(i, 1);
        }
      }
    }
  }

  private updatePickups(dt: number): void {
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const p = this.pickups[i];
      const dx = this.px - p.x;
      const dy = this.py - p.y;
      const dist = Math.hypot(dx, dy) || 1;

      const pullRadius = p.kind === 'chest' ? Math.max(95, this.stats.pickupRadius) : this.stats.pickupRadius;
      if (dist < pullRadius) {
        const pullSpeed = 340 + (1 - dist / pullRadius) * 240;
        p.x += (dx / dist) * pullSpeed * dt;
        p.y += (dy / dist) * pullSpeed * dt;
      }

      if (dist < 22) {
        if (p.kind === 'xp') {
          this.xp += p.value;
          soundEngine.playXpOrb();
          if (this.xp >= this.xpToNext) {
            this.xp -= this.xpToNext;
            this.level += 1;
            this.xpToNext = Math.round(30 + this.level * 22 + Math.pow(this.level, 1.38) * 6);
            soundEngine.playLevelUpGong();
            const cards = this.rollLevelUpCards();
            if (cards.length > 0) {
              this.paused = true;
              this.pushHud();
              this.callbacks.onLevelUpChoices(cards);
            }
          }
        } else if (p.kind === 'gold') {
          this.goldEarned += p.value;
          soundEngine.playXpOrb();
        } else if (p.kind === 'heal') {
          this.hp = Math.min(this.stats.maxHp, this.hp + p.value);
          this.floatingTexts.push({
            x: this.px,
            y: this.py - 28,
            text: `+${p.value} HP`,
            color: '#4ade80',
            size: 13,
            life: 0.75,
            maxLife: 0.75,
          });
        } else if (p.kind === 'chest' && p.item) {
          this.collectedLoot.push(p.item);
          this.recentLoot = { item: p.item, timestamp: performance.now() };
          if (p.item.rarity === 'epic' || p.item.rarity === 'legendary') {
            soundEngine.playLegendaryFanfare();
          } else {
            soundEngine.playSpiritChime();
          }
        }
        this.pickups.splice(i, 1);
      }
    }
  }

  private updateEffects(dt: number): void {
    for (let i = this.slashes.length - 1; i >= 0; i--) {
      this.slashes[i].life -= dt;
      if (this.slashes[i].life <= 0) this.slashes.splice(i, 1);
    }
    for (let i = this.rituals.length - 1; i >= 0; i--) {
      this.rituals[i].life -= dt;
      if (this.rituals[i].life <= 0) this.rituals.splice(i, 1);
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= 28 * dt;
      ft.life -= dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }
  }

  private finishRun(victory: boolean): void {
    if (this.ended) return;
    this.ended = true;
    this.paused = true;
    this.pushHud();
    this.callbacks.onRunEnd({
      victory,
      durationSec: Math.floor(this.elapsedSec),
      kills: this.kills,
      goldEarned: this.goldEarned,
      levelReached: this.level,
      bossesSlain: this.bossesSlain,
      collectedLoot: [...this.collectedLoot],
      equippedAtStart: this.equippedAtStart,
    });
  }

  private pushHud(): void {
    const activeBoss = this.enemies.find((e) => e.isBoss);
    const bossNameKey =
      activeBoss?.kind === 'preta'
        ? 'boss.preta'
        : activeBoss?.kind === 'maenak'
        ? 'boss.maenak'
        : activeBoss?.kind === 'phayayom'
        ? 'boss.phayayom'
        : '';

    const now = performance.now();
    const banner = this.bannerAlert && this.bannerAlert.until > now ? this.bannerAlert : null;
    const recent =
      this.recentLoot && now - this.recentLoot.timestamp < 3600 ? this.recentLoot : null;

    this.callbacks.onHudUpdate({
      hp: Math.ceil(this.hp),
      maxHp: this.stats.maxHp,
      xp: this.xp,
      xpToNext: this.xpToNext,
      level: this.level,
      elapsedSec: Math.floor(this.elapsedSec),
      targetSec: RUN_TARGET_SEC,
      kills: this.kills,
      goldEarned: this.goldEarned,
      lootCount: this.collectedLoot.length,
      recentLoot: recent,
      dashCooldownRatio:
        this.stats.dashCooldown > 0 ? this.dashCooldownTimer / this.stats.dashCooldown : 0,
      weaponClass: this.stats.weaponClass,
      bossActive: activeBoss
        ? {
            nameKey: bossNameKey,
            hp: Math.max(0, Math.ceil(activeBoss.hp)),
            maxHp: activeBoss.maxHp,
            isFinal: activeBoss.kind === 'phayayom',
          }
        : null,
      bannerAlert: banner,
      revivalsLeft: this.revivalsLeft,
    });
  }

  private render(): void {
    const rect = this.canvas.getBoundingClientRect();
    const viewW = Math.max(320, rect.width);
    const viewH = Math.max(240, rect.height);

    // Zoom out gently on short mobile landscape screens so gameplay has generous sightlines
    const worldScale = Math.min(1, Math.max(0.68, viewH / 560));
    const worldViewW = viewW / worldScale;
    const worldViewH = viewH / worldScale;

    const shakeX = this.cameraShake > 0 ? (Math.random() - 0.5) * this.cameraShake : 0;
    const shakeY = this.cameraShake > 0 ? (Math.random() - 0.5) * this.cameraShake : 0;
    const camX = this.px - worldViewW / 2 + shakeX;
    const camY = this.py - worldViewH / 2 + shakeY;

    this.ctx.save();
    this.ctx.scale(worldScale, worldScale);

    // 1. Temple ground & Thai folklore props
    drawArenaGround(
      this.ctx,
      camX,
      camY,
      worldViewW,
      worldViewH,
      WORLD_SIZE,
      this.elapsedSec,
      this.props
    );

    this.ctx.save();
    this.ctx.translate(-camX, -camY);

    // 2. Pickups
    for (const p of this.pickups) {
      drawPickup(this.ctx, p, this.elapsedSec);
    }

    // 3. Enemies sorted by Y for crisp 2.5D depth
    const sortedEnemies = [...this.enemies].sort((a, b) => a.y - b.y);
    for (const e of sortedEnemies) {
      drawEnemyChibi(this.ctx, e, this.elapsedSec);
    }

    // 4. Player Chibi
    drawPlayerChibi(
      this.ctx,
      this.px,
      this.py,
      this.stats.weaponClass,
      this.facing,
      this.walkPhase,
      this.isMoving,
      this.dashTimer > 0,
      this.hitFlash,
      this.elapsedSec
    );

    // 5. Combat FX (Rituals, Orbit Lanterns, Slashes, Projectiles, Particles, Damage Numbers)
    drawCombatEffects(
      this.ctx,
      this.slashes,
      this.rituals,
      this.projectiles,
      this.getOrbitLanternPositions(),
      this.particles,
      this.floatingTexts,
      this.elapsedSec
    );

    this.ctx.restore();
    this.ctx.restore();

    // 6. Atmospheric Blood-Moon Vignette
    const vig = this.ctx.createRadialGradient(
      viewW / 2,
      viewH / 2,
      Math.min(viewW, viewH) * 0.34,
      viewW / 2,
      viewH / 2,
      Math.max(viewW, viewH) * 0.72
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(11, 3, 22, 0.58)');
    this.ctx.fillStyle = vig;
    this.ctx.fillRect(0, 0, viewW, viewH);

    // 7. Mobile Floating Virtual Joystick Visual (when active)
    if (this.touchStick) {
      const dx = this.touchStick.currX - this.touchStick.originX;
      const dy = this.touchStick.currY - this.touchStick.originY;
      const dist = Math.hypot(dx, dy);
      const maxR = 46;
      const kx = dist > maxR ? this.touchStick.originX + (dx / dist) * maxR : this.touchStick.currX;
      const ky = dist > maxR ? this.touchStick.originY + (dy / dist) * maxR : this.touchStick.currY;

      this.ctx.save();
      this.ctx.strokeStyle = 'rgba(94, 234, 212, 0.5)';
      this.ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
      this.ctx.lineWidth = 2;
      this.ctx.beginPath();
      this.ctx.arc(this.touchStick.originX, this.touchStick.originY, maxR, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.stroke();

      this.ctx.fillStyle = 'rgba(94, 234, 212, 0.85)';
      this.ctx.beginPath();
      this.ctx.arc(kx, ky, 18, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.restore();
    }
  }
}
