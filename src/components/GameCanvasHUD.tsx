import React, { useEffect, useRef, useState } from 'react';
import {
  Backpack,
  Coins,
  Crown,
  Disc,
  Droplets,
  Flame,
  Maximize,
  Minimize,
  Orbit,
  Pause,
  Play,
  Skull,
  Sparkles,
  Volume2,
  VolumeX,
  Wind,
  Zap,
} from 'lucide-react';
import {
  formatItemName,
  getClassLabel,
  getRarityLabel,
  t,
} from '../data/i18n';
import { RARITY_COLORS } from '../data/loot';
import { GameEngine } from '../engine/GameEngine';
import { soundEngine } from '../services/audio';
import {
  isFullscreenActive,
  requestImmersiveFullscreen,
  toggleImmersiveFullscreen,
} from '../services/fullscreen';
import {
  ComputedHeroStats,
  EquippedGear,
  Language,
  RunHudState,
  RunResult,
  TraitCard,
} from '../types/game';

function renderSkillIcon(skillId: string, className = 'h-3.5 w-3.5') {
  switch (skillId) {
    case 'skill_lightning':
      return <Zap className={`${className} text-amber-300`} />;
    case 'skill_holywater':
      return <Droplets className={`${className} text-sky-300`} />;
    case 'skill_wisps':
      return <Sparkles className={`${className} text-teal-300`} />;
    case 'skill_chakram':
      return <Disc className={`${className} text-rose-300`} />;
    case 'skill_naga':
      return <Flame className={`${className} text-orange-400`} />;
    case 'skill_saisin':
      return <Orbit className={`${className} text-yellow-300`} />;
    default:
      return <Sparkles className={`${className} text-purple-300`} />;
  }
}

interface GameCanvasHUDProps {
  lang: Language;
  onToggleLang: () => void;
  heroStats: ComputedHeroStats;
  equippedAtStart: EquippedGear;
  onFinishRun: (result: RunResult) => void;
}

function formatClock(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const GameCanvasHUD: React.FC<GameCanvasHUDProps> = ({
  lang,
  onToggleLang,
  heroStats,
  equippedAtStart,
  onFinishRun,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);

  const [hud, setHud] = useState<RunHudState>({
    hp: heroStats.maxHp,
    maxHp: heroStats.maxHp,
    xp: 0,
    xpToNext: 30,
    level: 1,
    elapsedSec: 0,
    targetSec: 900,
    kills: 0,
    goldEarned: 0,
    lootCount: 0,
    recentLoot: null,
    dashCooldownRatio: 0,
    weaponClass: heroStats.weaponClass,
    bossActive: null,
    bannerAlert: null,
    revivalsLeft: heroStats.revivals,
    activeSkills: [],
  });

  const [levelChoices, setLevelChoices] = useState<TraitCard[] | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [runResult, setRunResult] = useState<RunResult | null>(null);
  const [muted, setMuted] = useState(soundEngine.isMuted());
  const [fullscreen, setFullscreen] = useState(isFullscreenActive());

  useEffect(() => {
    const onFsChange = () => setFullscreen(isFullscreenActive());
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new GameEngine(canvas, heroStats, equippedAtStart, {
      onHudUpdate: (nextHud) => setHud(nextHud),
      onLevelUpChoices: (cards) => setLevelChoices(cards),
      onRunEnd: (result) => setRunResult(result),
    });

    engineRef.current = engine;
    engine.start();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        setIsPaused((prev) => {
          const next = !prev;
          engine.setPaused(next);
          return next;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      engine.destroy();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTogglePause = () => {
    if (levelChoices || runResult) return;
    soundEngine.playClick();
    setIsPaused((prev) => {
      const next = !prev;
      engineRef.current?.setPaused(next);
      return next;
    });
  };

  const handleSelectTrait = (card: TraitCard) => {
    soundEngine.playClick();
    setLevelChoices(null);
    engineRef.current?.applyTraitChoice(card.id);
  };

  const handleDash = () => {
    engineRef.current?.triggerDash();
  };

  const hpPct = Math.max(0, Math.min(100, (hud.hp / Math.max(1, hud.maxHp)) * 100));
  const xpPct = Math.max(0, Math.min(100, (hud.xp / Math.max(1, hud.xpToNext)) * 100));

  const dashRadius = 24;
  const dashCircumference = 2 * Math.PI * dashRadius;
  const dashOffset = dashCircumference * (1 - hud.dashCooldownRatio);

  return (
    <div
      className="relative h-full w-full overflow-hidden bg-[#0b0714] select-none"
      onPointerDown={() => {
        if (!fullscreen && window.matchMedia('(pointer: coarse)').matches) {
          void requestImmersiveFullscreen().then(setFullscreen);
        }
      }}
    >
      {/* 60 FPS HTML5 Canvas — fills 100% edge-to-edge including behind camera cutout */}
      <canvas ref={canvasRef} className="block h-full w-full touch-none" />

      {/* Full-Width Slim XP Bar Pinned to Top Edge */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-30 h-1.5 bg-black/75">
        <div
          className="h-full bg-teal-400 transition-all duration-150"
          style={{ width: `${xpPct}%` }}
        />
      </div>

      {/* Slim, High-Contrast Top HUD Strip (safe-area inset for camera cutouts) */}
      <div className="safe-inset-x safe-inset-top pointer-events-none fixed inset-x-0 z-20 flex flex-col gap-1">
        <div className="flex items-start justify-between gap-2">
          {/* Left: Compact HP Bar + Level + Unlocked Active Skills */}
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2 rounded-md bg-black/60 px-2 py-1 backdrop-blur-sm">
              <span className="font-mono-num text-xs font-bold text-teal-300">
                {t(lang, 'hudLevel')}.{hud.level}
              </span>
              <div className="relative h-3.5 w-28 overflow-hidden rounded bg-slate-900/90 ring-1 ring-white/15 sm:w-40">
                <div
                  className="h-full bg-rose-600 transition-all duration-100"
                  style={{ width: `${hpPct}%` }}
                />
                <span className="font-mono-num absolute inset-0 flex items-center justify-center text-[11px] font-bold text-white drop-shadow">
                  {hud.hp}/{hud.maxHp}
                </span>
              </div>
              {hud.revivalsLeft > 0 && (
                <span className="font-mono-num text-[11px] font-semibold text-amber-300">
                  +{hud.revivalsLeft}
                </span>
              )}
            </div>

            {hud.activeSkills.length > 0 && (
              <div className="flex items-center gap-1">
                {hud.activeSkills.map((sk) => (
                  <div
                    key={sk.id}
                    className="flex items-center gap-1 rounded bg-black/65 px-1.5 py-0.5 ring-1 ring-purple-400/40 backdrop-blur-sm"
                  >
                    {renderSkillIcon(sk.id, 'h-3 w-3')}
                    <span className="font-mono-num text-[10px] font-bold text-slate-100">
                      {sk.rank}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Center: Compact 15:00 Clock */}
          <div className="flex items-center gap-2 rounded-md bg-black/60 px-2.5 py-1 backdrop-blur-sm">
            <span className="font-mono-num text-sm font-bold tracking-wide text-white">
              {formatClock(hud.elapsedSec)}
            </span>
            <span className="hidden text-xs text-slate-300 md:inline">
              · {getClassLabel(lang, hud.weaponClass)}
            </span>
          </div>

          {/* Right: Kills, Gold, Bag & Pause */}
          <div className="flex items-center gap-1.5">
            <div className="font-mono-num flex items-center gap-2.5 rounded-md bg-black/60 px-2.5 py-1 text-xs font-semibold backdrop-blur-sm">
              <span className="flex items-center gap-1 text-slate-100">
                <Skull className="h-3.5 w-3.5 text-rose-400" />
                {hud.kills}
              </span>
              <span className="flex items-center gap-1 text-amber-300">
                <Coins className="h-3.5 w-3.5 text-amber-400" />
                {hud.goldEarned}
              </span>
              <span className="flex items-center gap-1 text-purple-300">
                <Backpack className="h-3.5 w-3.5 text-purple-400" />
                {hud.lootCount}
              </span>
            </div>

            <button
              type="button"
              onClick={handleTogglePause}
              aria-label={t(lang, 'hudPause')}
              className="pointer-events-auto flex h-8 w-8 items-center justify-center rounded-md border border-white/20 bg-black/65 text-white transition hover:bg-white/15"
            >
              <Pause className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Compact Boss HP Bar */}
        {hud.bossActive && (
          <div className="mx-auto w-full max-w-md rounded-md bg-black/70 px-2.5 py-1 ring-1 ring-rose-500/50 backdrop-blur-sm">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="flex items-center gap-1.5 truncate text-rose-200">
                <Crown className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                {t(lang, hud.bossActive.nameKey)}
              </span>
              <span className="font-mono-num shrink-0 text-rose-300">
                {hud.bossActive.hp} / {hud.bossActive.maxHp}
              </span>
            </div>
            <div className="mt-0.5 h-2 w-full overflow-hidden rounded-sm bg-black/80">
              <div
                className={`h-full transition-all duration-100 ${
                  hud.bossActive.isFinal ? 'bg-amber-500' : 'bg-rose-600'
                }`}
                style={{
                  width: `${Math.max(
                    0,
                    Math.min(100, (hud.bossActive.hp / Math.max(1, hud.bossActive.maxHp)) * 100)
                  )}%`,
                }}
              />
            </div>
          </div>
        )}

        {/* Slim Event Banner Alert */}
        {hud.bannerAlert && (
          <div
            className={`mx-auto rounded-md px-3 py-1 text-center backdrop-blur-sm ${
              hud.bannerAlert.tone === 'legendary'
                ? 'bg-amber-950/85 text-amber-200 ring-1 ring-amber-400/70'
                : hud.bannerAlert.tone === 'boss'
                ? 'bg-rose-950/85 text-rose-100 ring-1 ring-rose-500/70'
                : 'bg-purple-950/85 text-purple-100 ring-1 ring-purple-400/70'
            }`}
          >
            <span className="font-display text-xs font-bold tracking-wider">
              {t(lang, hud.bannerAlert.textKey)}
            </span>
            {hud.bannerAlert.subKey && (
              <span className="ml-2 text-xs text-slate-200">
                · {t(lang, hud.bannerAlert.subKey)}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Recent Loot Toast (Top-Right below Pause, never blocks bottom-left joystick) */}
      {hud.recentLoot && (
        <div
          className={`pointer-events-none fixed top-12 right-3 z-20 max-w-[220px] rounded-md border px-2.5 py-1.5 backdrop-blur-sm ${
            RARITY_COLORS[hud.recentLoot.item.rarity].border
          } bg-black/80`}
        >
          <div className="flex items-center gap-1 text-[11px] text-slate-300">
            <Sparkles className="h-3 w-3 text-amber-300" />
            <span>{getRarityLabel(lang, hud.recentLoot.item.rarity)}</span>
          </div>
          <div
            className={`truncate text-xs font-bold ${RARITY_COLORS[hud.recentLoot.item.rarity].text}`}
          >
            {formatItemName(lang, hud.recentLoot.item.nameKey, hud.recentLoot.item.prefixKey)}
          </div>
        </div>
      )}

      {/* Compact Bottom-Right Dash Button with Cooldown Ring (safe-area inset) */}
      <button
        type="button"
        onPointerDown={(e) => {
          e.preventDefault();
          handleDash();
        }}
        disabled={hud.dashCooldownRatio > 0}
        className="safe-dash-pos fixed z-20 flex h-13 w-13 touch-manipulation items-center justify-center rounded-full bg-black/60 text-teal-200 shadow-lg backdrop-blur-sm active:scale-95 sm:h-14 sm:w-14"
        aria-label={t(lang, 'hudDash')}
      >
        <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 60 60">
          <circle
            cx="30"
            cy="30"
            r={dashRadius}
            fill="none"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="3.5"
          />
          <circle
            cx="30"
            cy="30"
            r={dashRadius}
            fill="none"
            stroke={hud.dashCooldownRatio > 0 ? '#64748b' : '#2dd4bf'}
            strokeWidth="3.5"
            strokeDasharray={dashCircumference}
            strokeDashoffset={hud.dashCooldownRatio > 0 ? dashOffset : 0}
            strokeLinecap="round"
          />
        </svg>
        <div className="flex flex-col items-center">
          <Wind className="h-4 w-4" />
          <span className="text-[10px] font-bold">{t(lang, 'hudDash')}</span>
        </div>
      </button>

      {/* Level-Up 3-Card Trait Modal */}
      {levelChoices && !runResult && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm">
          <div className="dark-scroll max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-teal-400/45 bg-[#110a1e] p-4 shadow-2xl">
            <div className="text-center">
              <h2 className="font-display text-lg font-bold text-teal-200 sm:text-xl">
                {t(lang, 'levelUpTitle')} · {t(lang, 'hudLevel')} {hud.level}
              </h2>
              <p className="mt-0.5 text-xs text-slate-300">{t(lang, 'levelUpSub')}</p>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2.5">
              {levelChoices.map((card) => {
                const isSkill = card.category === 'skill';
                const isClass = card.category === 'class';
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => handleSelectTrait(card)}
                    className={`flex flex-col justify-between rounded-lg border p-3 text-left transition hover:-translate-y-0.5 ${
                      isSkill
                        ? 'border-purple-400/70 bg-purple-950/45 hover:border-purple-300'
                        : isClass
                        ? 'border-amber-400/60 bg-amber-950/35 hover:border-amber-300'
                        : 'border-teal-400/40 bg-white/[0.04] hover:border-teal-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs">
                        <span
                          className={`flex items-center gap-1 font-semibold ${
                            isSkill
                              ? 'text-purple-200'
                              : isClass
                              ? 'text-amber-300'
                              : 'text-teal-300'
                          }`}
                        >
                          {isSkill && renderSkillIcon(card.id, 'h-3.5 w-3.5')}
                          {isSkill
                            ? t(lang, 'traitSkillTag')
                            : isClass
                            ? t(lang, 'traitClassTag')
                            : t(lang, 'traitUniversalTag')}
                        </span>
                        <span className="font-mono-num text-slate-300">
                          {card.currentRank + 1}/{card.maxRank}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-sm font-bold text-white">
                        {t(lang, card.titleKey)}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-200">
                        {t(lang, card.descKey)}
                      </p>
                    </div>
                    <div
                      className={`font-mono-num mt-2.5 border-t border-white/15 pt-1.5 text-xs font-semibold ${
                        isSkill ? 'text-purple-200' : 'text-amber-200'
                      }`}
                    >
                      {card.statTag}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Pause Modal */}
      {isPaused && !levelChoices && !runResult && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-xl border border-white/20 bg-[#110a1e] p-4 text-center shadow-2xl">
            <h2 className="font-display text-lg font-bold text-white">
              {t(lang, 'pauseTitle')}
            </h2>

            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={onToggleLang}
                className="rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/15"
              >
                {lang === 'th' ? 'TH / EN' : 'EN / TH'}
              </button>
              <button
                type="button"
                onClick={() => setMuted(soundEngine.toggleMute())}
                className="flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/15"
              >
                {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                <span>{muted ? t(lang, 'soundOff') : t(lang, 'soundOn')}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  void toggleImmersiveFullscreen().then(setFullscreen);
                }}
                className="flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/15"
              >
                {fullscreen ? (
                  <Minimize className="h-3.5 w-3.5" />
                ) : (
                  <Maximize className="h-3.5 w-3.5" />
                )}
                <span>{fullscreen ? t(lang, 'exitFullscreenBtn') : t(lang, 'fullscreenBtn')}</span>
              </button>
            </div>

            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={handleTogglePause}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-500"
              >
                <Play className="h-4 w-4" />
                {t(lang, 'pauseResume')}
              </button>
              <button
                type="button"
                onClick={() => engineRef.current?.abandonRun()}
                className="w-full rounded-lg border border-rose-500/50 bg-rose-950/50 px-4 py-2 text-xs font-semibold text-rose-100 hover:bg-rose-900/60"
              >
                {t(lang, 'pauseRetreat')}
              </button>
              <p className="text-xs text-slate-300">{t(lang, 'pauseRetreatHint')}</p>
            </div>
          </div>
        </div>
      )}

      {/* Victory / Defeat Run Summary Modal */}
      {runResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-sm">
          <div
            className={`flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-xl border bg-[#110a1e] shadow-2xl ${
              runResult.victory ? 'border-amber-400/65' : 'border-rose-500/55'
            }`}
          >
            <div
              className={`border-b border-white/10 px-4 py-3 text-center ${
                runResult.victory ? 'bg-amber-950/40' : 'bg-rose-950/40'
              }`}
            >
              <h2
                className={`font-display text-xl font-bold ${
                  runResult.victory ? 'text-amber-300' : 'text-rose-300'
                }`}
              >
                {runResult.victory ? t(lang, 'victoryTitle') : t(lang, 'defeatTitle')}
              </h2>
              <p className="mt-0.5 text-xs text-slate-200">
                {runResult.victory ? t(lang, 'victoryDesc') : t(lang, 'defeatDesc')}
              </p>
            </div>

            <div className="dark-scroll flex-1 overflow-y-auto px-4 py-3">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg border border-white/15 bg-black/30 p-2">
                  <div className="text-xs text-slate-300">{t(lang, 'summaryDuration')}</div>
                  <div className="font-mono-num mt-0.5 text-base font-bold text-white">
                    {formatClock(runResult.durationSec)}
                  </div>
                </div>
                <div className="rounded-lg border border-white/15 bg-black/30 p-2">
                  <div className="text-xs text-slate-300">{t(lang, 'summaryKills')}</div>
                  <div className="font-mono-num mt-0.5 text-base font-bold text-rose-300">
                    {runResult.kills}
                  </div>
                </div>
                <div className="rounded-lg border border-white/15 bg-black/30 p-2">
                  <div className="text-xs text-slate-300">{t(lang, 'summaryGold')}</div>
                  <div className="font-mono-num mt-0.5 text-base font-bold text-amber-300">
                    +{runResult.goldEarned}
                  </div>
                </div>
              </div>

              <div className="mt-3">
                <div className="mb-1.5 text-xs font-semibold text-slate-200">
                  {runResult.victory
                    ? `${t(lang, 'summaryLootExtracted')} (${runResult.collectedLoot.length})`
                    : `${t(lang, 'summaryLootLost')} (${
                        runResult.collectedLoot.length +
                        Object.values(runResult.equippedAtStart).filter(Boolean).length
                      })`}
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {(runResult.victory
                    ? runResult.collectedLoot
                    : [
                        ...Object.values(runResult.equippedAtStart).filter(
                          (x): x is NonNullable<typeof x> => Boolean(x)
                        ),
                        ...runResult.collectedLoot,
                      ]
                  ).map((item) => (
                    <div
                      key={item.id}
                      className={`rounded border px-2.5 py-1.5 text-xs ${
                        RARITY_COLORS[item.rarity].border
                      } ${RARITY_COLORS[item.rarity].bg}`}
                    >
                      <div className={`truncate font-semibold ${RARITY_COLORS[item.rarity].text}`}>
                        {formatItemName(lang, item.nameKey, item.prefixKey)}
                      </div>
                      <div className="font-mono-num text-[11px] text-slate-300">
                        {getRarityLabel(lang, item.rarity)} · {item.power}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="border-t border-white/10 bg-[#0d0818] px-4 py-2.5 text-center">
              <button
                type="button"
                onClick={() => onFinishRun(runResult)}
                className="w-full rounded-lg bg-rose-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-rose-500"
              >
                {t(lang, 'returnToCamp')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
