# Farewell Letters — Firestore Security Specification

## 1. Data Invariants
1. **PII Isolation**: `users/{uid}` holds the user's email and may only be read or written by `request.auth.uid == uid`; `list` is denied.
2. **One Note Per Role**: `notes/{noteId}` enforces `noteId == request.auth.uid + '_' + incoming().type` (`thankyou` or `farewell`) and requires the author's user profile to exist.
3. **Immutable Ownership & Timestamps**: `authorId`, `type`, `visibility`, and `createdAt` cannot be modified after creation; `createdAt`/`updatedAt` must equal `request.time`.
4. **Atomic No-Self-Stamping**: A user cannot stamp their own note (`authorId != request.auth.uid`), can hold at most 1 stamp per note (`notes/{noteId}/stamps/{uid}`), and `notes/{noteId}.stampCount` may only change by `+1` or `-1` atomically with the stamp create/delete.
5. **Private Stamp Index Sync**: `users/{uid}/stamps/{noteId}` is strictly owner-only and atomically coupled via `existsAfter` to `notes/{noteId}/stamps/{uid}`.
6. **Verified Moderation Reports**: `reports/{reportId}` is create-only for verified users targeting an existing note, with zero client read/update/delete access.

## 2. The Dirty Dozen Adversarial Payloads (Must All Be Denied)
1. **Cross-User PII Read**: User B executes `get /users/userA`.
2. **User Directory Scrape**: Any user executes `list /users`.
3. **Shadow Field Injection on Profile**: User A creates `/users/userA` with extra field `isAdmin: true`.
4. **Author Spoofing on Note Create**: User B creates `/notes/userA_thankyou` with `authorId: "userA"`.
5. **Pre-Inflated Stamp Count**: User A creates `/notes/userA_thankyou` with `stampCount: 99`.
6. **Duplicate Note Bypass**: User A creates `/notes/custom_id_123` with `type: "thankyou"` (breaks deterministic `{uid}_{type}` invariant).
7. **Self-Stamping Attack**: User A attempts to create `/notes/userA_thankyou/stamps/userA` and increment `stampCount`.
8. **Double-Stamp / +5 Stamp Jump**: User B attempts to update `/notes/userA_thankyou` setting `stampCount: existing + 5` or updating `stampCount` without creating their stamp document.
9. **Note Hijack / Type Mutation**: User A updates `/notes/userA_thankyou` attempting to change `type` to `"farewell"` or mutate `stampCount`.
10. **Oversized Payload / Resource Poisoning**: User A writes a 2000-char `text` or 200-char invalid `noteId` with special characters.
11. **Backdated Timestamp Forgery**: User A writes `createdAt` set to a client timestamp instead of `request.time`.
12. **Report Tampering / Scraping**: User A attempts `list /reports` or `delete /reports/rep1`, or reports a non-existent `noteId`.
