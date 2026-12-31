# Quality Portal (`/quality`) — Server-Side Access Control

Status: **entry gate + direct-key verification implemented; email OTP flow not yet implemented.**
This document is the implementation contract for the remaining Vercel-side work.

## Why this is needed

The site is a static SPA: everything shipped to the browser (including the
Quality page code and sample data) can be read by any visitor. The route
guard in `src/App.tsx` and the request form in
`src/components/landing/QualityGateway.tsx` are therefore **UX only** — they
keep casual visitors out and collect requests, but they are not security.

Formerly, two passwords were hardcoded in the client bundle. They have been
removed and must be treated as **compromised**: rotate them anywhere they
were reused, and do not reintroduce client-side password checks (a
`VITE_…` variable is baked into the bundle and equally exposed).

Owner decision (2026-12-30): the shared invite key is intentionally retained —
they now live only in the server-side `QUALITY_ACCESS_KEYS` env var (comma-separated)
(checked by `api/verify-access.js`), never in code shipped to browsers.
Residual risk acknowledged: anyone who captured the previously published
value still knows it. Rotating later is a one-variable change in Vercel —
no code change, no redeploy of the bundle content.

## Current flow (implemented)

1. On load, the site entry gate (`QualityGatewayModal`) covers the whole
   site — restored at the owner's request, as it was before. The content
   underneath is hidden (`invisible` + `aria-hidden`) until the visitor
   enters. It reappears on the next full page load.
2. **Option A — Direct Access Key:** the key is sent to the server
   (`POST /api/verify-access`, see below). On a verified response the
   gate closes and the `/quality` route guard is also unlocked
   (`grantQualityAccess()` in `src/lib/accessRequest.ts`). The endpoint
   (`api/verify-access.js`) is implemented; if the server secret is not
   configured it answers "verification unavailable".
3. **Option B — Request Institutional Access:** the visitor submits
   name, company and corporate email. `src/lib/accessRequest.ts`
   validates the form (free email providers are rejected) and sends it
   to `info@rifdata.com` via EmailJS, reusing the quote-form template
   variables (`{{subject}}`, `{{email_body}}`, …). On success the modal
   shows a confirmation with an "Enter Website" button that closes the
   gate for the current page load. Submitting this form does NOT unlock
   `/quality`.
4. Visiting `/quality` additionally shows the access-request gateway
   page (`QualityGateway`) until the route guard flag is set.

The RifData team verifies institutions out-of-band and provisions
access manually (or issues an access key verified by `/api/verify-access`).

## Target flow (to implement on Vercel)

Keep the current entry gate and request form, then add real verification:

0. **`POST /api/verify-access`** (Vercel Function) — backs Option A of the
   entry modal. **Implemented** in `api/verify-access.js`.
   - Body: `{ "password": "..." }`, rate-limited per IP.
   - Compares against secrets stored ONLY in Vercel env vars
     (`QUALITY_ACCESS_KEYS`, comma-separated), using constant-time comparisons.
   - Success: `200 { "ok": true }` + HttpOnly session cookie.
     Failure: `401 { "ok": false }` with generic copy.
   - The frontend already calls this endpoint; until it exists the
     password option simply reports that verification is unavailable.

1. **`POST /api/send-otp`** (Vercel Function)
   - Body: `{ "email": "..." }` — corporate domains only (reject the same
     free providers as `src/lib/quoteForm.ts`), rate-limited per IP/email.
   - Generates a 6-digit code; stores only a **hash** (per-email salt,
     ~10 min expiry) in Vercel KV / Upstash Redis — never in the repo.
   - Sends the code by email (e.g. Resend) from a verified RifData domain.
   - There is **no** `/api/send-otp` in this repo today; the old client-side
     OTP (generated and displayed in the browser) has been removed entirely.

2. **`POST /api/verify-otp`** (Vercel Function)
   - Body: `{ "email": "...", "code": "..." }`.
   - On success: sets an **HttpOnly, Secure, SameSite=Lax** signed session
     cookie (short expiry, e.g. 8h) and returns `{ "ok": true }`.
   - On failure: generic error, constant generic copy, attempt counter.

3. **Frontend wiring**
   - After verification succeeds, call `grantQualityAccess()`
     (`src/lib/accessRequest.ts`) so the SPA guard renders the page, and
     reload/revalidate the session cookie on navigation.
   - Add a "verify your email" step to `QualityGateway` that calls the two
     endpoints above. Until the endpoints exist, the gateway must keep
     showing the request-form flow only — never a fake success.

4. **(Optional, stronger) Edge Middleware**
   - `middleware.ts` matching `/quality`: without a valid session cookie,
     rewrite to the gateway. Note this protects the route shell; truly
     confidential payloads should also be served from authenticated API
     routes instead of being bundled into the JS.

## Vercel environment variables (server-side only)

Set these in the Vercel dashboard — never prefix them with `VITE_`:

- `QUALITY_ACCESS_KEYS` — shared invite/partner entry keys for Option A,
  comma-separated when more than one (the legacy single `QUALITY_ACCESS_KEY`
  is also accepted); compared only server-side by `api/verify-access.js`.
  Keys are case-sensitive. Never commit values; never prefix them with `VITE_`
- `OTP_SECRET` — long random secret used to hash codes / sign cookies
- `RESEND_API_KEY` (or SMTP credentials) — transactional email provider
- `KV_REST_API_URL` / `KV_REST_API_TOKEN` (or Upstash equivalents) — OTP store

## Checklist

- [x] Create `/api/verify-access` (direct access key, entry modal Option A) — `api/verify-access.js`; set `QUALITY_ACCESS_KEYS` in Vercel (Production) and redeploy
- [ ] Create `/api/send-otp` + `/api/verify-otp` functions
- [ ] Add email-code verification step to the gateway UI
- [ ] (Optional) Edge middleware protection for `/quality`
- [ ] Rotate any credential that reused the old committed passwords
