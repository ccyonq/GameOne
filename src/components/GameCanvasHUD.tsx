import React, { useEffect, useRef, useState } from 'react';
import {
  Backpack,
  Coins,
  Crown,
  Pause,
  Play,
  Skull,
  Sparkles,
  Volume2,
  VolumeX,
  Wind,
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
  ComputedHeroStats,
  EquippedGear,
  Language,
  RunHudState,
  RunResult,
  TraitCard,
} from '../types/game';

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
  });

  const [levelChoices, setLevelChoices] = useState<TraitCard[] | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [runResult, setRunResult] = useState<RunResult | null>(null);
  const [muted, setMuted] = useState(soundEngine.isMuted());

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

  const dashRadius = 26;
  const dashCircumference = 2 * Math.PI * dashRadius;
  const dashOffset = dashCircumference * (1 - hud.dashCooldownRatio);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0b0714] select-none">
      {/* 60 FPS HTML5 Canvas */}
      <canvas
        ref={canvasRef}
        className="block h-full w-full touch-none"
      />

      {/* Top HUD Bar */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-col gap-1.5 px-3 pt-2">
        <div className="flex items-center justify-between gap-3">
          {/* Left: HP + XP + Level */}
          <div className="flex min-w-[210px] max-w-[300px] flex-1 flex-col gap-1 rounded-lg border border-white/10 bg-[#0d0818]/80 px-2.5 py-1.5 backdrop-blur-sm">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-mono-num font-bold text-rose-300">
                HP {hud.hp} / {hud.maxHp}
              </span>
              <span className="font-mono-num text-teal-300">
                {t(lang, 'hudLevel')} {hud.level}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-sm bg-black/60">
              <div
                className="h-full bg-rose-600 transition-all duration-100"
                style={{ width: `${hpPct}%` }}
              />
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-sm bg-black/60">
              <div
                className="h-full bg-teal-400 transition-all duration-100"
                style={{ width: `${xpPct}%` }}
              />
            </div>
          </div>

          {/* Center: 15:00 Survival Timer & Class */}
          <div className="flex flex-col items-center rounded-lg border border-white/10 bg-[#0d0818]/80 px-4 py-1 backdrop-blur-sm">
            <div className="font-mono-num text-lg font-bold tracking-wider text-slate-100">
              {formatClock(hud.elapsedSec)}
              <span className="text-xs font-normal text-slate-500">
                {' '}
                / {formatClock(hud.targetSec)}
              </span>
            </div>
            <div className="text-[10px] text-slate-400">
              {getClassLabel(lang, hud.weaponClass)}
              {hud.revivalsLeft > 0 ? ` · Takrut x${hud.revivalsLeft}` : ''}
            </div>
          </div>

          {/* Right: Kills, Gold, Bag, Pause */}
          <div className="flex items-center gap-2">
            <div className="font-mono-num hidden items-center gap-3 rounded-lg border border-white/10 bg-[#0d0818]/80 px-3 py-1.5 text-xs backdrop-blur-sm sm:flex">
              <span className="flex items-center gap-1 text-slate-200">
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
              className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-[#0d0818]/85 text-slate-100 transition hover:bg-white/10"
            >
              <Pause className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Boss HP Bar */}
        {hud.bossActive && (
          <div className="mx-auto w-full max-w-lg rounded-lg border border-rose-500/50 bg-[#14091b]/90 px-3 py-1.5 backdrop-blur-sm">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="flex items-center gap-1.5 text-rose-200">
                <Crown className="h-3.5 w-3.5 text-amber-400" />
                {t(lang, hud.bossActive.nameKey)}
              </span>
              <span className="font-mono-num text-rose-300">
                {hud.bossActive.hp} / {hud.bossActive.maxHp}
              </span>
            </div>
            <div className="mt-1 h-2.5 w-full overflow-hidden rounded-sm bg-black/70">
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

        {/* Event Banner Alert */}
        {hud.bannerAlert && (
          <div
            className={`mx-auto rounded-lg border px-4 py-1.5 text-center backdrop-blur-sm ${
              hud.bannerAlert.tone === 'legendary'
                ? 'border-amber-400/70 bg-amber-950/75 text-amber-200'
                : hud.bannerAlert.tone === 'boss'
                ? 'border-rose-500/70 bg-rose-950/80 text-rose-100'
                : 'border-purple-400/70 bg-purple-950/75 text-purple-100'
            }`}
          >
            <div className="font-display text-xs font-bold tracking-wider">
              {t(lang, hud.bannerAlert.textKey)}
            </div>
            {hud.bannerAlert.subKey && (
              <div className="text-[11px] opacity-90">{t(lang, hud.bannerAlert.subKey)}</div>
            )}
          </div>
        )}
      </div>

      {/* Recent Loot Toast (Bottom Left) */}
      {hud.recentLoot && (
        <div
          className={`pointer-events-none fixed bottom-4 left-4 z-20 rounded-lg border px-3 py-2 backdrop-blur-sm ${
            RARITY_COLORS[hud.recentLoot.item.rarity].border
          } bg-[#120b20]/90`}
        >
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            <span>{getRarityLabel(lang, hud.recentLoot.item.rarity)}</span>
          </div>
          <div
            className={`text-xs font-bold ${RARITY_COLORS[hud.recentLoot.item.rarity].text}`}
          >
            {formatItemName(lang, hud.recentLoot.item.nameKey, hud.recentLoot.item.prefixKey)}
          </div>
        </div>
      )}

      {/* Bottom-Right Dedicated Dash Button with Cooldown Ring */}
      <button
        type="button"
        onPointerDown={(e) => {
          e.preventDefault();
          handleDash();
        }}
        disabled={hud.dashCooldownRatio > 0}
        className="fixed right-5 bottom-5 z-20 flex h-16 w-16 touch-manipulation items-center justify-center rounded-full bg-[#150d24]/85 text-teal-200 shadow-lg backdrop-blur-sm active:scale-95"
        aria-label={t(lang, 'hudDash')}
      >
        <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 64 64">
          <circle
            cx="32"
            cy="32"
            r={dashRadius}
            fill="none"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="4"
          />
          <circle
            cx="32"
            cy="32"
            r={dashRadius}
            fill="none"
            stroke={hud.dashCooldownRatio > 0 ? '#64748b' : '#2dd4bf'}
            strokeWidth="4"
            strokeDasharray={dashCircumference}
            strokeDashoffset={hud.dashCooldownRatio > 0 ? dashOffset : 0}
            strokeLinecap="round"
          />
        </svg>
        <div className="flex flex-col items-center">
          <Wind className="h-5 w-5" />
          <span className="text-[9px] font-bold tracking-wider">{t(lang, 'hudDash')}</span>
        </div>
      </button>

      {/* Level-Up 3-Card Trait Modal */}
      {levelChoices && !runResult && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-3xl rounded-xl border border-teal-400/40 bg-[#140d22] p-5 shadow-2xl">
            <div className="text-center">
              <h2 className="font-display text-xl font-bold text-teal-200">
                {t(lang, 'levelUpTitle')} · {t(lang, 'hudLevel')} {hud.level}
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">{t(lang, 'levelUpSub')}</p>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3">
              {levelChoices.map((card) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => handleSelectTrait(card)}
                  className={`flex flex-col justify-between rounded-xl border p-3.5 text-left transition hover:-translate-y-0.5 ${
                    card.category === 'class'
                      ? 'border-amber-400/55 bg-amber-950/30 hover:border-amber-300'
                      : 'border-teal-400/35 bg-white/[0.03] hover:border-teal-300'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span
                        className={
                          card.category === 'class' ? 'font-semibold text-amber-300' : 'text-teal-300'
                        }
                      >
                        {card.category === 'class'
                          ? t(lang, 'traitClassTag')
                          : t(lang, 'traitUniversalTag')}
                      </span>
                      <span className="font-mono-num">
                        {card.currentRank + 1}/{card.maxRank}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-sm font-bold text-slate-100">
                      {t(lang, card.titleKey)}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                      {t(lang, card.descKey)}
                    </p>
                  </div>
                  <div className="font-mono-num mt-3 border-t border-white/10 pt-2 text-[11px] font-semibold text-amber-200">
                    {card.statTag}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Pause Modal */}
      {isPaused && !levelChoices && !runResult && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-xl border border-white/15 bg-[#150e24] p-5 text-center shadow-2xl">
            <h2 className="font-display text-lg font-bold text-slate-100">
              {t(lang, 'pauseTitle')}
            </h2>

            <div className="mt-4 flex justify-center gap-2">
              <button
                type="button"
                onClick={onToggleLang}
                className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/10"
              >
                {lang === 'th' ? 'TH / EN' : 'EN / TH'}
              </button>
              <button
                type="button"
                onClick={() => setMuted(soundEngine.toggleMute())}
                className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/10"
              >
                {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                <span>{muted ? t(lang, 'soundOff') : t(lang, 'soundOn')}</span>
              </button>
            </div>

            <div className="mt-5 flex flex-col gap-2">
              <button
                type="button"
                onClick={handleTogglePause}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-500"
              >
                <Play className="h-4 w-4" />
                {t(lang, 'pauseResume')}
              </button>
              <button
                type="button"
                onClick={() => engineRef.current?.abandonRun()}
                className="w-full rounded-lg border border-rose-500/45 bg-rose-950/40 px-4 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-900/50"
              >
                {t(lang, 'pauseRetreat')}
              </button>
              <p className="text-[11px] text-slate-400">{t(lang, 'pauseRetreatHint')}</p>
            </div>
          </div>
        </div>
      )}

      {/* Victory / Defeat Run Summary Modal */}
      {runResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm">
          <div
            className={`flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-xl border bg-[#150e24] shadow-2xl ${
              runResult.victory ? 'border-amber-400/60' : 'border-rose-500/50'
            }`}
          >
            <div
              className={`border-b border-white/10 px-5 py-4 text-center ${
                runResult.victory ? 'bg-amber-950/35' : 'bg-rose-950/35'
              }`}
            >
              <h2
                className={`font-display text-2xl font-bold ${
                  runResult.victory ? 'text-amber-300' : 'text-rose-300'
                }`}
              >
                {runResult.victory ? t(lang, 'victoryTitle') : t(lang, 'defeatTitle')}
              </h2>
              <p className="mt-1 text-xs text-slate-300">
                {runResult.victory ? t(lang, 'victoryDesc') : t(lang, 'defeatDesc')}
              </p>
            </div>

            <div className="dark-scroll flex-1 overflow-y-auto px-5 py-4">
              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-lg border border-white/10 bg-black/25 p-2.5">
                  <div className="text-[11px] text-slate-400">{t(lang, 'summaryDuration')}</div>
                  <div className="font-mono-num mt-0.5 text-base font-bold text-slate-100">
                    {formatClock(runResult.durationSec)}
                  </div>
                </div>
                <div className="rounded-lg border border-white/10 bg-black/25 p-2.5">
                  <div className="text-[11px] text-slate-400">{t(lang, 'summaryKills')}</div>
                  <div className="font-mono-num mt-0.5 text-base font-bold text-rose-300">
                    {runResult.kills}
                  </div>
                </div>
                <div className="rounded-lg border border-white/10 bg-black/25 p-2.5">
                  <div className="text-[11px] text-slate-400">{t(lang, 'summaryGold')}</div>
                  <div className="font-mono-num mt-0.5 text-base font-bold text-amber-300">
                    +{runResult.goldEarned}
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <div className="mb-1.5 text-xs font-semibold text-slate-300">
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
                      <div className="font-mono-num text-[10px] text-slate-400">
                        {getRarityLabel(lang, item.rarity)} · {item.power}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="border-t border-white/10 bg-[#100a1b] px-5 py-3 text-center">
              <button
                type="button"
                onClick={() => onFinishRun(runResult)}
                className="w-full rounded-lg bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-500"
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
