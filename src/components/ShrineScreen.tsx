import React from 'react';
import {
  Coins,
  Footprints,
  Heart,
  ShieldPlus,
  Sparkles,
  Swords,
  TrendingUp,
} from 'lucide-react';
import { getShrineLabel, t } from '../data/i18n';
import { getShrineUpgradeCost, MAX_SHRINE_RANK } from '../data/loot';
import { Language, ShrineUpgradeKey, ShrineUpgrades } from '../types/game';

interface ShrineScreenProps {
  lang: Language;
  shrine: ShrineUpgrades;
  spiritGold: number;
  onUpgrade: (key: ShrineUpgradeKey) => void;
}

const SHRINE_ORDER: { key: ShrineUpgradeKey; icon: React.ReactNode; accent: string }[] = [
  { key: 'maxHp', icon: <Heart className="h-4 w-4 text-emerald-400" />, accent: 'bg-emerald-400' },
  { key: 'baseDamage', icon: <Swords className="h-4 w-4 text-rose-400" />, accent: 'bg-rose-400' },
  { key: 'goldFind', icon: <Coins className="h-4 w-4 text-amber-400" />, accent: 'bg-amber-400' },
  { key: 'luck', icon: <Sparkles className="h-4 w-4 text-purple-400" />, accent: 'bg-purple-400' },
  { key: 'moveSpeed', icon: <Footprints className="h-4 w-4 text-teal-400" />, accent: 'bg-teal-400' },
  { key: 'armorRevival', icon: <ShieldPlus className="h-4 w-4 text-sky-400" />, accent: 'bg-sky-400' },
];

export const ShrineScreen: React.FC<ShrineScreenProps> = ({
  lang,
  shrine,
  spiritGold,
  onUpgrade,
}) => {
  return (
    <div className="flex h-full flex-col overflow-hidden p-2.5">
      <div className="mb-2.5 flex items-center justify-between rounded-xl border border-amber-500/35 bg-[#120b1f]/95 px-3.5 py-2.5">
        <div className="flex items-center gap-2.5">
          <TrendingUp className="h-5 w-5 shrink-0 text-amber-400" />
          <div>
            <h2 className="font-display text-sm font-bold text-amber-200 sm:text-base">
              {t(lang, 'shrineTitle')}
            </h2>
            <p className="text-xs text-slate-200">{t(lang, 'shrineDesc')}</p>
          </div>
        </div>
      </div>

      <div className="dark-scroll grid flex-1 auto-rows-max grid-cols-2 gap-2.5 overflow-y-auto pr-1 lg:grid-cols-3">
        {SHRINE_ORDER.map(({ key, icon, accent }) => {
          const rank = shrine[key];
          const isMax = rank >= MAX_SHRINE_RANK;
          const cost = getShrineUpgradeCost(key, rank);
          const canAfford = !isMax && spiritGold >= cost;
          const { name, desc } = getShrineLabel(lang, key);

          return (
            <div
              key={key}
              className="flex flex-col justify-between rounded-xl border border-white/15 bg-[#120b1f]/95 p-3"
            >
              <div>
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/10">
                    {icon}
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate text-xs font-bold text-white sm:text-sm">{name}</h3>
                    <div className="font-mono-num text-xs text-slate-300">
                      {t(lang, 'shrineRank')} {rank} / {MAX_SHRINE_RANK}
                    </div>
                  </div>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-slate-200">{desc}</p>

                <div className="mt-2.5 grid grid-cols-10 gap-1">
                  {Array.from({ length: MAX_SHRINE_RANK }).map((_, i) => (
                    <div
                      key={i}
                      className={`h-1.5 rounded-sm ${i < rank ? accent : 'bg-white/15'}`}
                    />
                  ))}
                </div>
              </div>

              <button
                type="button"
                disabled={!canAfford}
                onClick={() => onUpgrade(key)}
                className={`mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  isMax
                    ? 'cursor-default border border-emerald-500/40 bg-emerald-950/40 text-emerald-300'
                    : canAfford
                    ? 'bg-amber-600 text-white hover:bg-amber-500'
                    : 'cursor-not-allowed border border-white/15 bg-black/35 text-slate-400'
                }`}
              >
                {isMax ? (
                  <span>{t(lang, 'shrineMaxed')}</span>
                ) : (
                  <>
                    <Coins className="h-3.5 w-3.5" />
                    <span className="font-mono-num">
                      {t(lang, 'shrineUpgrade')} · {cost}
                    </span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
