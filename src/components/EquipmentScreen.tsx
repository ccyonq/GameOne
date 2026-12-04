import React, { useMemo, useState } from 'react';
import { Coins, Shield, Sparkles, Swords, Trash2 } from 'lucide-react';
import {
  formatAffix,
  formatItemName,
  getClassLabel,
  getRarityLabel,
  getSlotLabel,
  t,
} from '../data/i18n';
import { computeHeroStats, RARITY_COLORS } from '../data/loot';
import {
  EquipmentSlot,
  EquippedGear,
  Item,
  Language,
  ShrineUpgrades,
} from '../types/game';
import { ChibiPreview } from './ChibiPreview';

interface EquipmentScreenProps {
  lang: Language;
  equipped: EquippedGear;
  stash: Item[];
  shrine: ShrineUpgrades;
  onEquip: (item: Item, targetSlot?: EquipmentSlot) => void;
  onUnequip: (slot: EquipmentSlot) => void;
  onSellItem: (item: Item) => void;
  onSellAllCommon: () => void;
}

const LEFT_SLOTS: EquipmentSlot[] = ['weapon', 'headgear', 'amulet', 'armor'];
const RIGHT_SLOTS: EquipmentSlot[] = ['gloves', 'boots', 'ring1', 'ring2'];

export const EquipmentScreen: React.FC<EquipmentScreenProps> = ({
  lang,
  equipped,
  stash,
  shrine,
  onEquip,
  onUnequip,
  onSellItem,
  onSellAllCommon,
}) => {
  const [selectedSource, setSelectedSource] = useState<
    { kind: 'equipped'; slot: EquipmentSlot } | { kind: 'stash'; id: string } | null
  >({ kind: 'equipped', slot: 'weapon' });

  const stats = useMemo(() => computeHeroStats(equipped, shrine), [equipped, shrine]);

  const selectedItem: Item | null = useMemo(() => {
    if (!selectedSource) return null;
    if (selectedSource.kind === 'equipped') {
      return equipped[selectedSource.slot];
    }
    return stash.find((it) => it.id === selectedSource.id) ?? null;
  }, [selectedSource, equipped, stash]);

  const compareItem: Item | null = useMemo(() => {
    if (!selectedSource || selectedSource.kind !== 'stash' || !selectedItem) return null;
    return equipped[selectedItem.slot];
  }, [selectedSource, selectedItem, equipped]);

  const commonCount = useMemo(
    () => stash.filter((i) => i.rarity === 'common').length,
    [stash]
  );

  const renderSlotButton = (slot: EquipmentSlot) => {
    const item = equipped[slot];
    const isSelected =
      selectedSource?.kind === 'equipped' && selectedSource.slot === slot;
    const style = item ? RARITY_COLORS[item.rarity] : null;

    return (
      <button
        key={slot}
        type="button"
        onClick={() => setSelectedSource({ kind: 'equipped', slot })}
        className={`flex min-h-[46px] w-full flex-col justify-center rounded-lg border px-2 py-1 text-left transition ${
          item && style
            ? `${style.border} ${style.bg}`
            : 'border-white/15 bg-[#0d0818] hover:border-white/30'
        } ${isSelected ? 'ring-2 ring-amber-400' : ''}`}
      >
        <div className="flex items-center justify-between gap-1 text-[11px] text-slate-300">
          <span className="truncate">{getSlotLabel(lang, slot)}</span>
          {item && <span className="font-mono-num font-semibold text-white">{item.power}</span>}
        </div>
        {item && style ? (
          <div className={`truncate text-xs font-bold ${style.text}`}>
            {formatItemName(lang, item.nameKey, item.prefixKey)}
          </div>
        ) : (
          <div className="text-xs text-slate-500">{t(lang, 'riskEmptySlot')}</div>
        )}
      </button>
    );
  };

  return (
    <div className="grid h-full grid-cols-12 gap-2.5 overflow-hidden p-2.5">
      {/* Left: 8-Slot Chibi Paper-Doll & Hero Stat Strip */}
      <div className="col-span-5 flex flex-col justify-between overflow-hidden rounded-xl border border-white/15 bg-[#120b1f]/95 p-2.5">
        <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-1.5">
          <div className="min-w-0">
            <h2 className="truncate text-xs font-bold text-white sm:text-sm">
              {t(lang, 'equippedHeader')}
            </h2>
            <p className="truncate text-xs text-slate-300">
              {getClassLabel(lang, stats.weaponClass)} ·{' '}
              <span className="font-mono-num font-semibold text-amber-300">
                {t(lang, 'powerLabel')} {stats.powerScore}
              </span>
            </p>
          </div>
          {!equipped.weapon && (
            <span className="shrink-0 text-xs font-semibold text-rose-400">
              {t(lang, 'noWeaponWarning')}
            </span>
          )}
        </div>

        {/* 8-Slot Paper-Doll Grid */}
        <div className="dark-scroll my-1.5 grid flex-1 grid-cols-12 items-center gap-1.5 overflow-y-auto">
          <div className="col-span-4 flex flex-col gap-1.5">
            {LEFT_SLOTS.map(renderSlotButton)}
          </div>

          <div className="col-span-4 flex flex-col items-center justify-center">
            <ChibiPreview weaponClass={stats.weaponClass} size={88} />
            <div className="mt-1 text-center text-xs font-semibold text-slate-100">
              {getClassLabel(lang, stats.weaponClass)}
            </div>
          </div>

          <div className="col-span-4 flex flex-col gap-1.5">
            {RIGHT_SLOTS.map(renderSlotButton)}
          </div>
        </div>

        {/* Compact Computed Hero Stats */}
        <div className="grid grid-cols-4 gap-1.5 border-t border-white/10 pt-1.5 text-xs">
          <div className="rounded bg-white/[0.05] px-2 py-1">
            <div className="text-[11px] text-slate-300">HP</div>
            <div className="font-mono-num font-bold text-emerald-300">{stats.maxHp}</div>
          </div>
          <div className="rounded bg-white/[0.05] px-2 py-1">
            <div className="text-[11px] text-slate-300">DMG</div>
            <div className="font-mono-num font-bold text-rose-300">{stats.damage}</div>
          </div>
          <div className="rounded bg-white/[0.05] px-2 py-1">
            <div className="text-[11px] text-slate-300">CRIT</div>
            <div className="font-mono-num font-bold text-amber-300">
              {Math.round(stats.critChance * 100)}%
            </div>
          </div>
          <div className="rounded bg-white/[0.05] px-2 py-1">
            <div className="text-[11px] text-slate-300">ARM</div>
            <div className="font-mono-num font-bold text-sky-300">{stats.armor}</div>
          </div>
        </div>
      </div>

      {/* Middle: Sanctuary Stash Grid */}
      <div className="col-span-4 flex flex-col overflow-hidden rounded-xl border border-white/15 bg-[#120b1f]/95 p-2.5">
        <div className="mb-2 flex items-center justify-between gap-2 border-b border-white/10 pb-1.5">
          <div>
            <h2 className="text-xs font-bold text-white sm:text-sm">{t(lang, 'stashHeader')}</h2>
            <p className="font-mono-num text-xs text-slate-300">{stash.length} / 120</p>
          </div>
          {commonCount > 0 && (
            <button
              type="button"
              onClick={onSellAllCommon}
              className="flex items-center gap-1 whitespace-nowrap rounded-md border border-amber-500/45 bg-amber-950/45 px-2 py-1 text-xs font-semibold text-amber-200 transition hover:bg-amber-900/55"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {t(lang, 'sellCommonAction')} ({commonCount})
            </button>
          )}
        </div>

        {stash.length === 0 ? (
          <div className="flex flex-1 items-center justify-center p-4 text-center text-xs text-slate-400">
            {t(lang, 'stashEmpty')}
          </div>
        ) : (
          <div className="dark-scroll grid flex-1 auto-rows-max grid-cols-1 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2">
            {stash.map((item) => {
              const style = RARITY_COLORS[item.rarity];
              const isSelected =
                selectedSource?.kind === 'stash' && selectedSource.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedSource({ kind: 'stash', id: item.id })}
                  className={`flex flex-col rounded-lg border px-2.5 py-1.5 text-left transition ${style.border} ${style.bg} ${
                    isSelected ? 'ring-2 ring-amber-400' : 'hover:brightness-110'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] text-slate-300">
                    <span className="truncate">{getSlotLabel(lang, item.slot)}</span>
                    <span className="font-mono-num font-semibold text-white">{item.power}</span>
                  </div>
                  <div className={`mt-0.5 truncate text-xs font-bold ${style.text}`}>
                    {formatItemName(lang, item.nameKey, item.prefixKey)}
                  </div>
                  <div className="mt-0.5 truncate text-[11px] text-slate-300">
                    {getRarityLabel(lang, item.rarity)}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Right: Item Details, Stat Compare & Actions */}
      <div className="col-span-3 flex flex-col overflow-hidden rounded-xl border border-white/15 bg-[#120b1f]/95 p-2.5">
        {!selectedItem ? (
          <div className="flex flex-1 items-center justify-center p-3 text-center text-xs text-slate-300">
            {t(lang, 'selectItemHint')}
          </div>
        ) : (
          <div className="dark-scroll flex flex-1 flex-col justify-between overflow-y-auto pr-0.5">
            <div>
              <div className="text-xs text-slate-300">
                {getSlotLabel(lang, selectedItem.slot)} ·{' '}
                <span className={`font-semibold ${RARITY_COLORS[selectedItem.rarity].text}`}>
                  {getRarityLabel(lang, selectedItem.rarity)}
                </span>
              </div>
              <h3
                className={`mt-0.5 text-sm font-bold leading-snug ${
                  RARITY_COLORS[selectedItem.rarity].text
                }`}
              >
                {formatItemName(lang, selectedItem.nameKey, selectedItem.prefixKey)}
              </h3>
              {selectedItem.weaponClass && (
                <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-teal-300">
                  <Swords className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{getClassLabel(lang, selectedItem.weaponClass)}</span>
                </div>
              )}

              <div className="font-mono-num mt-2 flex items-center gap-2 border-y border-white/10 py-1 text-xs">
                <span className="font-semibold text-amber-300">
                  {t(lang, 'powerLabel')} {selectedItem.power}
                </span>
                {compareItem && (
                  <span
                    className={
                      selectedItem.power >= compareItem.power
                        ? 'text-emerald-300'
                        : 'text-rose-300'
                    }
                  >
                    ({selectedItem.power >= compareItem.power ? '+' : ''}
                    {selectedItem.power - compareItem.power})
                  </span>
                )}
              </div>

              {/* Base stats */}
              <div className="mt-1.5 space-y-1 text-xs">
                {selectedItem.baseDamage && (
                  <div className="flex justify-between text-slate-100">
                    <span>{t(lang, 'baseDamageLabel')}</span>
                    <span className="font-mono-num font-bold text-rose-300">
                      +{selectedItem.baseDamage}
                    </span>
                  </div>
                )}
                {selectedItem.baseArmor && (
                  <div className="flex justify-between text-slate-100">
                    <span>{t(lang, 'baseArmorLabel')}</span>
                    <span className="font-mono-num font-bold text-sky-300">
                      +{selectedItem.baseArmor}
                    </span>
                  </div>
                )}
                {selectedItem.baseMaxHp && (
                  <div className="flex justify-between text-slate-100">
                    <span>{t(lang, 'baseHpLabel')}</span>
                    <span className="font-mono-num font-bold text-emerald-300">
                      +{selectedItem.baseMaxHp}
                    </span>
                  </div>
                )}
              </div>

              {/* Rolled Affixes */}
              {selectedItem.affixes.length > 0 && (
                <div className="mt-2 space-y-1 border-t border-white/10 pt-1.5">
                  {selectedItem.affixes.map((af, idx) => (
                    <div
                      key={`${af.type}_${idx}`}
                      className="flex items-center gap-1.5 text-xs text-teal-200"
                    >
                      <Sparkles className="h-3 w-3 shrink-0 text-teal-400" />
                      <span>{formatAffix(lang, af.type, af.value)}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Lore */}
              <p className="mt-2 text-xs italic leading-relaxed text-slate-300">
                {t(lang, selectedItem.loreKey)}
              </p>

              {/* Compare block when inspecting stash */}
              {compareItem && (
                <div className="mt-2 rounded-lg border border-white/15 bg-black/35 p-2 text-xs">
                  <div className="flex items-center gap-1 text-slate-300">
                    <Shield className="h-3 w-3" />
                    <span>{t(lang, 'compareEquipped')}</span>
                  </div>
                  <div
                    className={`mt-0.5 truncate font-semibold ${
                      RARITY_COLORS[compareItem.rarity].text
                    }`}
                  >
                    {formatItemName(lang, compareItem.nameKey, compareItem.prefixKey)}
                  </div>
                  <div className="font-mono-num text-slate-300">
                    {t(lang, 'powerLabel')} {compareItem.power}
                  </div>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="mt-2.5 flex flex-col gap-1.5 border-t border-white/10 pt-2">
              {selectedSource?.kind === 'stash' ? (
                <>
                  {selectedItem.slot === 'ring1' || selectedItem.slot === 'ring2' ? (
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onEquip(selectedItem, 'ring1');
                          setSelectedSource({ kind: 'equipped', slot: 'ring1' });
                        }}
                        className="rounded-lg bg-rose-600 px-2 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-500"
                      >
                        {t(lang, 'equipRing1')}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onEquip(selectedItem, 'ring2');
                          setSelectedSource({ kind: 'equipped', slot: 'ring2' });
                        }}
                        className="rounded-lg bg-rose-600 px-2 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-500"
                      >
                        {t(lang, 'equipRing2')}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        onEquip(selectedItem);
                        setSelectedSource({ kind: 'equipped', slot: selectedItem.slot });
                      }}
                      className="w-full rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-500"
                    >
                      {t(lang, 'equipAction')}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      onSellItem(selectedItem);
                      setSelectedSource(null);
                    }}
                    className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-amber-500/45 bg-amber-950/45 px-3 py-1.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-900/55"
                  >
                    <Coins className="h-3.5 w-3.5 text-amber-400" />
                    <span>
                      {t(lang, 'sellAction')} (+{selectedItem.sellValue})
                    </span>
                  </button>
                </>
              ) : (
                selectedSource && (
                  <button
                    type="button"
                    onClick={() => {
                      onUnequip(selectedSource.slot);
                      setSelectedSource(null);
                    }}
                    className="w-full rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/15"
                  >
                    {t(lang, 'unequipAction')}
                  </button>
                )
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
