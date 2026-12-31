import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/**
 * POST /api/verify-access — direct access-key verification (entry modal
 * Option A, see docs/QUALITY_ACCESS.md).
 *
 * The shared invite keys live ONLY in server-side environment variables,
 * set in the Vercel dashboard (Production): QUALITY_ACCESS_KEYS holds a
 * comma-separated list (the legacy single QUALITY_ACCESS_KEY / ACCESS_KEY
 * is also accepted). Key values are never present in this codebase and
 * never prefixed with VITE_ (a VITE_ variable would be baked into the
 * public client bundle). Invitees receive a key from the site owner
 * through a private channel and type it into the entry modal; this
 * function compares it server-side (case-sensitive) with constant-time
 * comparisons and answers only { ok: true|false }.
 *
 * Success: 200 { ok: true } + HttpOnly session cookie.
 * Failure: 401 { ok: false } (generic, no hints).
 * Not configured: 500 { ok: false } (frontend shows "unavailable").
 */

const MAX_FAILURES = 10;
const WINDOW_MS = 10 * 60 * 1000;
const COOKIE_NAME = "rifdata-access";
const COOKIE_MAX_AGE = 8 * 60 * 60; // 8 hours

/** Best-effort per-IP failure counter (serverless instances are ephemeral). */
const failures = new Map();

const digest = (value) => createHash("sha256").update(value, "utf8").digest();

/**
 * Configured invite keys from server-side env vars: QUALITY_ACCESS_KEYS
 * (comma-separated, preferred) and/or QUALITY_ACCESS_KEY / ACCESS_KEY.
 * Entries are trimmed; empty entries are dropped. Keys are case-sensitive.
 */
const getConfiguredKeys = () =>
  [
    process.env.QUALITY_ACCESS_KEYS,
    process.env.QUALITY_ACCESS_KEY,
    process.env.ACCESS_KEY,
  ]
    .filter(Boolean)
    .join(",")
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);

const getClientIp = (req) =>
  String(
    req.headers?.["x-forwarded-for"] ?? req.headers?.["x-real-ip"] ?? "unknown"
  )
    .split(",")[0]
    .trim();

const isRateLimited = (ip) => {
  const entry = failures.get(ip);
  if (!entry) return false;
  if (Date.now() - entry.windowStart > WINDOW_MS) {
    failures.delete(ip);
    return false;
  }
  return entry.count >= MAX_FAILURES;
};

const recordFailure = (ip) => {
  const now = Date.now();
  const entry = failures.get(ip);
  if (!entry || now - entry.windowStart > WINDOW_MS) {
    failures.set(ip, { count: 1, windowStart: now });
  } else {
    entry.count += 1;
  }
};

const send = (res, status, payload, extraHeaders = {}) => {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
    ...extraHeaders,
  });
  res.end(JSON.stringify(payload));
};

/** Vercel pre-parses JSON bodies into req.body; fall back to the raw stream. */
const readBody = async (req) => {
  if (req.body !== undefined && req.body !== null) {
    return typeof req.body === "string" ? JSON.parse(req.body) : req.body;
  }
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : {};
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    send(res, 405, { ok: false }, { Allow: "POST" });
    return;
  }

  const keys = getConfiguredKeys();
  if (keys.length === 0) {
    console.error("[verify-access] QUALITY_ACCESS_KEY(S) not configured");
    send(res, 500, { ok: false });
    return;
  }

  let password = "";
  try {
    const body = await readBody(req);
    password = typeof body?.password === "string" ? body.password : "";
  } catch {
    send(res, 400, { ok: false });
    return;
  }

  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    send(res, 429, { ok: false }, { "Retry-After": String(WINDOW_MS / 1000) });
    return;
  }

  // Constant-time compare against every configured key (no early exit).
  const passwordDigest = digest(password);
  let matchedKey = null;
  for (const key of keys) {
    if (timingSafeEqual(passwordDigest, digest(key))) matchedKey = key;
  }

  if (!matchedKey) {
    recordFailure(ip);
    send(res, 401, { ok: false });
    return;
  }

  failures.delete(ip);
  const token = createHmac("sha256", matchedKey)
    .update("rifdata-quality-access:v1")
    .digest("hex");
  send(
    res,
    200,
    { ok: true },
    {
      "Set-Cookie":
        `${COOKIE_NAME}=${token}; HttpOnly; Secure; SameSite=Lax; ` +
        `Path=/; Max-Age=${COOKIE_MAX_AGE}`,
    }
  );
}
