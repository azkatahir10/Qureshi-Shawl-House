# QHS Storefront Security Specification

## 1. Data Invariants
1. **Catalog Integrity**: Only verified admins may create, edit, or delete `/products/{productId}`. Public visitors may read active catalog items.
2. **Review Authenticity**: Reviews under `/products/{productId}/reviews/{reviewId}` must reference an existing product, match `authorId == request.auth.uid`, enforce rating 1–5, and use server timestamps (`request.time`).
3. **Strict PII Isolation**: Shipping profiles under `/users/{userId}/private/{docId}` contain PII (email, phone, street address) and are readable/writable strictly by `request.auth.uid == userId` or verified admin.
4. **Order Identity & Lifecycle**: Orders under `/orders/{orderId}` must have `userId == request.auth.uid` and `status == 'pending'` on creation. List queries strictly enforce `resource.data.userId == request.auth.uid || isAdmin()`.
5. **Client Order Cancellation Only**: Non-admin clients may only transition their own order from `pending` -> `cancelled`, modifying solely `['status', 'updatedAt']`. Terminal states (`delivered`, `cancelled`) are locked against non-admin mutation.
6. **Privilege Hardening**: Admin privileges require `request.auth.token.email_verified == true` matching the bootstrapped store owner email OR membership in `/admins/{uid}`. `/admins/{uid}` is strictly read-only from client SDKs.
7. **Shadow Field Prevention**: Every `create` uses both `hasAll([...])` and `hasOnly([...])`; every `update` uses `isValid[Entity](incoming())` AND `affectedKeys().hasOnly([...])`.
8. **Temporal Integrity**: All `createdAt` and `updatedAt` fields must equal `request.time`.

## 2. The "Dirty Dozen" Payloads (Must Return PERMISSION_DENIED)
1. **Identity Spoofing on Order**: Create `/orders/ord_spoof` with `userId: "victim_uid"` while authenticated as `"attacker_uid"`.
2. **Status Shortcutting on Order Create**: Create `/orders/ord_free` with `status: "delivered"`.
3. **Shadow Field Injection on Profile**: Update `/users/u1/private/profile` including ghost field `isAdmin: true`.
4. **Cross-User PII Read**: Authenticated user `"u2"` runs `getDoc('/users/u1/private/profile')`.
5. **Unscoped Order List Scraping**: Non-admin runs `getDocs(collection(db, 'orders'))` without `where('userId', '==', uid)`.
6. **Self-Assigned Admin Escalation**: Authenticated user creates `/admins/{theirUid}`.
7. **Unverified Admin Email Spoof**: User with `email: "azka.tahir.professional@gmail.com"` and `email_verified: false` attempts to write `/products/p1`.
8. **Client Modifying Order Total**: Client updates `/orders/ord_1` changing `total` from `240` to `1`.
9. **Cancelling a Shipped Order**: Client attempts to change order status from `shipped` to `cancelled`.
10. **Path Variable ID Poisoning**: Attempt to write `/products/` with a 1,500-char ID or invalid characters (`foo$bar`).
11. **Timestamp Forgery**: Create `/orders/ord_ts` with client-forged `createdAt` in 2020 instead of `serverTimestamp()`.
12. **Unbounded Array / Type Poisoning**: Create `/orders/ord_big` with `items` containing 50 entries or `price: "free"`.
