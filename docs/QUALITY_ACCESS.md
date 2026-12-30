# Quality Portal (`/quality`) — Server-Side Access Control

Status: **frontend gate only — server-side enforcement is NOT yet implemented.**
This document is the implementation contract for the Vercel-side work.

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

## Current flow (implemented)

1. The public site is fully browsable — no entry modal on load.
2. Visiting `/quality` shows the access-request gateway.
3. The visitor submits name, company, corporate email and an optional note.
4. `src/lib/accessRequest.ts` validates the form (free email providers are
   rejected) and sends it to `info@rifdata.com` via EmailJS, reusing the
   quote-form template variables (`{{subject}}`, `{{email_body}}`, …).
5. The RifData team verifies the institution out-of-band and provisions
   access manually.

## Target flow (to implement on Vercel)

Keep the current request form as step 1–4, then add real verification:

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

- `OTP_SECRET` — long random secret used to hash codes / sign cookies
- `RESEND_API_KEY` (or SMTP credentials) — transactional email provider
- `KV_REST_API_URL` / `KV_REST_API_TOKEN` (or Upstash equivalents) — OTP store

## Checklist

- [ ] Create `/api/send-otp` + `/api/verify-otp` functions
- [ ] Add email-code verification step to the gateway UI
- [ ] (Optional) Edge middleware protection for `/quality`
- [ ] Rotate any credential that reused the old committed passwords
