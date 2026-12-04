import { RARITY_COLORS } from '../data/loot';
import { Rarity, WeaponClass } from '../types/game';

export type EnemyKind =
  | 'phi_tai_hong'
  | 'kuman_thong'
  | 'phi_pop'
  | 'krasue'
  | 'preta'
  | 'maenak'
  | 'phayayom';

export interface RenderEnemy {
  id: number;
  kind: EnemyKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  hp: number;
  maxHp: number;
  isElite: boolean;
  isBoss: boolean;
  hitFlash: number;
  phase: number;
  burnTimer: number;
  poisonStacks: number;
}

export interface RenderProjectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  radius: number;
  kind: 'bolt' | 'enemy_orb' | 'boss_flame' | 'wisp' | 'chakram' | 'naga_fire';
  color: string;
}

export interface RenderSlash {
  x: number;
  y: number;
  angle: number;
  radius: number;
  arc: number;
  life: number;
  maxLife: number;
  isCrit: boolean;
}

export interface RenderRitualCircle {
  x: number;
  y: number;
  radius: number;
  life: number;
  maxLife: number;
}

export interface RenderLightningBolt {
  x: number;
  y: number;
  radius: number;
  life: number;
  maxLife: number;
  seed: number;
}

export interface RenderGroundPool {
  x: number;
  y: number;
  radius: number;
  life: number;
  maxLife: number;
}

export interface RenderShockwave {
  x: number;
  y: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
}

export interface RenderParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  sparkle?: boolean;
}

export interface RenderFloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

export interface RenderPickup {
  id: number;
  x: number;
  y: number;
  kind: 'xp' | 'gold' | 'heal' | 'chest';
  value: number;
  rarity?: Rarity;
  phase: number;
}

export interface WorldProp {
  x: number;
  y: number;
  kind: 'shrine' | 'banana' | 'stupa' | 'lantern';
  scale: number;
}

export function drawArenaGround(
  ctx: CanvasRenderingContext2D,
  camX: number,
  camY: number,
  viewW: number,
  viewH: number,
  worldSize: number,
  time: number,
  props: WorldProp[]
): void {
  // Deep dark indigo/obsidian temple floor base
  ctx.fillStyle = '#0d0816';
  ctx.fillRect(0, 0, viewW, viewH);

  const tile = 96;
  const startX = Math.floor(camX / tile) * tile;
  const startY = Math.floor(camY / tile) * tile;

  ctx.save();
  ctx.translate(-camX, -camY);

  // Cracked mossy stone flagstones
  for (let x = startX; x < camX + viewW + tile; x += tile) {
    for (let y = startY; y < camY + viewH + tile; y += tile) {
      if (x < -tile || y < -tile || x > worldSize + tile || y > worldSize + tile) continue;
      const hash = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
      ctx.fillStyle = hash > 0.5 ? '#140d21' : '#110b1c';
      ctx.fillRect(x + 2, y + 2, tile - 4, tile - 4);

      ctx.strokeStyle = 'rgba(139, 92, 246, 0.06)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 2, y + 2, tile - 4, tile - 4);

      // Occasional mossy jade crack or carved yantra floor emblem
      if (hash > 0.87) {
        ctx.strokeStyle = 'rgba(45, 212, 191, 0.08)';
        ctx.beginPath();
        ctx.moveTo(x + 18, y + 24);
        ctx.lineTo(x + 48, y + 40);
        ctx.lineTo(x + 68, y + 28);
        ctx.stroke();
      } else if (hash < 0.08) {
        ctx.strokeStyle = 'rgba(225, 29, 72, 0.07)';
        ctx.beginPath();
        ctx.arc(x + tile / 2, y + tile / 2, 22, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  // Outer cursed temple boundary wall
  ctx.strokeStyle = 'rgba(225, 29, 72, 0.45)';
  ctx.lineWidth = 6;
  ctx.strokeRect(24, 24, worldSize - 48, worldSize - 48);
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.18)';
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 36, worldSize - 72, worldSize - 72);

  // Decorative Thai folklore landmarks (spirit shrines, haunted banana trees, lanterns)
  for (const prop of props) {
    if (
      prop.x < camX - 120 ||
      prop.x > camX + viewW + 120 ||
      prop.y < camY - 120 ||
      prop.y > camY + viewH + 120
    ) {
      continue;
    }

    ctx.save();
    ctx.translate(prop.x, prop.y);
    ctx.scale(prop.scale, prop.scale);

    if (prop.kind === 'shrine') {
      // San Phra Phum (Spirit House)
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath();
      ctx.ellipse(0, 18, 28, 11, 0, 0, Math.PI * 2);
      ctx.fill();

      // Pillar
      ctx.fillStyle = '#3b2438';
      ctx.fillRect(-5, -4, 10, 22);
      // House platform
      ctx.fillStyle = '#5c3340';
      ctx.fillRect(-20, -18, 40, 14);
      // Curved Thai gabled roof
      ctx.fillStyle = '#7f1d1d';
      ctx.beginPath();
      ctx.moveTo(-26, -18);
      ctx.lineTo(0, -38);
      ctx.lineTo(26, -18);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // Glowing candle inside shrine
      const flicker = 0.75 + Math.sin(time * 7 + prop.x) * 0.25;
      const grad = ctx.createRadialGradient(0, -10, 2, 0, -10, 34);
      grad.addColorStop(0, `rgba(251, 191, 36, ${0.42 * flicker})`);
      grad.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, -10, 34, 0, Math.PI * 2);
      ctx.fill();
      // Rising ghostly incense wisp
      ctx.strokeStyle = 'rgba(94, 234, 212, 0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      const sway = Math.sin(time * 2 + prop.y) * 6;
      ctx.moveTo(0, -36);
      ctx.quadraticCurveTo(sway, -52, -sway * 0.6, -68);
      ctx.stroke();
    } else if (prop.kind === 'banana') {
      // Haunted Banana Grove Tree
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.beginPath();
      ctx.ellipse(0, 16, 26, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1f2e24';
      ctx.fillRect(-5, -14, 10, 30);
      const sway = Math.sin(time * 1.4 + prop.x) * 0.05;
      ctx.rotate(sway);
      ctx.fillStyle = '#163026';
      for (let i = -2; i <= 2; i++) {
        ctx.save();
        ctx.translate(0, -14);
        ctx.rotate(i * 0.55);
        ctx.beginPath();
        ctx.ellipse(16, 0, 20, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (prop.kind === 'stupa') {
      // Mossy Ruined Chedi
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath();
      ctx.ellipse(0, 16, 24, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#272038';
      ctx.fillRect(-16, 2, 32, 14);
      ctx.beginPath();
      ctx.moveTo(-12, 2);
      ctx.lineTo(0, -32);
      ctx.lineTo(12, 2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    } else {
      // Floating jade spirit lantern post
      const bob = Math.sin(time * 3 + prop.x) * 3;
      const grad = ctx.createRadialGradient(0, -14 + bob, 2, 0, -14 + bob, 44);
      grad.addColorStop(0, 'rgba(45, 212, 191, 0.35)');
      grad.addColorStop(1, 'rgba(45, 212, 191, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, -14 + bob, 44, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#134e4a';
      ctx.strokeStyle = '#5eead4';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-7, -22 + bob, 14, 16, 4);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  ctx.restore();
}

export function drawPlayerChibi(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  weaponClass: WeaponClass,
  facing: number,
  walkPhase: number,
  isMoving: boolean,
  isDashing: boolean,
  hitFlash: number,
  time: number,
  scale = 1
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Squash & stretch walk cycle
  const bob = isMoving ? Math.abs(Math.sin(walkPhase * 8)) * 4.5 : Math.sin(time * 3.5) * 1.6;
  const stretchX = isMoving ? 1 + Math.sin(walkPhase * 16) * 0.07 : 1;
  const stretchY = isMoving ? 1 - Math.sin(walkPhase * 16) * 0.06 : 1;

  // Class Aura Ring underneath feet
  const auraColor =
    weaponClass === 'exorcist'
      ? 'rgba(244, 63, 94, 0.28)'
      : weaponClass === 'hunter'
      ? 'rgba(16, 185, 129, 0.28)'
      : 'rgba(192, 132, 252, 0.32)';
  const auraStroke =
    weaponClass === 'exorcist'
      ? '#fb7185'
      : weaponClass === 'hunter'
      ? '#34d399'
      : '#c084fc';

  const auraGrad = ctx.createRadialGradient(0, 8, 4, 0, 8, 30);
  auraGrad.addColorStop(0, auraColor);
  auraGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = auraGrad;
  ctx.beginPath();
  ctx.arc(0, 8, 30, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(0, 12);
  ctx.scale(1, 0.42);
  ctx.strokeStyle = auraStroke;
  ctx.globalAlpha = 0.45 + Math.sin(time * 4) * 0.15;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.beginPath();
  ctx.ellipse(0, 15, 14, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  if (isDashing) {
    ctx.globalAlpha = 0.72;
  }

  ctx.translate(0, -bob);
  ctx.scale(stretchX, stretchY);

  // Tiny bobbing feet
  const footSwing = isMoving ? Math.sin(walkPhase * 8) * 4 : 0;
  ctx.fillStyle = '#1e1b2e';
  ctx.beginPath();
  ctx.ellipse(-5 + footSwing, 12, 4, 3, 0, 0, Math.PI * 2);
  ctx.ellipse(5 - footSwing, 12, 4, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Chibi Body / Robe (class-themed)
  const robeFill =
    hitFlash > 0
      ? '#ffffff'
      : weaponClass === 'exorcist'
      ? '#4c1d24'
      : weaponClass === 'hunter'
      ? '#16362b'
      : '#3b1d52';
  const robeTrim =
    weaponClass === 'exorcist'
      ? '#f59e0b'
      : weaponClass === 'hunter'
      ? '#34d399'
      : '#e879f9';

  ctx.fillStyle = robeFill;
  ctx.strokeStyle = '#090512';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-10, -2, 20, 15, 6);
  ctx.fill();
  ctx.stroke();

  // Sash / sacred scarf
  ctx.strokeStyle = robeTrim;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-8, 1);
  ctx.lineTo(8, 7);
  ctx.stroke();

  // Oversized Chibi Head
  ctx.fillStyle = hitFlash > 0 ? '#ffffff' : '#fde8d7';
  ctx.strokeStyle = '#090512';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, -14, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hair bangs
  ctx.fillStyle = hitFlash > 0 ? '#ffffff' : '#1b1429';
  ctx.beginPath();
  ctx.arc(0, -17, 15.2, Math.PI * 1.02, Math.PI * 1.98);
  ctx.lineTo(13, -12);
  ctx.lineTo(7, -17);
  ctx.lineTo(0, -12);
  ctx.lineTo(-7, -17);
  ctx.lineTo(-13, -12);
  ctx.closePath();
  ctx.fill();

  // Expressive glowing chibi eyes (shifted slightly toward facing direction)
  const dirX = Math.cos(facing) * 2.4;
  const dirY = Math.sin(facing) * 1.2;
  const eyeGlow =
    weaponClass === 'exorcist'
      ? '#fda4af'
      : weaponClass === 'hunter'
      ? '#6ee7b7'
      : '#e9d5ff';

  ctx.fillStyle = '#090512';
  ctx.beginPath();
  ctx.ellipse(-5 + dirX, -12 + dirY, 2.8, 3.4, 0, 0, Math.PI * 2);
  ctx.ellipse(5 + dirX, -12 + dirY, 2.8, 3.4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Glowing irises + cute white specular dot
  ctx.fillStyle = eyeGlow;
  ctx.beginPath();
  ctx.arc(-5 + dirX, -11.4 + dirY, 1.5, 0, Math.PI * 2);
  ctx.arc(5 + dirX, -11.4 + dirY, 1.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-5.8 + dirX, -13.2 + dirY, 0.9, 0, Math.PI * 2);
  ctx.arc(4.2 + dirX, -13.2 + dirY, 0.9, 0, Math.PI * 2);
  ctx.fill();

  // Soft chibi cheek blush
  ctx.fillStyle = 'rgba(244, 63, 94, 0.25)';
  ctx.beginPath();
  ctx.ellipse(-9 + dirX * 0.5, -9 + dirY, 2.5, 1.4, 0, 0, Math.PI * 2);
  ctx.ellipse(9 + dirX * 0.5, -9 + dirY, 2.5, 1.4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Class-specific Headpiece
  if (weaponClass === 'exorcist') {
    // Red Sak Yant headband with trailing ribbon
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-14, -20);
    ctx.quadraticCurveTo(0, -23, 14, -20);
    ctx.stroke();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(0, -21.5, 2.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (weaponClass === 'hunter') {
    // Wide Thai Ngob Bamboo Hat
    ctx.fillStyle = '#785a32';
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-21, -21);
    ctx.quadraticCurveTo(0, -37, 21, -21);
    ctx.quadraticCurveTo(0, -17, -21, -21);
    ctx.fill();
    ctx.stroke();
  } else {
    // Golden Chada Crown Spire
    ctx.fillStyle = '#f59e0b';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-9, -25);
    ctx.lineTo(0, -40);
    ctx.lineTo(9, -25);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#5eead4';
    ctx.beginPath();
    ctx.arc(0, -28, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Held Weapon rotated toward facing angle
  ctx.save();
  ctx.translate(Math.cos(facing) * 14, 2 + Math.sin(facing) * 8);
  ctx.rotate(facing);

  if (weaponClass === 'exorcist') {
    // Meed Mor glowing ceremonial dagger
    ctx.fillStyle = '#92400e';
    ctx.fillRect(-5, -2, 7, 4);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(1, -4, 3, 8);
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(4, -3);
    ctx.quadraticCurveTo(14, -4, 19, 0);
    ctx.quadraticCurveTo(13, 4, 4, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (weaponClass === 'hunter') {
    // Thanu Cursed Crossbow
    ctx.fillStyle = '#573720';
    ctx.fillRect(-4, -2, 16, 4);
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(6, 0, 10, -1.1, 1.1);
    ctx.stroke();
    ctx.strokeStyle = '#a7f3d0';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.lineTo(17, 0);
    ctx.stroke();
  } else {
    // Khampee Floating Grimoire + Jade Incense Flame
    const floatY = Math.sin(time * 5) * 2.5;
    ctx.translate(2, floatY);
    ctx.fillStyle = '#581c87';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-5, -6, 12, 12, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#5eead4';
    ctx.beginPath();
    ctx.arc(1, 0, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
  ctx.restore();
}

export function drawEnemyChibi(
  ctx: CanvasRenderingContext2D,
  e: RenderEnemy,
  time: number
): void {
  ctx.save();
  ctx.translate(e.x, e.y);

  const flash = e.hitFlash > 0;
  const hover = Math.sin(time * 5 + e.phase) * 3.5;

  // Elite / Boss Aura Ring
  if (e.isBoss || e.isElite) {
    ctx.save();
    ctx.translate(0, e.radius * 0.7);
    ctx.scale(1, 0.4);
    ctx.strokeStyle = e.isBoss ? '#ef4444' : '#c084fc';
    ctx.lineWidth = e.isBoss ? 3 : 2;
    ctx.globalAlpha = 0.65 + Math.sin(time * 6) * 0.2;
    ctx.beginPath();
    ctx.arc(0, 0, e.radius * 1.25, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.ellipse(0, e.radius * 0.72, e.radius * 0.85, e.radius * 0.34, 0, 0, Math.PI * 2);
  ctx.fill();

  const s = e.isElite && !e.isBoss ? 1.28 : 1;
  ctx.scale(s, s);

  if (e.kind === 'phi_tai_hong') {
    // Wandering white-shroud chibi spirit
    ctx.translate(0, hover - 4);
    ctx.fillStyle = flash ? '#ffffff' : '#cbd5e1';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -6, 12, Math.PI, 0);
    ctx.lineTo(12, 10);
    ctx.lineTo(6, 6);
    ctx.lineTo(0, 12);
    ctx.lineTo(-6, 6);
    ctx.lineTo(-12, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing jade hollow eyes
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-4.2, -5, 2.4, 0, Math.PI * 2);
    ctx.arc(4.2, -5, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5eead4';
    ctx.beginPath();
    ctx.arc(-4.2, -5, 1.1, 0, Math.PI * 2);
    ctx.arc(4.2, -5, 1.1, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.kind === 'kuman_thong') {
    // Cursed Golden Topknot Doll
    const hop = Math.abs(Math.sin(time * 8 + e.phase)) * 4;
    ctx.translate(0, -hop);
    // Body + red loincloth
    ctx.fillStyle = flash ? '#ffffff' : '#b45309';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-7, 0, 14, 10, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-7, 5, 14, 4);
    // Big chibi head
    ctx.fillStyle = flash ? '#ffffff' : '#eab308';
    ctx.beginPath();
    ctx.arc(0, -9, 11.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Traditional Juk topknot
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.arc(0, -21, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, -19, 4.5, 0, Math.PI);
    ctx.stroke();
    // Mischievous amber eyes
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(-4, -9, 2.1, 0, Math.PI * 2);
    ctx.arc(4, -9, 2.1, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.kind === 'phi_pop') {
    // Fast Lunging Crimson Ghoul
    const lunge = Math.sin(time * 12 + e.phase) * 3;
    ctx.translate(lunge * 0.5, -Math.abs(lunge));
    ctx.fillStyle = flash ? '#ffffff' : '#4c1d3d';
    ctx.strokeStyle = '#090512';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 3, 10, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Wild hair + head
    ctx.fillStyle = flash ? '#ffffff' : '#9d174d';
    ctx.beginPath();
    ctx.arc(0, -9, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Feral glowing red eyes
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.moveTo(-7, -11);
    ctx.lineTo(-2, -8);
    ctx.lineTo(-6, -6);
    ctx.closePath();
    ctx.moveTo(7, -11);
    ctx.lineTo(2, -8);
    ctx.lineTo(6, -6);
    ctx.closePath();
    ctx.fill();
    // Tiny cute fangs
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-3, -3);
    ctx.lineTo(-2, 0);
    ctx.lineTo(-1, -3);
    ctx.moveTo(1, -3);
    ctx.lineTo(2, 0);
    ctx.lineTo(3, -3);
    ctx.fill();
  } else if (e.kind === 'krasue') {
    // Iconic Floating Glowing Chibi Head + Spectral Trailing Wisps
    ctx.translate(0, hover - 8);
    const glow = ctx.createRadialGradient(0, 2, 4, 0, 4, 28);
    glow.addColorStop(0, 'rgba(45, 212, 191, 0.45)');
    glow.addColorStop(0.6, 'rgba(225, 29, 72, 0.2)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 4, 28, 0, Math.PI * 2);
    ctx.fill();

    // Stylized glowing spectral trailing tendrils beneath neck
    ctx.strokeStyle = flash ? '#ffffff' : '#fb7185';
    ctx.lineWidth = 2.6;
    for (let i = -1; i <= 1; i++) {
      const sway = Math.sin(time * 7 + e.phase + i) * 5;
      ctx.beginPath();
      ctx.moveTo(i * 4, 5);
      ctx.quadraticCurveTo(i * 5 + sway, 15, i * 3 - sway * 0.5, 22);
      ctx.stroke();
    }
    ctx.fillStyle = '#2dd4bf';
    ctx.beginPath();
    ctx.arc(0, 12, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Flowing dark hair behind chibi head
    ctx.fillStyle = '#140c24';
    ctx.beginPath();
    ctx.arc(0, -4, 15, 0, Math.PI * 2);
    ctx.fill();

    // Pale luminous chibi face
    ctx.fillStyle = flash ? '#ffffff' : '#e2f8f5';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -4, 12.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing jade-crimson eyes
    ctx.fillStyle = '#090512';
    ctx.beginPath();
    ctx.arc(-4.5, -5, 2.8, 0, Math.PI * 2);
    ctx.arc(4.5, -5, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5eead4';
    ctx.beginPath();
    ctx.arc(-4.5, -5, 1.4, 0, Math.PI * 2);
    ctx.arc(4.5, -5, 1.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.kind === 'preta') {
    // Mini-Boss 1: Giant Towering Slender Chibi Preta
    const sway = Math.sin(time * 3 + e.phase) * 3;
    ctx.translate(sway, -10);
    // Elongated arms
    ctx.strokeStyle = flash ? '#ffffff' : '#312e47';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, -4);
    ctx.lineTo(-34, 14);
    ctx.moveTo(14, -4);
    ctx.lineTo(34, 14);
    ctx.stroke();

    // Tall thin torso with bloated belly
    ctx.fillStyle = flash ? '#ffffff' : '#3b3354';
    ctx.strokeStyle = '#090512';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 6, 20, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Giant chibi head
    ctx.fillStyle = flash ? '#ffffff' : '#584e78';
    ctx.beginPath();
    ctx.arc(0, -28, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing starving eyes + pinhole mouth
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(-8, -30, 4.5, 0, Math.PI * 2);
    ctx.arc(8, -30, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#090512';
    ctx.beginPath();
    ctx.arc(0, -19, 2.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.kind === 'maenak') {
    // Mini-Boss 2: Mae Nak Wraith Bride
    ctx.translate(0, hover - 8);
    // Long sweeping phantom hair & dress
    ctx.fillStyle = flash ? '#ffffff' : '#1e1b2e';
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-24, -18);
    ctx.lineTo(-30, 32);
    ctx.lineTo(30, 32);
    ctx.lineTo(24, -18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Traditional Thai Sabai sash
    ctx.fillStyle = '#7e22ce';
    ctx.beginPath();
    ctx.moveTo(-16, -4);
    ctx.lineTo(18, 16);
    ctx.lineTo(12, 24);
    ctx.lineTo(-18, 4);
    ctx.closePath();
    ctx.fill();

    // Chibi Head
    ctx.fillStyle = flash ? '#ffffff' : '#f1f5f9';
    ctx.strokeStyle = '#090512';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, -20, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing lavender/crimson wraith eyes
    ctx.fillStyle = '#e879f9';
    ctx.beginPath();
    ctx.arc(-7, -20, 4, 0, Math.PI * 2);
    ctx.arc(7, -20, 4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Final Boss: Phaya Yom (Cursed Thai Guardian / Lord of Death)
    ctx.translate(0, hover - 10);
    // Rotating crimson-gold dharma halo behind boss
    ctx.save();
    ctx.translate(0, -12);
    ctx.rotate(time * 0.9);
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.75)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 42, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 36, Math.sin(a) * 36);
      ctx.lineTo(Math.cos(a) * 48, Math.sin(a) * 48);
      ctx.stroke();
    }
    ctx.restore();

    // Armored Yaksha Body
    ctx.fillStyle = flash ? '#ffffff' : '#7f1d1d';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(-24, -4, 48, 34, 12);
    ctx.fill();
    ctx.stroke();

    // Giant Chibi Yaksha Head
    ctx.fillStyle = flash ? '#ffffff' : '#991b1b';
    ctx.strokeStyle = '#090512';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, -24, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tall Golden Crown (Chada)
    ctx.fillStyle = '#f59e0b';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-18, -40);
    ctx.lineTo(0, -68);
    ctx.lineTo(18, -40);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Blazing eyes & golden tusks
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(-9, -25, 4.6, 0, Math.PI * 2);
    ctx.arc(9, -25, 4.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-10, -14);
    ctx.lineTo(-14, -22);
    ctx.lineTo(-6, -15);
    ctx.moveTo(10, -14);
    ctx.lineTo(14, -22);
    ctx.lineTo(6, -15);
    ctx.fill();
  }

  // Burn / Poison status glow indicators
  if (e.burnTimer > 0) {
    ctx.fillStyle = 'rgba(251, 146, 60, 0.75)';
    ctx.beginPath();
    ctx.arc(0, -e.radius - 6, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (e.poisonStacks > 0) {
    ctx.fillStyle = 'rgba(52, 211, 153, 0.8)';
    ctx.beginPath();
    ctx.arc(8, -e.radius - 6, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // HP Bar for damaged non-boss enemies & elites
  if (!e.isBoss && e.hp < e.maxHp) {
    const bw = e.isElite ? 40 : 26;
    const bh = e.isElite ? 5 : 3.5;
    const bx = e.x - bw / 2;
    const by = e.y - e.radius * (e.isElite ? 1.55 : 1.35) - 10;
    ctx.fillStyle = 'rgba(9, 5, 18, 0.85)';
    ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
    ctx.fillStyle = e.isElite ? '#c084fc' : '#f43f5e';
    ctx.fillRect(bx, by, bw * Math.max(0, e.hp / e.maxHp), bh);
  }
}

export function drawPickup(
  ctx: CanvasRenderingContext2D,
  p: RenderPickup,
  time: number
): void {
  const bob = Math.sin(time * 5 + p.phase) * 3;
  ctx.save();
  ctx.translate(p.x, p.y + bob);

  if (p.kind === 'xp') {
    const grad = ctx.createRadialGradient(0, 0, 1, 0, 0, 10);
    grad.addColorStop(0, '#99f6e4');
    grad.addColorStop(0.55, '#14b8a6');
    grad.addColorStop(1, 'rgba(20, 184, 166, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.kind === 'gold') {
    ctx.fillStyle = '#f59e0b';
    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (p.kind === 'heal') {
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-1.4, -4, 2.8, 8);
    ctx.fillRect(-4, -1.4, 8, 2.8);
  } else {
    // Equipment Relic Chest with rarity beacon
    const hex = p.rarity ? RARITY_COLORS[p.rarity].hex : '#38bdf8';
    const pulse = 0.65 + Math.sin(time * 6) * 0.35;

    // Vertical rarity light pillar for Epic / Legendary
    if (p.rarity === 'epic' || p.rarity === 'legendary') {
      const pillarGrad = ctx.createLinearGradient(0, 4, 0, -76);
      pillarGrad.addColorStop(0, hex);
      pillarGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.45 * pulse;
      ctx.fillStyle = pillarGrad;
      ctx.fillRect(-7, -76, 14, 80);
      ctx.globalAlpha = 1;
    }

    const aura = ctx.createRadialGradient(0, 0, 2, 0, 0, 24);
    aura.addColorStop(0, hex);
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.fillStyle = '#2e1a12';
    ctx.strokeStyle = hex;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-11, -8, 22, 16, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = hex;
    ctx.fillRect(-11, -1, 22, 3);
    ctx.fillRect(-3, -3, 6, 7);
  }

  ctx.restore();
}

export function drawGroundPools(
  ctx: CanvasRenderingContext2D,
  pools: RenderGroundPool[],
  time: number
): void {
  for (const pool of pools) {
    const fade = Math.min(1, pool.life * 1.4, (pool.maxLife - pool.life) * 4 + 0.25);
    ctx.save();
    ctx.translate(pool.x, pool.y);
    ctx.globalAlpha = 0.65 * fade;

    const grad = ctx.createRadialGradient(0, 0, pool.radius * 0.12, 0, 0, pool.radius);
    grad.addColorStop(0, 'rgba(56, 189, 248, 0.42)');
    grad.addColorStop(0.65, 'rgba(45, 212, 191, 0.28)');
    grad.addColorStop(1, 'rgba(14, 165, 233, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, pool.radius, 0, Math.PI * 2);
    ctx.fill();

    // Animated blessed water ripples
    const ripple = (time * 1.2 + pool.x * 0.01) % 1;
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.7)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, pool.radius * (0.35 + ripple * 0.58), 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, pool.radius * 0.94, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }
}

export function drawCombatEffects(
  ctx: CanvasRenderingContext2D,
  slashes: RenderSlash[],
  rituals: RenderRitualCircle[],
  projectiles: RenderProjectile[],
  orbitLanterns: { x: number; y: number }[],
  particles: RenderParticle[],
  floatingTexts: RenderFloatingText[],
  time: number,
  lightningBolts: RenderLightningBolt[] = [],
  shockwaves: RenderShockwave[] = []
): void {
  // Ritual AoE Circles (Medium class)
  for (const rc of rituals) {
    const t = rc.life / rc.maxLife;
    ctx.save();
    ctx.translate(rc.x, rc.y);
    ctx.globalAlpha = Math.min(1, t * 2) * 0.6;
    const grad = ctx.createRadialGradient(0, 0, rc.radius * 0.2, 0, 0, rc.radius);
    grad.addColorStop(0, 'rgba(192, 132, 252, 0.25)');
    grad.addColorStop(0.75, 'rgba(45, 212, 191, 0.22)');
    grad.addColorStop(1, 'rgba(45, 212, 191, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, rc.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(time * 1.4);
    ctx.strokeStyle = '#5eead4';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, rc.radius * 0.92, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Sai Sin Expanding Shockwaves
  for (const sw of shockwaves) {
    const progress = 1 - sw.life / sw.maxLife;
    const currR = 18 + (sw.maxRadius - 18) * progress;
    const alpha = Math.max(0, 1 - progress);
    ctx.save();
    ctx.translate(sw.x, sw.y);
    ctx.globalAlpha = alpha * 0.9;
    ctx.strokeStyle = sw.color;
    ctx.lineWidth = 6 * (1 - progress * 0.55);
    ctx.beginPath();
    ctx.arc(0, 0, currR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, currR * 0.92, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Orbiting Jade Spirit Lanterns (Medium class)
  for (const orb of orbitLanterns) {
    ctx.save();
    ctx.translate(orb.x, orb.y);
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 22);
    glow.addColorStop(0, 'rgba(94, 234, 212, 0.85)');
    glow.addColorStop(1, 'rgba(168, 85, 247, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0f766e';
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-6, -8, 12, 16, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Crescent Melee Slashes (Exorcist class)
  for (const sl of slashes) {
    const t = sl.life / sl.maxLife;
    ctx.save();
    ctx.translate(sl.x, sl.y);
    ctx.rotate(sl.angle);
    ctx.globalAlpha = t;
    ctx.strokeStyle = sl.isCrit ? '#fbbf24' : '#fb7185';
    ctx.lineWidth = sl.isCrit ? 12 * t : 9 * t;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, sl.radius, -sl.arc / 2, sl.arc / 2);
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3 * t;
    ctx.beginPath();
    ctx.arc(0, 0, sl.radius - 2, -sl.arc / 2.2, sl.arc / 2.2);
    ctx.stroke();
    ctx.restore();
  }

  // Sacred Thunderclap Lightning Bolts
  for (const lb of lightningBolts) {
    const t = lb.life / lb.maxLife;
    ctx.save();
    ctx.globalAlpha = Math.min(1, t * 1.6);

    // Impact ring on ground
    const grad = ctx.createRadialGradient(lb.x, lb.y, 4, lb.x, lb.y, lb.radius);
    grad.addColorStop(0, 'rgba(254, 240, 138, 0.75)');
    grad.addColorStop(0.55, 'rgba(45, 212, 191, 0.35)');
    grad.addColorStop(1, 'rgba(45, 212, 191, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(lb.x, lb.y, lb.radius, 0, Math.PI * 2);
    ctx.fill();

    // Jagged golden bolt descending from sky
    const segments = 6;
    const topY = lb.y - 230;
    const pts: { x: number; y: number }[] = [{ x: lb.x, y: topY }];
    for (let s = 1; s < segments; s++) {
      const frac = s / segments;
      const jitter = Math.sin(lb.seed * 13.7 + s * 4.9) * 18;
      pts.push({ x: lb.x + jitter, y: topY + frac * 230 });
    }
    pts.push({ x: lb.x, y: lb.y });

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 6 * t + 2;
    ctx.beginPath();
    pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.stroke();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5 * t + 1;
    ctx.beginPath();
    pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.stroke();
    ctx.restore();
  }

  // Projectiles
  for (const pr of projectiles) {
    ctx.save();
    ctx.translate(pr.x, pr.y);
    if (pr.kind === 'bolt') {
      ctx.rotate(pr.angle);
      ctx.strokeStyle = '#a7f3d0';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-12, 0);
      ctx.lineTo(10, 0);
      ctx.stroke();
      ctx.fillStyle = '#34d399';
      ctx.beginPath();
      ctx.moveTo(13, 0);
      ctx.lineTo(5, -4);
      ctx.lineTo(5, 4);
      ctx.closePath();
      ctx.fill();
    } else if (pr.kind === 'chakram') {
      ctx.rotate(time * 16);
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, pr.radius * 1.9);
      glow.addColorStop(0, 'rgba(251, 191, 36, 0.75)');
      glow.addColorStop(0.6, 'rgba(244, 63, 94, 0.35)');
      glow.addColorStop(1, 'rgba(244, 63, 94, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, pr.radius * 1.9, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, pr.radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#fb7185';
      for (let b = 0; b < 4; b++) {
        const a = (b * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (pr.radius - 2), Math.sin(a) * (pr.radius - 2));
        ctx.lineTo(Math.cos(a + 0.35) * (pr.radius + 6), Math.sin(a + 0.35) * (pr.radius + 6));
        ctx.lineTo(Math.cos(a + 0.65) * (pr.radius - 2), Math.sin(a + 0.65) * (pr.radius - 2));
        ctx.closePath();
        ctx.fill();
      }
    } else if (pr.kind === 'wisp') {
      ctx.rotate(pr.angle);
      const grad = ctx.createRadialGradient(0, 0, 1, 0, 0, pr.radius * 2.2);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.4, '#5eead4');
      grad.addColorStop(1, 'rgba(45, 212, 191, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, pr.radius * 2.2, 0, Math.PI * 2);
      ctx.fill();

      // Ghostly tail
      ctx.fillStyle = 'rgba(94, 234, 212, 0.65)';
      ctx.beginPath();
      ctx.moveTo(0, -pr.radius * 0.7);
      ctx.lineTo(-pr.radius * 2.3, 0);
      ctx.lineTo(0, pr.radius * 0.7);
      ctx.closePath();
      ctx.fill();
    } else if (pr.kind === 'naga_fire') {
      ctx.rotate(pr.angle);
      const grad = ctx.createRadialGradient(0, 0, 1, 0, 0, pr.radius * 2.3);
      grad.addColorStop(0, '#fef08a');
      grad.addColorStop(0.45, '#f97316');
      grad.addColorStop(0.75, '#dc2626');
      grad.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, pr.radius * 2.3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.rotate(pr.angle);
      const grad = ctx.createRadialGradient(0, 0, 1, 0, 0, pr.radius * 2);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.45, pr.color);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, pr.radius * 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Particles & Crit Sparkles
  for (const pt of particles) {
    const a = Math.max(0, pt.life / pt.maxLife);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = pt.color;
    ctx.translate(pt.x, pt.y);
    if (pt.sparkle) {
      const r = pt.size * a;
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.8);
      ctx.lineTo(r * 0.5, -r * 0.5);
      ctx.lineTo(r * 1.8, 0);
      ctx.lineTo(r * 0.5, r * 0.5);
      ctx.lineTo(0, r * 1.8);
      ctx.lineTo(-r * 0.5, r * 0.5);
      ctx.lineTo(-r * 1.8, 0);
      ctx.lineTo(-r * 0.5, -r * 0.5);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, pt.size * a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Floating Damage Numbers
  for (const ft of floatingTexts) {
    const a = Math.min(1, (ft.life / ft.maxLife) * 1.4);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.font = `700 ${ft.size}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(9, 5, 18, 0.9)';
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }
}
