import { useCallback, useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import { GameCanvasHUD } from './components/GameCanvasHUD';
import { Hub } from './components/Hub';
import {
  GameErrorBoundary,
  LandscapeGuard,
  VersionUpdateModal,
} from './components/LandscapeGuard';
import { RiskWarningModal } from './components/RiskWarningModal';
import { LANG_STORAGE_KEY } from './data/i18n';
import {
  computeHeroStats,
  getShrineUpgradeCost,
  MAX_LOCKED_ALTAR_ITEMS,
  MAX_SHRINE_RANK,
  MAX_STASH_ITEMS,
  sendItemsToAltar,
} from './data/loot';
import { soundEngine } from './services/audio';
import { enforceImmersiveFullscreen, requestImmersiveFullscreen } from './services/fullscreen';
import {
  continueAsGuestSession,
  loadCloudSave,
  loadLocalSave,
  saveLocalSave,
  signInWithGoogleAndMerge,
  signOutAccount,
  subscribeAuth,
  syncCloudSave,
} from './services/firebase';
import {
  checkForUpdate,
  CURRENT_APP_VERSION,
  forceUpdateAndReload,
} from './services/versionCheck';
import {
  EQUIPMENT_SLOTS,
  EquipmentSlot,
  HubTab,
  Item,
  PlayerSave,
  RunResult,
  ScreenMode,
  ShrineUpgradeKey,
} from './types/game';

export default function App() {
  const [save, setSave] = useState<PlayerSave>(() => loadLocalSave());
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [screen, setScreen] = useState<ScreenMode>('hub');
  const [activeTab, setActiveTab] = useState<HubTab>('play');
  const [showRiskModal, setShowRiskModal] = useState(false);

  // Strict Force Auto-Update Gate State
  const [isCheckingVersion, setIsCheckingVersion] = useState(false);
  const [updatePending, setUpdatePending] = useState(false);
  const [remoteVersion, setRemoteVersion] = useState(CURRENT_APP_VERSION);

  const heroStats = useMemo(
    () => computeHeroStats(save.equipped, save.shrine),
    [save.equipped, save.shrine]
  );

  // Persist save locally + sync to Firestore when authenticated (NEVER called during 60 FPS combat)
  const commitSave = useCallback(
    (updater: (prev: PlayerSave) => PlayerSave) => {
      setSave((prev) => {
        const next = updater(prev);
        saveLocalSave(next);
        if (firebaseUser) {
          setIsSyncing(true);
          syncCloudSave(firebaseUser.uid, next)
            .catch((err) => {
              console.error('Cloud sync failed:', err);
            })
            .finally(() => setIsSyncing(false));
        }
        return next;
      });
    },
    [firebaseUser]
  );

  // 0. Force immersive fullscreen immediately on startup and on any interaction
  useEffect(() => {
    return enforceImmersiveFullscreen();
  }, []);

  // 1. Mandatory Version Check #1: Automatically on App Startup
  useEffect(() => {
    let active = true;
    void checkForUpdate().then((res) => {
      if (!active) return;
      if (!res.upToDate) {
        setRemoteVersion(res.remoteVersion);
        setUpdatePending(true);
        void forceUpdateAndReload();
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // 2. Firebase Auth Subscription & Automatic Guest Session
  useEffect(() => {
    const unsub = subscribeAuth((user) => {
      setFirebaseUser(user);
      if (user) {
        setIsSyncing(true);
        const local = loadLocalSave();
        loadCloudSave(user.uid, local)
          .then((loaded) => {
            setSave(loaded);
            window.localStorage.setItem(LANG_STORAGE_KEY, loaded.language);
          })
          .catch((err) => {
            console.error('Failed to load cloud save:', err);
          })
          .finally(() => setIsSyncing(false));
      } else {
        // Attempt anonymous guest session (falls back gracefully to localStorage if disabled)
        void continueAsGuestSession();
      }
    });
    return unsub;
  }, []);

  const handleToggleLang = useCallback(() => {
    commitSave((prev) => {
      const nextLang = prev.language === 'th' ? 'en' : 'th';
      window.localStorage.setItem(LANG_STORAGE_KEY, nextLang);
      return { ...prev, language: nextLang };
    });
  }, [commitSave]);

  const handleSignInGoogle = useCallback(async () => {
    setAuthError(null);
    setIsSyncing(true);
    const result = await signInWithGoogleAndMerge(save);
    setIsSyncing(false);
    if (result.error) {
      setAuthError(result.error);
      return;
    }
    if (result.user) {
      setFirebaseUser(result.user);
      setSave(result.save);
      saveLocalSave(result.save);
    }
  }, [save]);

  const handleSignOut = useCallback(async () => {
    setAuthError(null);
    await signOutAccount();
    setFirebaseUser(null);
  }, []);

  // 3. Mandatory Version Check #2: Immediately when player clicks "Enter Map"
  const handleEnterMapClick = useCallback(async () => {
    if (!save.equipped.weapon) return;
    setIsCheckingVersion(true);
    const res = await checkForUpdate();
    setIsCheckingVersion(false);
    if (!res.upToDate) {
      setRemoteVersion(res.remoteVersion);
      setUpdatePending(true);
      void forceUpdateAndReload();
      return;
    }
    setShowRiskModal(true);
  }, [save.equipped.weapon]);

  const handleConfirmEnterRealm = useCallback(() => {
    soundEngine.playLevelUpGong();
    void requestImmersiveFullscreen();
    setShowRiskModal(false);
    setScreen('playing');
  }, []);

  // Equipment Actions
  const handleEquip = useCallback(
    (item: Item, targetSlot?: EquipmentSlot) => {
      soundEngine.playClick();
      commitSave((prev) => {
        const slot: EquipmentSlot = targetSlot ?? item.slot;
        const currentlyEquipped = prev.equipped[slot];
        const nextStash = prev.stash.filter((i) => i.id !== item.id);
        if (currentlyEquipped && nextStash.length < MAX_STASH_ITEMS) {
          nextStash.unshift(currentlyEquipped);
        }
        return {
          ...prev,
          equipped: {
            ...prev.equipped,
            [slot]: { ...item, slot },
          },
          stash: nextStash,
        };
      });
    },
    [commitSave]
  );

  const handleUnequip = useCallback(
    (slot: EquipmentSlot) => {
      soundEngine.playClick();
      commitSave((prev) => {
        const item = prev.equipped[slot];
        if (!item || prev.stash.length >= MAX_STASH_ITEMS) return prev;
        return {
          ...prev,
          equipped: {
            ...prev.equipped,
            [slot]: null,
          },
          stash: [item, ...prev.stash],
        };
      });
    },
    [commitSave]
  );

  const handleSellItem = useCallback(
    (item: Item) => {
      soundEngine.playXpOrb();
      commitSave((prev) => ({
        ...prev,
        spiritGold: prev.spiritGold + item.sellValue,
        stash: prev.stash.filter((i) => i.id !== item.id),
      }));
    },
    [commitSave]
  );

  const handleSellAllCommon = useCallback(() => {
    soundEngine.playXpOrb();
    commitSave((prev) => {
      let gained = 0;
      const kept = prev.stash.filter((item) => {
        if (item.rarity === 'common') {
          gained += item.sellValue;
          return false;
        }
        return true;
      });
      if (gained === 0) return prev;
      return {
        ...prev,
        spiritGold: prev.spiritGold + gained,
        stash: kept,
      };
    });
  }, [commitSave]);

  // Altar of Retrieval Actions (24-item cap, 8-lock limit)
  const handleToggleAltarLock = useCallback(
    (entryId: string) => {
      soundEngine.playClick();
      commitSave((prev) => {
        const lockedCount = prev.altar.filter((e) => e.locked).length;
        return {
          ...prev,
          altar: prev.altar.map((entry) => {
            if (entry.id !== entryId) return entry;
            if (!entry.locked && lockedCount >= MAX_LOCKED_ALTAR_ITEMS) {
              return entry;
            }
            return { ...entry, locked: !entry.locked };
          }),
        };
      });
    },
    [commitSave]
  );

  const handleAltarBuyback = useCallback(
    (entryId: string) => {
      commitSave((prev) => {
        const entry = prev.altar.find((e) => e.id === entryId);
        if (!entry || prev.spiritGold < entry.buybackCost) return prev;
        if (prev.stash.length >= MAX_STASH_ITEMS) return prev;
        soundEngine.playSpiritChime();
        return {
          ...prev,
          spiritGold: prev.spiritGold - entry.buybackCost,
          altar: prev.altar.filter((e) => e.id !== entryId),
          stash: [entry.item, ...prev.stash],
        };
      });
    },
    [commitSave]
  );

  // Spirit Shrine Permanent Upgrades
  const handleShrineUpgrade = useCallback(
    (key: ShrineUpgradeKey) => {
      commitSave((prev) => {
        const currentRank = prev.shrine[key];
        if (currentRank >= MAX_SHRINE_RANK) return prev;
        const cost = getShrineUpgradeCost(key, currentRank);
        if (prev.spiritGold < cost) return prev;
        soundEngine.playLevelUpGong();
        return {
          ...prev,
          spiritGold: prev.spiritGold - cost,
          shrine: {
            ...prev.shrine,
            [key]: currentRank + 1,
          },
        };
      });
    },
    [commitSave]
  );

  // Run End Handler (Victory vs High-Stakes Altar Loss)
  const handleFinishRun = useCallback(
    (result: RunResult) => {
      commitSave((prev) => {
        const nextStats = {
          totalRuns: prev.stats.totalRuns + 1,
          victories: prev.stats.victories + (result.victory ? 1 : 0),
          totalKills: prev.stats.totalKills + result.kills,
          totalGoldEarned: prev.stats.totalGoldEarned + result.goldEarned,
          bestSurvivalSec: Math.max(prev.stats.bestSurvivalSec, result.durationSec),
          bossesSlain: prev.stats.bossesSlain + result.bossesSlain,
        };

        if (result.victory) {
          // Safe extraction: keep all equipped gear + move collectedLoot to stash
          const nextStash = [...result.collectedLoot, ...prev.stash].slice(0, MAX_STASH_ITEMS);
          return {
            ...prev,
            spiritGold: prev.spiritGold + result.goldEarned,
            stash: nextStash,
            stats: nextStats,
          };
        }

        // Defeat: All equipped gear + unextracted run drops go to Altar of Retrieval
        const lostEquipped: Item[] = [];
        for (const slot of EQUIPMENT_SLOTS) {
          const it = prev.equipped[slot];
          if (it) lostEquipped.push(it);
        }
        const allLost = [...lostEquipped, ...result.collectedLoot];
        const nextAltar = sendItemsToAltar(prev.altar, allLost);

        return {
          ...prev,
          spiritGold: prev.spiritGold + result.goldEarned,
          equipped: {
            weapon: null,
            headgear: null,
            amulet: null,
            armor: null,
            gloves: null,
            boots: null,
            ring1: null,
            ring2: null,
          },
          altar: nextAltar,
          stats: nextStats,
        };
      });

      setScreen('hub');
      setActiveTab(result.victory ? 'equipment' : 'altar');
    },
    [commitSave]
  );

  const isSignedInGoogle = Boolean(firebaseUser && !firebaseUser.isAnonymous);

  return (
    <GameErrorBoundary>
      <div className="h-full w-full overflow-hidden bg-[#0b0714]">
        {screen === 'hub' ? (
          <Hub
            save={save}
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            onToggleLang={handleToggleLang}
            onEnterMapClick={handleEnterMapClick}
            isCheckingVersion={isCheckingVersion}
            onEquip={handleEquip}
            onUnequip={handleUnequip}
            onSellItem={handleSellItem}
            onSellAllCommon={handleSellAllCommon}
            onToggleAltarLock={handleToggleAltarLock}
            onAltarBuyback={handleAltarBuyback}
            onShrineUpgrade={handleShrineUpgrade}
            authState={{
              isSignedInGoogle,
              displayName: firebaseUser?.displayName ?? firebaseUser?.email ?? null,
              isSyncing,
              authError,
            }}
            onSignInGoogle={handleSignInGoogle}
            onSignOut={handleSignOut}
          />
        ) : (
          <GameCanvasHUD
            lang={save.language}
            onToggleLang={handleToggleLang}
            heroStats={heroStats}
            equippedAtStart={save.equipped}
            onFinishRun={handleFinishRun}
          />
        )}

        {showRiskModal && (
          <RiskWarningModal
            lang={save.language}
            equipped={save.equipped}
            onCancel={() => {
              setShowRiskModal(false);
              setActiveTab('equipment');
            }}
            onConfirm={handleConfirmEnterRealm}
          />
        )}

        <LandscapeGuard lang={save.language} />
        <VersionUpdateModal
          lang={save.language}
          visible={updatePending}
          remoteVersion={remoteVersion}
        />
      </div>
    </GameErrorBoundary>
  );
}
