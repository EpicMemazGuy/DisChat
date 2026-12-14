# Security Specification & Threat Model

## Data Invariants
1. A Message must belong to a valid channel matching its path `/channels/{channelId}/messages/{messageId}`.
2. A Message cannot exceed 2000 characters and must have a valid non-empty username (1-32 chars) and author userId.
3. Message creation must use the server timestamp `request.time`.
4. Message updates are strictly limited to reaction state modifications (`reactions` map only).
5. Document IDs must conform to alphanumeric plus underscore/hyphen format (`isValidId`).
6. Presence updates must only modify the sender's designated userId record with server timestamp `updatedAt`.

## Dirty Dozen Payloads Handled
1. Oversized content attack (>2000 characters) -> Rejected by length constraint.
2. Ghost/shadow field injection (e.g. `isAdmin: true` in message) -> Rejected by `hasOnly` key constraint.
3. Empty content or empty username -> Rejected by `size() >= 1` boundary check.
4. Client timestamp forgery -> Rejected by `createdAt == request.time`.
5. Channel hijacking (message posted with mismatched `channelId`) -> Rejected by `incoming().channelId == channelId`.
6. Message text tampering on update -> Blocked by `affectedKeys().hasOnly(['reactions'])`.
7. Non-string author injection -> Blocked by `data.userName is string`.
8. Massive document ID injection (DoS) -> Blocked by `isValidId(id)`.
9. Arbitrary presence field spoofing -> Blocked by strict schema validation.
10. Presence status spoofing (unsupported status) -> Blocked by `status in ['online', 'idle', 'dnd', 'offline']`.
11. Unauthorized channel deletion -> Blocked by default deny / read-only channel permissions.
12. Top-level catch-all access -> Blocked by `match /{document=**} { allow read, write: if false; }`.
