import React from 'react';
import { AlertTriangle, ShieldAlert } from 'lucide-react';
import { formatItemName, getRarityLabel, getSlotLabel, t } from '../data/i18n';
import { RARITY_COLORS } from '../data/loot';
import { EQUIPMENT_SLOTS, EquippedGear, Language } from '../types/game';

interface RiskWarningModalProps {
  lang: Language;
  equipped: EquippedGear;
  onCancel: () => void;
  onConfirm: () => void;
}

export const RiskWarningModal: React.FC<RiskWarningModalProps> = ({
  lang,
  equipped,
  onCancel,
  onConfirm,
}) => {
  const highValueItems = EQUIPMENT_SLOTS.map((s) => equipped[s]).filter(
    (item) =>
      item &&
      (item.rarity === 'rare' || item.rarity === 'epic' || item.rarity === 'legendary')
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-sm"
    >
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-rose-500/50 bg-[#120b1f] shadow-2xl">
        {/* Header */}
        <div className="flex items-center gap-2.5 border-b border-white/10 bg-rose-950/45 px-4 py-2.5">
          <AlertTriangle className="h-5 w-5 shrink-0 text-rose-400" />
          <div className="min-w-0">
            <h2 className="font-display text-base font-bold text-rose-100">
              {t(lang, 'riskTitle')}
            </h2>
            <p className="text-xs text-rose-200">{t(lang, 'riskNoWell')}</p>
          </div>
        </div>

        {/* Body */}
        <div className="dark-scroll flex-1 overflow-y-auto px-4 py-3">
          <p className="text-xs leading-relaxed text-slate-100 sm:text-sm">{t(lang, 'riskBody')}</p>

          {highValueItems.length > 0 && (
            <div className="mt-2.5 flex items-center gap-2 rounded-lg border border-amber-400/45 bg-amber-950/35 px-3 py-1.5 text-xs font-semibold text-amber-200">
              <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400" />
              <span>{t(lang, 'riskHighValueWarn')}</span>
            </div>
          )}

          <div className="mt-3">
            <div className="mb-1.5 text-xs font-semibold text-slate-300">
              {t(lang, 'riskEquippedHeader')}
            </div>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {EQUIPMENT_SLOTS.map((slot) => {
                const item = equipped[slot];
                const style = item ? RARITY_COLORS[item.rarity] : null;
                return (
                  <div
                    key={slot}
                    className={`rounded-lg border px-2.5 py-1.5 ${
                      item && style
                        ? `${style.border} ${style.bg}`
                        : 'border-white/15 bg-white/[0.03]'
                    }`}
                  >
                    <div className="text-[11px] text-slate-300">{getSlotLabel(lang, slot)}</div>
                    {item && style ? (
                      <>
                        <div className={`truncate text-xs font-bold ${style.text}`}>
                          {formatItemName(lang, item.nameKey, item.prefixKey)}
                        </div>
                        <div className="font-mono-num text-[11px] text-slate-300">
                          {getRarityLabel(lang, item.rarity)} · {item.power}
                        </div>
                      </>
                    ) : (
                      <div className="text-xs text-slate-500">{t(lang, 'riskEmptySlot')}</div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-end gap-2.5 border-t border-white/10 bg-[#0d0818] px-4 py-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="whitespace-nowrap rounded-lg border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-white/15"
          >
            {t(lang, 'riskSwapFirst')}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="whitespace-nowrap rounded-lg bg-rose-600 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-500"
          >
            {t(lang, 'riskConfirm')}
          </button>
        </div>
      </div>
    </div>
  );
};
