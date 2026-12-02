# Shora Firestore Security Specification

## 1. Data Invariants
1. Every document in `/learners/{learnerId}` belongs strictly to the verified Firebase Auth user whose `uid === learnerId`, with `createdAt` immutable and equal to `request.time`.
2. PII (`email`, `displayName`, `role`) is isolated in `/userPrivate/{userId}` and can only be read by the document owner or verified admin (`mutesiphilmon@gmail.com` or `/admins/{uid}`).
3. Users cannot self-assign `role: 'educator'` on creation or update.
4. Every `/quizAttempts/{attemptId}` document requires an existing parent `/learners/{request.auth.uid}` record (`exists()`), is immutable (`allow update, delete: if false`), and binds `uid == request.auth.uid`.
5. No `allow list` block performs `get()` or `exists()` calls; queries must filter by owner UID unless the caller is verified admin.

## 2. Adversarial Payloads Covered
1. Unauthenticated read/write to `/learners/{id}`.
2. Unverified email (`email_verified: false`) pretending to be `mutesiphilmon@gmail.com`.
3. Owner spoofing (`uid: 'other_user'` on create).
4. Shadow field injection (`isAdmin: true` or `bonusHackerField: 999`).
5. Updating immutable `createdAt` or `uid` on `/learners/{id}`.
6. Oversized `explorerName` (> 32 chars) or invalid `learnerId` path (> 128 chars or special characters).
7. Self-promotion in `/userPrivate/{uid}` with `role: 'educator'`.
8. Cross-user `get` on `/userPrivate/{otherUid}`.
9. Blanket `list` query on `/learners` or `/quizAttempts` by non-admin learner.
10. Orphan `/quizAttempts/{id}` creation without an existing `/learners/{uid}` parent.
11. Mutating or deleting a submitted `/quizAttempts/{id}` record.
12. Exceeding list bounds (`completedQuestIds.size() > 10`) or wrong element types.
