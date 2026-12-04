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
  { key: 'maxHp', icon: <Heart className="h-5 w-5 text-emerald-400" />, accent: 'bg-emerald-400' },
  { key: 'baseDamage', icon: <Swords className="h-5 w-5 text-rose-400" />, accent: 'bg-rose-400' },
  { key: 'goldFind', icon: <Coins className="h-5 w-5 text-amber-400" />, accent: 'bg-amber-400' },
  { key: 'luck', icon: <Sparkles className="h-5 w-5 text-purple-400" />, accent: 'bg-purple-400' },
  { key: 'moveSpeed', icon: <Footprints className="h-5 w-5 text-teal-400" />, accent: 'bg-teal-400' },
  { key: 'armorRevival', icon: <ShieldPlus className="h-5 w-5 text-sky-400" />, accent: 'bg-sky-400' },
];

export const ShrineScreen: React.FC<ShrineScreenProps> = ({
  lang,
  shrine,
  spiritGold,
  onUpgrade,
}) => {
  return (
    <div className="flex h-full flex-col overflow-hidden p-3">
      <div className="mb-3 flex items-center justify-between rounded-xl border border-amber-500/30 bg-[#180e26]/95 px-4 py-3">
        <div className="flex items-center gap-3">
          <TrendingUp className="h-6 w-6 shrink-0 text-amber-400" />
          <div>
            <h2 className="font-display text-base font-bold text-amber-200">
              {t(lang, 'shrineTitle')}
            </h2>
            <p className="text-xs text-slate-400">{t(lang, 'shrineDesc')}</p>
          </div>
        </div>
      </div>

      <div className="dark-scroll grid flex-1 auto-rows-max grid-cols-2 gap-3 overflow-y-auto pr-1 lg:grid-cols-3">
        {SHRINE_ORDER.map(({ key, icon, accent }) => {
          const rank = shrine[key];
          const isMax = rank >= MAX_SHRINE_RANK;
          const cost = getShrineUpgradeCost(key, rank);
          const canAfford = !isMax && spiritGold >= cost;
          const { name, desc } = getShrineLabel(lang, key);

          return (
            <div
              key={key}
              className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#150e24]/90 p-3.5"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/5">
                      {icon}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-100">{name}</h3>
                      <div className="font-mono-num text-[11px] text-slate-400">
                        {t(lang, 'shrineRank')} {rank} / {MAX_SHRINE_RANK}
                      </div>
                    </div>
                  </div>
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-slate-300">{desc}</p>

                {/* Rank segments */}
                <div className="mt-3 grid grid-cols-10 gap-1">
                  {Array.from({ length: MAX_SHRINE_RANK }).map((_, i) => (
                    <div
                      key={i}
                      className={`h-1.5 rounded-sm ${
                        i < rank ? accent : 'bg-white/10'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <button
                type="button"
                disabled={!canAfford}
                onClick={() => onUpgrade(key)}
                className={`mt-3.5 flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  isMax
                    ? 'cursor-default border border-emerald-500/35 bg-emerald-950/35 text-emerald-300'
                    : canAfford
                    ? 'bg-amber-600 text-white hover:bg-amber-500'
                    : 'cursor-not-allowed border border-white/10 bg-black/30 text-slate-500'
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
