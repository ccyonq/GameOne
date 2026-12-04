/**
 * Phase 0 Security Test Specification for Krasue's Torment Firestore Rules.
 * Verifies the "Dirty Dozen" adversarial payloads against /users/{userId}.
 *
 * Run against Firebase Emulator Suite:
 *   firebase emulators:exec --only firestore "npx tsx firestore.rules.test.ts"
 */

export interface SecurityPayloadTestCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  authUid: string | null;
  emailVerified: boolean;
  signInProvider: 'google.com' | 'anonymous' | 'password';
  targetPath: string;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED' | 'ALLOWED';
}

const VALID_EQUIPPED = {
  weapon: null,
  headgear: null,
  amulet: null,
  armor: null,
  gloves: null,
  boots: null,
  ring1: null,
  ring2: null,
};

const VALID_SHRINE = {
  maxHp: 0,
  baseDamage: 0,
  goldFind: 0,
  luck: 0,
  moveSpeed: 0,
  armorRevival: 0,
};

const VALID_STATS = {
  totalRuns: 0,
  victories: 0,
  totalKills: 0,
  totalGoldEarned: 0,
  bestSurvivalSec: 0,
  bossesSlain: 0,
};

export const DIRTY_DOZEN_PAYLOADS: SecurityPayloadTestCase[] = [
  {
    id: 1,
    name: 'Cross-user read attempt',
    operation: 'get',
    authUid: 'user_b',
    emailVerified: true,
    signInProvider: 'google.com',
    targetPath: '/users/user_a',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Users collection enumeration',
    operation: 'list',
    authUid: 'user_a',
    emailVerified: true,
    signInProvider: 'google.com',
    targetPath: '/users',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Identity spoofing on create (uid mismatch)',
    operation: 'create',
    authUid: 'user_a',
    emailVerified: true,
    signInProvider: 'google.com',
    targetPath: '/users/user_a',
    payload: {
      uid: 'user_b',
      spiritGold: 100,
      equipped: VALID_EQUIPPED,
      stash: [],
      altar: [],
      shrine: VALID_SHRINE,
      language: 'en',
      stats: VALID_STATS,
      schemaVersion: 1,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Shadow field injection (isAdmin)',
    operation: 'create',
    authUid: 'user_a',
    emailVerified: true,
    signInProvider: 'google.com',
    targetPath: '/users/user_a',
    payload: {
      uid: 'user_a',
      spiritGold: 100,
      equipped: VALID_EQUIPPED,
      stash: [],
      altar: [],
      shrine: VALID_SHRINE,
      language: 'en',
      stats: VALID_STATS,
      schemaVersion: 1,
      isAdmin: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Unverified email spoof write',
    operation: 'create',
    authUid: 'user_a',
    emailVerified: false,
    signInProvider: 'password',
    targetPath: '/users/user_a',
    payload: {
      uid: 'user_a',
      spiritGold: 100,
      equipped: VALID_EQUIPPED,
      stash: [],
      altar: [],
      shrine: VALID_SHRINE,
      language: 'en',
      stats: VALID_STATS,
      schemaVersion: 1,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Path variable ID poisoning',
    operation: 'get',
    authUid: 'bad$id!payload',
    emailVerified: true,
    signInProvider: 'google.com',
    targetPath: '/users/bad$id!payload',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Stash overflow (> 120 items)',
    operation: 'update',
    authUid: 'user_a',
    emailVerified: true,
    signInProvider: 'google.com',
    targetPath: '/users/user_a',
    payload: { stash: Array.from({ length: 121 }, (_, i) => ({ id: `i${i}` })) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Altar queue limit bypass (> 24 items)',
    operation: 'update',
    authUid: 'user_a',
    emailVerified: true,
    signInProvider: 'google.com',
    targetPath: '/users/user_a',
    payload: { altar: Array.from({ length: 25 }, (_, i) => ({ id: `a${i}` })) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Altar element type poisoning (string instead of map)',
    operation: 'update',
    authUid: 'user_a',
    emailVerified: true,
    signInProvider: 'google.com',
    targetPath: '/users/user_a',
    payload: { altar: ['corrupted_string_entry'] },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Negative Spirit Gold value poisoning',
    operation: 'update',
    authUid: 'user_a',
    emailVerified: true,
    signInProvider: 'google.com',
    targetPath: '/users/user_a',
    payload: { spiritGold: -999 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Client-forged timestamp on update',
    operation: 'update',
    authUid: 'user_a',
    emailVerified: true,
    signInProvider: 'google.com',
    targetPath: '/users/user_a',
    payload: { updatedAt: '1999-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Immutable createdAt / uid modification attempt',
    operation: 'update',
    authUid: 'user_a',
    emailVerified: true,
    signInProvider: 'google.com',
    targetPath: '/users/user_a',
    payload: { uid: 'hijacked_uid', schemaVersion: 99 },
    expected: 'PERMISSION_DENIED',
  },
];
