import React from 'react';
import { Coins, Flame, Lock, Unlock } from 'lucide-react';
import {
  formatAffix,
  formatItemName,
  getRarityLabel,
  getSlotLabel,
  t,
} from '../data/i18n';
import {
  MAX_ALTAR_ITEMS,
  MAX_LOCKED_ALTAR_ITEMS,
  RARITY_COLORS,
} from '../data/loot';
import { AltarEntry, Language } from '../types/game';

interface AltarScreenProps {
  lang: Language;
  altar: AltarEntry[];
  spiritGold: number;
  onToggleLock: (entryId: string) => void;
  onBuyback: (entryId: string) => void;
}

export const AltarScreen: React.FC<AltarScreenProps> = ({
  lang,
  altar,
  spiritGold,
  onToggleLock,
  onBuyback,
}) => {
  const lockedCount = altar.filter((e) => e.locked).length;
  // Display newest lost items first so the player immediately sees recent losses
  const sorted = [...altar].reverse();

  return (
    <div className="flex h-full flex-col overflow-hidden p-3">
      {/* Header Bar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/30 bg-[#180e26]/95 px-4 py-3">
        <div className="flex items-center gap-3">
          <Flame className="h-6 w-6 shrink-0 text-rose-400" />
          <div>
            <h2 className="font-display text-base font-bold text-rose-200">
              {t(lang, 'altarTitle')}
            </h2>
            <p className="max-w-2xl text-xs text-slate-400">{t(lang, 'altarDesc')}</p>
          </div>
        </div>

        <div className="font-mono-num flex items-center gap-5 text-xs">
          <div>
            <span className="text-slate-400">{t(lang, 'altarQueueCount')}: </span>
            <span className="font-bold text-slate-100">
              {altar.length} / {MAX_ALTAR_ITEMS}
            </span>
          </div>
          <div>
            <span className="text-slate-400">{t(lang, 'altarLockedCount')}: </span>
            <span
              className={`font-bold ${
                lockedCount >= MAX_LOCKED_ALTAR_ITEMS ? 'text-amber-300' : 'text-teal-300'
              }`}
            >
              {lockedCount} / {MAX_LOCKED_ALTAR_ITEMS}
            </span>
          </div>
        </div>
      </div>

      {/* 24-Slot Buyback Queue Grid */}
      {sorted.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-white/10 bg-[#150e24]/75 p-8 text-center">
          <Flame className="mb-3 h-10 w-10 text-slate-600" />
          <p className="text-sm text-slate-400">{t(lang, 'altarEmpty')}</p>
        </div>
      ) : (
        <div className="dark-scroll grid flex-1 auto-rows-max grid-cols-2 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-3 lg:grid-cols-4">
          {sorted.map((entry) => {
            const { item, locked, buybackCost } = entry;
            const style = RARITY_COLORS[item.rarity];
            const canAfford = spiritGold >= buybackCost;
            const lockDisabled = !locked && lockedCount >= MAX_LOCKED_ALTAR_ITEMS;

            return (
              <div
                key={entry.id}
                className={`flex flex-col justify-between rounded-xl border p-3 ${style.border} ${style.bg} ${style.glow}`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[11px] text-slate-400">
                        {getSlotLabel(lang, item.slot)} · {getRarityLabel(lang, item.rarity)}
                      </div>
                      <div className={`truncate text-xs font-bold ${style.text}`}>
                        {formatItemName(lang, item.nameKey, item.prefixKey)}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={lockDisabled}
                      title={
                        lockDisabled
                          ? t(lang, 'altarLockLimit')
                          : locked
                          ? t(lang, 'altarUnlock')
                          : t(lang, 'altarLock')
                      }
                      onClick={() => onToggleLock(entry.id)}
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition ${
                        locked
                          ? 'border-amber-400/70 bg-amber-500/20 text-amber-300'
                          : lockDisabled
                          ? 'cursor-not-allowed border-white/5 bg-black/20 text-slate-600'
                          : 'border-white/15 bg-black/30 text-slate-300 hover:border-amber-400/50 hover:text-amber-200'
                      }`}
                    >
                      {locked ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
                    </button>
                  </div>

                  <div className="font-mono-num mt-1.5 text-[11px] text-slate-300">
                    {t(lang, 'powerLabel')} {item.power}
                    {locked && (
                      <span className="ml-2 font-sans text-amber-300">
                        · {t(lang, 'altarLockedProtected')}
                      </span>
                    )}
                  </div>

                  {item.affixes.length > 0 && (
                    <div className="mt-1.5 space-y-0.5 text-[11px] text-teal-200/90">
                      {item.affixes.slice(0, 2).map((af, idx) => (
                        <div key={`${af.type}_${idx}`} className="truncate">
                          {formatAffix(lang, af.type, af.value)}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  disabled={!canAfford}
                  onClick={() => onBuyback(entry.id)}
                  className={`mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    canAfford
                      ? 'bg-amber-600 text-white hover:bg-amber-500'
                      : 'cursor-not-allowed border border-white/10 bg-black/30 text-slate-500'
                  }`}
                >
                  <Coins className="h-3.5 w-3.5" />
                  <span className="font-mono-num">
                    {t(lang, 'altarBuyback')} · {buybackCost}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
