# Burzul Voyajes — Firestore Security Spec

## Data Invariants
1. Public visitors can ONLY read `packageRates` and `pricingSettings/current` (non-PII catalog rates).
2. Only verified admins (`email_verified == true` and email in allowlist or existing `/admins/{uid}` document) can write `packageRates`, `pricingSettings`, `costingPresets`, or `admins`.
3. `costingPresets` contains internal hotel/cab/meal costs and margins — strictly admin-only read and write.
4. `enquiries` contains guest PII (`name`, `phone`, `email`) and private CRM data (`followUpDate`, `quotedAmount`, `advancePaid`, `staffNotes`) — guests may ONLY `create` with the 12 public form fields, `source in ['hero-form', 'contact-form']`, `status == 'new'`, and `createdAt == request.time`; ONLY verified admins may `get`, `list`, `create` manual leads, `update` CRM fields, or `delete`.
5. No self-assigned admin roles in `/admins/{uid}` — only existing verified admins may add/remove admin documents.
6. Every document ID is checked by `isValidId()` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).
7. Every write validates strict keys (`hasAll` + `hasOnly` on create, `affectedKeys().hasOnly` on update), types, numeric bounds, and string sizes.

## Dirty Dozen Adversarial Payloads
1. Unauthenticated write to `/packageRates/classic-kashmir` (`priceAmount: 1`) -> DENIED
2. Authenticated non-admin write to `/packageRates/classic-kashmir` -> DENIED
3. Spoofed admin email with `email_verified: false` updating `/pricingSettings/current` -> DENIED
4. Shadow/ghost field injection (`isAdmin: true`) when creating `/enquiries/e1` -> DENIED
5. Public `list` or `get` read on `/enquiries` (PII scraping) -> DENIED
6. Public `get` or `list` read on `/costingPresets` (internal margin leak) -> DENIED
7. Guest creating `/enquiries/e2` with forged `status: 'booked'` or `staffNotes` -> DENIED
8. Guest creating `/enquiries/e3` with spoofed `createdAt` timestamp -> DENIED
9. Authenticated user adding themselves to `/admins/{selfUid}` -> DENIED
10. Admin sending invalid type (`priceAmount: "cheap"`) to `/packageRates/classic-kashmir` -> DENIED
11. Poisoned document ID (`150-char string` or special chars) in `/packageRates/{badId}` -> DENIED
12. Guest sending oversized 2KB message string to `/enquiries/e4` -> DENIED
13. Guest injecting `quotedAmount: 50000` or `source: 'walk-in'` on `/enquiries/e5` -> DENIED
14. Admin updating `createdAt` or `source` immutables on `/enquiries/e6` -> DENIED
15. Admin storing negative `advancePaid: -100` or > 1500 char `staffNotes` on `/enquiries/e7` -> DENIED
