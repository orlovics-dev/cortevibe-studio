# Security Specification — CorteVibe Studio Firestore Rules

## 1. Data Invariants
1. **Billing Configuration (`/appConfig/billing`)**: Only a verified admin (`orlovics@gmail.com` with `email_verified == true` or a UID present in `/admins/{uid}`) may create or update `/appConfig/billing`. Checkout URLs must be empty or strict `https://` URLs (blocking `javascript:` and `data:` schemes).
2. **User Entitlement Isolation (`/users/{userId}`)**:
   - A user can only `get` their own document (`request.auth.uid == userId`); PII (`email`) is never readable by other non-admin users.
   - Only admins can `list` `/users`.
   - On self-registration (`create`), a non-admin user MUST start with `plan == 'free'`, `planStatus == 'active'`, `billingCycle == 'none'`, `exportsThisMonth == 0`, `uid == userId == request.auth.uid`, and server timestamps (`createdAt == request.time`, `updatedAt == request.time`).
   - On `update`, a non-admin user can ONLY modify profile fields (`displayName`, `photoURL`, `updatedAt`) or increment `exportsThisMonth` by 1. Non-admins are strictly forbidden from modifying `plan`, `planStatus`, `billingCycle`, `uid`, `email`, or `createdAt`.
3. **Payment Confirmation Requests (`/paymentRequests/{requestId}`)**:
   - A verified user can only create a request with `userId == request.auth.uid`, `status == 'pending'`, `adminNote == ''`, and an existing `/users/{uid}` account document.
   - Users can only `get` or `list` payment requests where `resource.data.userId == request.auth.uid` (admins can read/list all).
   - Only admins can `update` (approve/reject) or `delete` payment requests. Once a request reaches a terminal status (`approved` or `rejected`), non-admins cannot alter it and admin updates are strictly schema-validated.
4. **Admin Allowlist (`/admins/{adminUid}`)**: Never writable by non-admins; only readable by the matching admin or another verified admin.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Self-Upgrade on Signup**: Non-admin creates `/users/{uid}` with `{ "plan": "pro", "planStatus": "active" }`.
2. **Self-Upgrade via Update**: Non-admin updates `/users/{uid}` changing `plan` from `"free"` to `"agency"`.
3. **Shadow Field Injection**: Non-admin updates `/users/{uid}` adding `"isAdmin": true` or `"role": "admin"`.
4. **PII Snooping (`get`)**: User A tries to `get` `/users/{userB}` to read User B's email.
5. **PII Directory Scraping (`list`)**: Non-admin runs `list` on `/users`.
6. **Unverified Admin Email Spoof**: Request with `token.email == 'orlovics@gmail.com'` and `token.email_verified == false` attempts to write `/appConfig/billing`.
7. **Unauthorized Checkout Link Hijack**: Non-admin attempts to update `/appConfig/billing` with their own `pixKey` or `proMonthlyCheckoutUrl`.
8. **XSS Checkout URL Injection**: Admin or attacker submits `proMonthlyCheckoutUrl: "javascript:alert(1)"`.
9. **Payment Request Self-Approval on Create**: Non-admin creates `/paymentRequests/req1` with `"status": "approved"`.
10. **Payment Request Impersonation**: User A creates `/paymentRequests/req2` with `"userId": "userB"`.
11. **Payment Request Unscoped List**: User A lists `/paymentRequests` without `where("userId", "==", userA)`.
12. **Path / Resource Poisoning**: Attacker writes document ID containing illegal characters (`../admin`) or > 128 chars, or injects forged `createdAt` not equal to `request.time`.
