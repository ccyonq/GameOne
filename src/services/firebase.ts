import { initializeApp, FirebaseApp } from 'firebase/app';
import {
  Auth,
  getAuth,
  GoogleAuthProvider,
  linkWithPopup,
  onAuthStateChanged,
  signInAnonymously,
  signInWithPopup,
  signOut as firebaseSignOut,
  User,
} from 'firebase/auth';
import {
  doc,
  Firestore,
  getDoc,
  getDocFromServer,
  getFirestore,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import appletConfig from '../../firebase-applet-config.json';
import {
  createStarterSave,
  MAX_ALTAR_ITEMS,
  MAX_LOCKED_ALTAR_ITEMS,
  MAX_STASH_ITEMS,
} from '../data/loot';
import { EQUIPMENT_SLOTS, PlayerSave } from '../types/game';

const LOCAL_SAVE_KEY = 'krasues_torment_save_v1';
const LOCAL_GUEST_UID_KEY = 'krasues_torment_guest_uid';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

const resolvedConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || appletConfig.apiKey || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || appletConfig.authDomain || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || appletConfig.projectId || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || appletConfig.storageBucket || '',
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || appletConfig.messagingSenderId || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || appletConfig.appId || '',
  firestoreDatabaseId:
    import.meta.env.VITE_FIREBASE_DATABASE_ID || appletConfig.firestoreDatabaseId || '(default)',
};

export const isFirebaseConfigured = Boolean(
  resolvedConfig.apiKey &&
    resolvedConfig.projectId &&
    resolvedConfig.projectId !== 'remixed-project-id'
);

let app: FirebaseApp | null = null;
export let auth: Auth | null = null;
export let db: Firestore | null = null;
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

if (isFirebaseConfigured) {
  try {
    app = initializeApp({
      apiKey: resolvedConfig.apiKey,
      authDomain: resolvedConfig.authDomain,
      projectId: resolvedConfig.projectId,
      storageBucket: resolvedConfig.storageBucket,
      messagingSenderId: resolvedConfig.messagingSenderId,
      appId: resolvedConfig.appId,
    });
    db = getFirestore(app, resolvedConfig.firestoreDatabaseId);
    auth = getAuth(app);
  } catch (err) {
    console.warn('Firebase initialization skipped, using localStorage fallback:', err);
  }
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid,
      email: auth?.currentUser?.email,
      emailVerified: auth?.currentUser?.emailVerified,
      isAnonymous: auth?.currentUser?.isAnonymous,
      tenantId: auth?.currentUser?.tenantId,
      providerInfo:
        auth?.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection(): Promise<void> {
  if (!db) return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration (client is offline).');
    }
  }
}
void testConnection();

export function getOrCreateLocalGuestUid(): string {
  if (typeof window === 'undefined') return 'guest_local';
  let uid = window.localStorage.getItem(LOCAL_GUEST_UID_KEY);
  if (!uid || !/^[a-zA-Z0-9_-]{1,128}$/.test(uid)) {
    uid = `guest_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    window.localStorage.setItem(LOCAL_GUEST_UID_KEY, uid);
  }
  return uid;
}

export function loadLocalSave(uid?: string): PlayerSave {
  const effectiveUid = uid || getOrCreateLocalGuestUid();
  if (typeof window === 'undefined') return createStarterSave(effectiveUid);
  try {
    const raw = window.localStorage.getItem(LOCAL_SAVE_KEY);
    if (!raw) {
      const fresh = createStarterSave(effectiveUid);
      saveLocalSave(fresh);
      return fresh;
    }
    const parsed = JSON.parse(raw) as Partial<PlayerSave>;
    return normalizeSave(parsed, effectiveUid);
  } catch {
    const fresh = createStarterSave(effectiveUid);
    saveLocalSave(fresh);
    return fresh;
  }
}

export function saveLocalSave(save: PlayerSave): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_SAVE_KEY, JSON.stringify(save));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Ensures the save strictly adheres to firebase-blueprint.json & firestore.rules constraints.
 */
export function normalizeSave(partial: Partial<PlayerSave>, uid: string): PlayerSave {
  const fallback = createStarterSave(uid);
  const equipped = { ...fallback.equipped };
  if (partial.equipped && typeof partial.equipped === 'object') {
    for (const slot of EQUIPMENT_SLOTS) {
      const val = (partial.equipped as Record<string, unknown>)[slot];
      equipped[slot] = val && typeof val === 'object' ? (val as PlayerSave['equipped'][typeof slot]) : null;
    }
  }

  let lockCount = 0;
  const altar = Array.isArray(partial.altar)
    ? partial.altar.slice(-MAX_ALTAR_ITEMS).map((entry) => {
        const locked = Boolean(entry.locked) && lockCount < MAX_LOCKED_ALTAR_ITEMS;
        if (locked) lockCount += 1;
        return {
          ...entry,
          locked,
          buybackCost: Math.max(1, Math.floor(entry.buybackCost || 35)),
        };
      })
    : [];

  const stash = Array.isArray(partial.stash) ? partial.stash.slice(0, MAX_STASH_ITEMS) : fallback.stash;

  const clampRank = (n: unknown) => Math.max(0, Math.min(50, Math.floor(Number(n) || 0)));
  const clampNum = (n: unknown, max = 1000000000) => Math.max(0, Math.min(max, Math.floor(Number(n) || 0)));

  return {
    uid,
    spiritGold: clampNum(partial.spiritGold ?? fallback.spiritGold, 999999999),
    equipped,
    stash,
    altar,
    shrine: {
      maxHp: clampRank(partial.shrine?.maxHp),
      baseDamage: clampRank(partial.shrine?.baseDamage),
      goldFind: clampRank(partial.shrine?.goldFind),
      luck: clampRank(partial.shrine?.luck),
      moveSpeed: clampRank(partial.shrine?.moveSpeed),
      armorRevival: clampRank(partial.shrine?.armorRevival),
    },
    language: partial.language === 'th' ? 'th' : partial.language === 'en' ? 'en' : fallback.language,
    stats: {
      totalRuns: clampNum(partial.stats?.totalRuns, 1000000),
      victories: clampNum(partial.stats?.victories, 1000000),
      totalKills: clampNum(partial.stats?.totalKills, 1000000000),
      totalGoldEarned: clampNum(partial.stats?.totalGoldEarned, 1000000000),
      bestSurvivalSec: clampNum(partial.stats?.bestSurvivalSec, 100000),
      bossesSlain: clampNum(partial.stats?.bossesSlain, 1000000),
    },
    schemaVersion: 1,
  };
}

function mergeGuestIntoCloud(cloud: PlayerSave, guest: PlayerSave, targetUid: string): PlayerSave {
  // Preserve whichever progress is deeper, and combine currency/stash/shrine cleanly without losing guest progress
  const existingIds = new Set<string>();
  for (const s of EQUIPMENT_SLOTS) {
    if (cloud.equipped[s]) existingIds.add(cloud.equipped[s]!.id);
  }
  for (const it of cloud.stash) existingIds.add(it.id);

  const mergedStash = [...cloud.stash];
  for (const it of guest.stash) {
    if (!existingIds.has(it.id) && mergedStash.length < MAX_STASH_ITEMS) {
      mergedStash.push(it);
      existingIds.add(it.id);
    }
  }

  return normalizeSave(
    {
      uid: targetUid,
      spiritGold: Math.max(cloud.spiritGold, guest.spiritGold),
      equipped: cloud.stats.totalRuns >= guest.stats.totalRuns ? cloud.equipped : guest.equipped,
      stash: mergedStash,
      altar: cloud.altar.length >= guest.altar.length ? cloud.altar : guest.altar,
      shrine: {
        maxHp: Math.max(cloud.shrine.maxHp, guest.shrine.maxHp),
        baseDamage: Math.max(cloud.shrine.baseDamage, guest.shrine.baseDamage),
        goldFind: Math.max(cloud.shrine.goldFind, guest.shrine.goldFind),
        luck: Math.max(cloud.shrine.luck, guest.shrine.luck),
        moveSpeed: Math.max(cloud.shrine.moveSpeed, guest.shrine.moveSpeed),
        armorRevival: Math.max(cloud.shrine.armorRevival, guest.shrine.armorRevival),
      },
      language: guest.language || cloud.language,
      stats: {
        totalRuns: Math.max(cloud.stats.totalRuns, guest.stats.totalRuns),
        victories: Math.max(cloud.stats.victories, guest.stats.victories),
        totalKills: Math.max(cloud.stats.totalKills, guest.stats.totalKills),
        totalGoldEarned: Math.max(cloud.stats.totalGoldEarned, guest.stats.totalGoldEarned),
        bestSurvivalSec: Math.max(cloud.stats.bestSurvivalSec, guest.stats.bestSurvivalSec),
        bossesSlain: Math.max(cloud.stats.bossesSlain, guest.stats.bossesSlain),
      },
      schemaVersion: 1,
    },
    targetUid
  );
}

export async function loadCloudSave(uid: string, localFallback?: PlayerSave): Promise<PlayerSave> {
  if (!db || !auth?.currentUser || auth.currentUser.uid !== uid) {
    return localFallback ? normalizeSave(localFallback, uid) : loadLocalSave(uid);
  }

  const docPath = `users/${uid}`;
  const ref = doc(db, 'users', uid);

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const cloudSave = normalizeSave(snap.data() as Partial<PlayerSave>, uid);
      if (localFallback && localFallback.stats.totalRuns > 0 && localFallback.uid !== uid) {
        const merged = mergeGuestIntoCloud(cloudSave, localFallback, uid);
        await syncCloudSave(uid, merged, false);
        saveLocalSave(merged);
        return merged;
      }
      saveLocalSave(cloudSave);
      return cloudSave;
    }

    // First-time cloud save creation (preserve guest progress if present)
    const initial = localFallback ? normalizeSave(localFallback, uid) : createStarterSave(uid);
    await syncCloudSave(uid, initial, true);
    saveLocalSave(initial);
    return initial;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, docPath);
  }
}

export async function syncCloudSave(
  uid: string,
  save: PlayerSave,
  forceCreate = false
): Promise<void> {
  const clean = normalizeSave(save, uid);
  saveLocalSave(clean);

  if (!db || !auth?.currentUser || auth.currentUser.uid !== uid) {
    return;
  }

  const docPath = `users/${uid}`;
  const ref = doc(db, 'users', uid);

  // Strip undefined properties recursively for Firestore
  const stripUndefined = <T>(val: T): T => JSON.parse(JSON.stringify(val)) as T;
  const payload = stripUndefined(clean);

  try {
    if (forceCreate) {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return;
    }

    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        spiritGold: payload.spiritGold,
        equipped: payload.equipped,
        stash: payload.stash,
        altar: payload.altar,
        shrine: payload.shrine,
        language: payload.language,
        stats: payload.stats,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, forceCreate ? OperationType.CREATE : OperationType.UPDATE, docPath);
  }
}

export async function signInWithGoogleAndMerge(currentSave: PlayerSave): Promise<{
  user: User | null;
  save: PlayerSave;
  error?: string;
}> {
  if (!auth) {
    return { user: null, save: currentSave, error: 'Firebase not configured' };
  }

  try {
    let user: User;
    if (auth.currentUser && auth.currentUser.isAnonymous) {
      try {
        const linked = await linkWithPopup(auth.currentUser, googleProvider);
        user = linked.user;
      } catch (linkErr: unknown) {
        const code = (linkErr as { code?: string })?.code;
        if (code === 'auth/credential-already-in-use' || code === 'auth/email-already-in-use') {
          const cred = await signInWithPopup(auth, googleProvider);
          user = cred.user;
        } else {
          throw linkErr;
        }
      }
    } else {
      const cred = await signInWithPopup(auth, googleProvider);
      user = cred.user;
    }

    const merged = await loadCloudSave(user.uid, currentSave);
    return { user, save: merged };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return { user: auth.currentUser, save: currentSave, error: message };
  }
}

export async function continueAsGuestSession(): Promise<{
  user: User | null;
  isLocalOnly: boolean;
}> {
  if (!auth) return { user: null, isLocalOnly: true };
  if (auth.currentUser) return { user: auth.currentUser, isLocalOnly: false };

  try {
    const cred = await signInAnonymously(auth);
    return { user: cred.user, isLocalOnly: false };
  } catch {
    // Graceful fallback if Anonymous Auth isn't enabled in Firebase Console yet
    return { user: null, isLocalOnly: true };
  }
}

export async function signOutAccount(): Promise<void> {
  if (!auth) return;
  await firebaseSignOut(auth);
}

export function subscribeAuth(callback: (user: User | null) => void): () => void {
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}
