# Security Specification — Krasue's Torment Firestore Rules

## 1. Data Invariants
1. **Strict Ownership (`/users/{userId}`)**: A player may ONLY read, create, update, or delete their own save document where `request.auth.uid == userId` and `incoming().uid == request.auth.uid`.
2. **No Enumeration**: `allow list` is explicitly denied (`false`) on `/users/{userId}` and globally via the default-deny catch-all.
3. **Verified Identity or Anonymous Guest**: Writes require either a verified email token (`request.auth.token.email_verified == true`) or an authentic Firebase Anonymous provider (`request.auth.token.firebase.sign_in_provider == 'anonymous'`).
4. **Immutable Core Fields**: `uid`, `createdAt`, and `schemaVersion` cannot be modified after creation.
5. **Server Timestamp Integrity**: `createdAt == request.time` on create; `updatedAt == request.time` on create and update.
6. **Strict Volumetric Bounds**:
   - `userId` and `uid` must match `^[a-zA-Z0-9_\-]+$` and be `<= 128` chars.
   - `spiritGold` must be an integer `>= 0` and `<= 999999999`.
   - `equipped` must be a map containing strictly the 8 equipment slot keys (`weapon`, `headgear`, `amulet`, `armor`, `gloves`, `boots`, `ring1`, `ring2`).
   - `stash` must be a list of `<= 120` elements (and first element must be a map if non-empty).
   - `altar` must be a list of `<= 24` elements (and first element must be a map if non-empty).
   - `shrine` must contain strictly the 6 permanent upgrade rank keys (`0..50`).
   - `language` must be `'en'` or `'th'`.
   - `stats` must contain strictly the 6 non-negative numeric counters.
   - No shadow/ghost keys allowed (`keys().hasAll(...) && keys().hasOnly(...)`).

## 2. The "Dirty Dozen" Adversarial Payloads (All Must Return PERMISSION_DENIED)
1. **Cross-User Read**: User B attempts `get(/users/userA)` -> DENIED (`request.auth.uid != userId`).
2. **Collection Enumeration**: User A attempts `list(/users)` -> DENIED (`allow list: if false`).
3. **Identity Spoofing on Create**: User A writes `/users/userA` with `{ uid: "userB", ... }` -> DENIED (`incoming().uid == request.auth.uid`).
4. **Shadow Field Injection**: User A adds `{ isAdmin: true }` or `{ role: "superadmin" }` to `/users/userA` -> DENIED (`keys().hasOnly(...)` and `affectedKeys().hasOnly(...)`).
5. **Unverified Email Spoof**: User with email provider and `email_verified: false` attempts write -> DENIED (`isVerifiedOrAnonymous()`).
6. **ID Poisoning**: Document path `/users/invalid$id!with..huge..junk` -> DENIED (`isValidId(userId)`).
7. **Stash Array Overflow (Denial of Wallet)**: User A submits `stash` with 121 entries -> DENIED (`data.stash.size() <= 120`).
8. **Altar Queue Limit Bypass**: User A submits `altar` with 25 entries -> DENIED (`data.altar.size() <= 24`).
9. **Altar/Stash Element Type Poisoning**: User A submits `altar: ["corrupt-string"]` -> DENIED (`data.altar[0] is map`).
10. **Negative or Overflow Currency**: User A submits `spiritGold: -500` or `spiritGold: 999999999999` -> DENIED.
11. **Client Timestamp Forgery**: User A submits `updatedAt` in the past/future instead of `request.time` -> DENIED.
12. **Immutable Field Tampering**: User A attempts to change `createdAt`, `uid`, or `schemaVersion` on update -> DENIED.

## 3. Red Team Audit Checklist
- Shadow Update Test: PASS (strict `hasOnly` on create + `affectedKeys().hasOnly` on every update action).
- Email Spoofing Test: PASS (`email_verified == true` enforced for all non-anonymous providers).
- PII Blanket Test: PASS (no blanket reads; strict owner-only `get`, no `list`).
- Query Trust Test: PASS (`allow list: if false` on `/users`).
- Value Poisoning Test: PASS (`isValidPlayerSave(incoming())` wraps the entire `allow update` block).
