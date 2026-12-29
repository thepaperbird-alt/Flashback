# RetroTube Firestore Security Specification

## 1. Data Invariants
1. A `LiveTvConfig` document at `/users/{userId}/liveTvSettings/config` can ONLY be read, created, updated, or deleted by its verified owner (`request.auth.uid == userId` and `request.auth.token.email_verified == true`).
2. Only `docId == 'config'` is permitted under `/users/{userId}/liveTvSettings/{docId}`, preventing arbitrary document spamming.
3. Collection listing (`allow list`) is strictly forbidden except when disabled (`false`) because the client reads only the single known path `users/{uid}/liveTvSettings/config`.
4. `userId` and `createdAt` are immutable after creation.
5. `createdAt` and `updatedAt` must strictly equal server `request.time`.
6. Every string field enforces both type and length bounds matching `firebase-blueprint.json`, and `serverUrl` must match `^https?://[^\s@]+$`.
7. No extra/shadow fields are allowed on create or update.

## 2. "Dirty Dozen" Adversarial Payloads
1. Unauthenticated read/write of `/users/alice/liveTvSettings/config` -> DENIED.
2. Cross-user read: Bob reading `/users/alice/liveTvSettings/config` -> DENIED.
3. Cross-user write: Bob creating/updating `/users/alice/liveTvSettings/config` -> DENIED.
4. Spoofed `userId`: Alice creating with `userId: "bob"` -> DENIED.
5. Unverified email: `email_verified: false` reading or writing -> DENIED.
6. Shadow/ghost field on create: `{ ..., isAdmin: true }` -> DENIED.
7. Shadow/ghost field on update: `{ ..., role: "owner", updatedAt: serverTimestamp() }` -> DENIED.
8. Invalid `serverUrl` scheme (`javascript:alert(1)`) or embedded creds (`https://u:p@host`) -> DENIED.
9. Oversized `password` (> 256 chars) or oversized `serverUrl` (> 500 chars) -> DENIED.
10. Arbitrary `docId` (`docId: "junk_123"`) -> DENIED.
11. Mutating immutable `userId` or `createdAt` on update -> DENIED.
12. Forged client timestamp (`createdAt: new Date(0)` instead of `request.time`) -> DENIED.
