import React, { useMemo, useState } from 'react';
import {
  Cloud,
  Coins,
  Download,
  Flame,
  LogOut,
  Play,
  ShieldAlert,
  UserCheck,
  Volume2,
  VolumeX,
  WifiOff,
} from 'lucide-react';
import hubBackdropImg from '../assets/images/hub_temple_backdrop_1796398423760.jpg';
import { getClassLabel, t } from '../data/i18n';
import { computeHeroStats } from '../data/loot';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWA';
import { soundEngine } from '../services/audio';
import {
  EquipmentSlot,
  HubTab,
  Item,
  PlayerSave,
  ShrineUpgradeKey,
} from '../types/game';
import { AltarScreen } from './AltarScreen';
import { ChibiPreview } from './ChibiPreview';
import { EquipmentScreen } from './EquipmentScreen';
import { ShrineScreen } from './ShrineScreen';

interface HubProps {
  save: PlayerSave;
  activeTab: HubTab;
  onSelectTab: (tab: HubTab) => void;
  onToggleLang: () => void;
  onEnterMapClick: () => void;
  isCheckingVersion: boolean;
  onEquip: (item: Item, targetSlot?: EquipmentSlot) => void;
  onUnequip: (slot: EquipmentSlot) => void;
  onSellItem: (item: Item) => void;
  onSellAllCommon: () => void;
  onToggleAltarLock: (entryId: string) => void;
  onAltarBuyback: (entryId: string) => void;
  onShrineUpgrade: (key: ShrineUpgradeKey) => void;
  authState: {
    isSignedInGoogle: boolean;
    displayName: string | null;
    isSyncing: boolean;
    authError: string | null;
  };
  onSignInGoogle: () => void;
  onSignOut: () => void;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const Hub: React.FC<HubProps> = ({
  save,
  activeTab,
  onSelectTab,
  onToggleLang,
  onEnterMapClick,
  isCheckingVersion,
  onEquip,
  onUnequip,
  onSellItem,
  onSellAllCommon,
  onToggleAltarLock,
  onAltarBuyback,
  onShrineUpgrade,
  authState,
  onSignInGoogle,
  onSignOut,
}) => {
  const lang = save.language;
  const stats = useMemo(
    () => computeHeroStats(save.equipped, save.shrine),
    [save.equipped, save.shrine]
  );

  const [muted, setMuted] = useState(soundEngine.isMuted());
  const [showIOSInstall, setShowIOSInstall] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const isOnline = useOnlineStatus();

  const hasWeapon = Boolean(save.equipped.weapon);

  const tabs: { id: HubTab; label: string; count?: number }[] = [
    { id: 'play', label: t(lang, 'tabPlay') },
    { id: 'equipment', label: t(lang, 'tabEquipment'), count: save.stash.length },
    { id: 'altar', label: t(lang, 'tabAltar'), count: save.altar.length },
    { id: 'shrine', label: t(lang, 'tabShrine') },
  ];

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#0b0714] text-slate-100">
      {/* Atmospheric Dark Thai Temple Backdrop */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        {!imgFailed ? (
          <img
            src={hubBackdropImg}
            alt="Haunted Thai Temple Courtyard under Crimson Moon"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover opacity-35"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-[#190b24] via-[#0d0718] to-[#1a0a14]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0714] via-[#0b0714]/75 to-[#0b0714]/70" />
      </div>

      {/* Top Navigation Bar (Strict 3-Zone Contract) */}
      <header className="relative z-10 flex shrink-0 items-center justify-between gap-4 border-b border-white/10 bg-[#0d0818]/90 px-4 py-2.5 backdrop-blur-md">
        {/* Zone 1: Single-line Brand Wordmark */}
        <div className="font-display shrink-0 whitespace-nowrap text-base font-bold tracking-wide text-amber-200 sm:text-lg">
          {t(lang, 'appTitle')}
        </div>

        {/* Zone 2: 4 Clean Single-Line Navigation Tabs */}
        <nav className="flex items-center gap-1 sm:gap-2">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onSelectTab(tab.id);
                }}
                className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1.5 text-xs font-semibold transition sm:px-3.5 sm:text-sm ${
                  active
                    ? 'bg-rose-700/90 text-white'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                {tab.label}
                {typeof tab.count === 'number' && tab.count > 0 && (
                  <span className="font-mono-num ml-1.5 text-[11px] opacity-80">
                    ({tab.count})
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Spirit Gold + Primary Utility Controls */}
        <div className="flex shrink-0 items-center gap-2.5">
          <div className="font-mono-num flex items-center gap-1.5 text-xs font-bold text-amber-300 sm:text-sm">
            <Coins className="h-4 w-4 text-amber-400" />
            <span>{save.spiritGold.toLocaleString()}</span>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              onToggleLang();
            }}
            className="whitespace-nowrap shrink-0 rounded-md border border-white/15 bg-white/5 px-2 py-1 text-xs font-semibold text-slate-200 hover:bg-white/10"
          >
            {lang === 'th' ? 'TH' : 'EN'}
          </button>

          <button
            type="button"
            onClick={() => setMuted(soundEngine.toggleMute())}
            aria-label={muted ? t(lang, 'soundOff') : t(lang, 'soundOn')}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
          >
            {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          </button>

          {!isInstalled && (isInstallable || isIOS) && (
            <button
              type="button"
              onClick={() => {
                if (isInstallable) {
                  void install();
                } else {
                  setShowIOSInstall(true);
                }
              }}
              className="flex items-center gap-1 whitespace-nowrap shrink-0 rounded-md border border-teal-400/40 bg-teal-950/50 px-2.5 py-1 text-xs font-semibold text-teal-200 hover:bg-teal-900/60"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden md:inline">
                {isInstallable ? t(lang, 'installApp') : t(lang, 'installIOS')}
              </span>
            </button>
          )}
        </div>
      </header>

      {/* Main Content Viewport */}
      <main className="relative z-10 flex-1 overflow-hidden">
        {activeTab === 'play' && (
          <div className="grid h-full grid-cols-12 gap-3 overflow-hidden p-3 sm:p-4">
            {/* Left 7 cols: Realm Card & Escalation Timeline */}
            <div className="col-span-7 flex flex-col justify-between overflow-hidden rounded-xl border border-white/10 bg-[#140d22]/85 p-4 backdrop-blur-sm">
              <div className="dark-scroll flex-1 overflow-y-auto pr-1">
                <div className="text-xs font-medium text-rose-300">
                  {t(lang, 'realmSub')}
                </div>
                <h1 className="font-display mt-1 text-xl font-bold tracking-wide text-slate-100 sm:text-2xl">
                  {t(lang, 'realmTitle')}
                </h1>
                <p className="mt-2 text-xs leading-relaxed text-slate-300 sm:text-sm">
                  {t(lang, 'realmDesc')}
                </p>

                {/* Escalation Timeline */}
                <div className="mt-3.5 grid grid-cols-2 gap-2 border-t border-white/10 pt-3 text-xs">
                  <div className="text-slate-300">{t(lang, 'timeline0')}</div>
                  <div className="text-amber-200">{t(lang, 'timeline5')}</div>
                  <div className="text-purple-200">{t(lang, 'timeline10')}</div>
                  <div className="font-semibold text-rose-300">{t(lang, 'timeline15')}</div>
                </div>

                {/* High-Stakes Warning Note */}
                <div className="mt-3.5 flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-950/25 px-3 py-2 text-xs text-rose-200/90">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                  <span>{t(lang, 'noWellNote')}</span>
                </div>
              </div>

              {/* Bottom Stats + Enter Map CTA */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
                <div className="font-mono-num flex items-center gap-4 text-xs text-slate-400">
                  <span>
                    {t(lang, 'bestTime')}:{' '}
                    <strong className="text-slate-100">
                      {formatDuration(save.stats.bestSurvivalSec)}
                    </strong>
                  </span>
                  <span>
                    {t(lang, 'totalKills')}:{' '}
                    <strong className="text-rose-300">{save.stats.totalKills}</strong>
                  </span>
                  <span>
                    {t(lang, 'victories')}:{' '}
                    <strong className="text-amber-300">{save.stats.victories}</strong>
                  </span>
                </div>

                <button
                  type="button"
                  disabled={!hasWeapon || isCheckingVersion}
                  onClick={() => {
                    soundEngine.playClick();
                    onEnterMapClick();
                  }}
                  className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-6 py-2.5 text-sm font-bold shadow-lg transition ${
                    hasWeapon && !isCheckingVersion
                      ? 'bg-rose-600 text-white hover:bg-rose-500 active:scale-[0.98]'
                      : 'cursor-not-allowed bg-slate-800 text-slate-500'
                  }`}
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>
                    {isCheckingVersion ? t(lang, 'checkingVersion') : t(lang, 'enterMap')}
                  </span>
                </button>
              </div>
            </div>

            {/* Right 5 cols: Active Chibi Vessel & Cloud Account Sync */}
            <div className="col-span-5 flex flex-col justify-between overflow-hidden rounded-xl border border-white/10 bg-[#140d22]/85 p-4 backdrop-blur-sm">
              <div className="flex items-center gap-3">
                <div className="shrink-0 rounded-xl border border-white/10 bg-black/30 p-1">
                  <ChibiPreview weaponClass={stats.weaponClass} size={104} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] text-slate-400">{t(lang, 'currentClass')}</div>
                  <div className="truncate text-base font-bold text-slate-100">
                    {getClassLabel(lang, stats.weaponClass)}
                  </div>
                  <div className="font-mono-num mt-0.5 text-xs text-amber-300">
                    {t(lang, 'combatPower')} {stats.powerScore} · HP {stats.maxHp} · DMG{' '}
                    {stats.damage}
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-slate-300">
                    {t(lang, `class.${stats.weaponClass}.desc`)}
                  </p>
                </div>
              </div>

              {!hasWeapon && (
                <button
                  type="button"
                  onClick={() => onSelectTab('equipment')}
                  className="mt-2 rounded-lg border border-rose-500/45 bg-rose-950/35 px-3 py-1.5 text-xs font-semibold text-rose-200 hover:bg-rose-900/45"
                >
                  {t(lang, 'noWeaponWarning')}
                </button>
              )}

              {save.altar.length > 0 && (
                <button
                  type="button"
                  onClick={() => onSelectTab('altar')}
                  className="mt-2 flex items-center justify-between rounded-lg border border-amber-500/35 bg-amber-950/25 px-3 py-2 text-xs text-amber-200 hover:bg-amber-950/45"
                >
                  <span className="flex items-center gap-1.5 font-semibold">
                    <Flame className="h-4 w-4 text-amber-400" />
                    {t(lang, 'altarTitle')}
                  </span>
                  <span className="font-mono-num font-bold">{save.altar.length} / 24</span>
                </button>
              )}

              {/* Account & Cloud Sync Strip */}
              <div className="mt-auto border-t border-white/10 pt-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2 text-xs">
                    {authState.isSignedInGoogle ? (
                      <UserCheck className="h-4 w-4 shrink-0 text-teal-400" />
                    ) : (
                      <Cloud className="h-4 w-4 shrink-0 text-slate-400" />
                    )}
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-slate-200">
                        {authState.isSignedInGoogle
                          ? authState.displayName || t(lang, 'signedInAs')
                          : t(lang, 'guestLocal')}
                      </div>
                      <div className="truncate text-[10px] text-slate-400">
                        {authState.isSyncing
                          ? t(lang, 'cloudSyncing')
                          : authState.isSignedInGoogle
                          ? t(lang, 'cloudSaved')
                          : t(lang, 'authMergeNote')}
                      </div>
                    </div>
                  </div>

                  {authState.isSignedInGoogle ? (
                    <button
                      type="button"
                      onClick={onSignOut}
                      className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-semibold text-slate-300 hover:bg-white/10"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>{t(lang, 'signOut')}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={onSignInGoogle}
                      className="shrink-0 whitespace-nowrap rounded-md bg-white px-3 py-1.5 text-xs font-bold text-slate-900 transition hover:bg-slate-200"
                    >
                      {t(lang, 'signInGoogle')}
                    </button>
                  )}
                </div>

                {authState.authError && (
                  <p className="mt-1.5 truncate text-[11px] text-rose-400">
                    {authState.authError}
                  </p>
                )}

                <p className="mt-2 text-[10px] text-slate-500">{t(lang, 'controlsHint')}</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'equipment' && (
          <EquipmentScreen
            lang={lang}
            equipped={save.equipped}
            stash={save.stash}
            shrine={save.shrine}
            onEquip={onEquip}
            onUnequip={onUnequip}
            onSellItem={onSellItem}
            onSellAllCommon={onSellAllCommon}
          />
        )}

        {activeTab === 'altar' && (
          <AltarScreen
            lang={lang}
            altar={save.altar}
            spiritGold={save.spiritGold}
            onToggleLock={onToggleAltarLock}
            onBuyback={onAltarBuyback}
          />
        )}

        {activeTab === 'shrine' && (
          <ShrineScreen
            lang={lang}
            shrine={save.shrine}
            spiritGold={save.spiritGold}
            onUpgrade={onShrineUpgrade}
          />
        )}
      </main>

      {/* Offline Indicator */}
      {!isOnline && (
        <div className="fixed bottom-3 left-3 z-40 flex items-center gap-2 rounded-lg border border-amber-400/50 bg-amber-950/90 px-3 py-1.5 text-xs font-medium text-amber-200 shadow-lg">
          <WifiOff className="h-3.5 w-3.5" />
          <span>{t(lang, 'offlineBanner')}</span>
        </div>
      )}

      {/* iOS Safari Install Instructions Modal */}
      {showIOSInstall && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-xl border border-white/15 bg-[#150e24] p-5 text-slate-200">
            <h3 className="font-display text-base font-bold text-amber-200">
              {t(lang, 'installIOS')}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              1. Tap the <strong>Share</strong> button in Safari.
              <br />
              2. Scroll down and tap <strong>Add to Home Screen</strong>.
            </p>
            <button
              type="button"
              onClick={() => setShowIOSInstall(false)}
              className="mt-4 w-full rounded-lg bg-white/10 py-2 text-xs font-semibold text-white hover:bg-white/15"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
