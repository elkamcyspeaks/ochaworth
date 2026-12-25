// Simple guards for the public email functions (notify.js, subscribe.js).
//
// 1. Origin check: browsers send an Origin header on cross-site POSTs. Our
//    pages call these functions from the same site, so only requests that
//    come from the Ochaworth site are accepted. Direct calls from scripts
//    (curl, bots) have no matching Origin and get a 403. This is not a
//    cryptographic check, but it stops casual abuse of the endpoint.
// 2. Rate limits: a small in-memory counter per IP address and per email
//    address. Netlify keeps a warm function instance around for a while, so
//    this blocks fast repeated calls. Limits reset when the instance restarts,
//    so this is a basic speed bump, not a full firewall.
//
// Both work together: a normal visitor sends one request per form, far below
// the limits.

const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
export const IP_LIMIT = 5; // requests per IP per window (per function)
export const EMAIL_LIMIT = 3; // requests per email address per window
export const TEAM_ALERT_LIMIT = 15; // team inbox emails per instance per window

const buckets = new Map();

function prune(now) {
  if (buckets.size < 500) return;
  for (const [key, hits] of buckets) {
    if (!hits.some((t) => now - t < WINDOW_MS)) buckets.delete(key);
  }
}

// Returns true when the key is under the limit, false when it is over.
export function allow(key, limit, windowMs = WINDOW_MS) {
  const now = Date.now();
  const hits = (buckets.get(key) || []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    buckets.set(key, hits);
    return false;
  }
  hits.push(now);
  buckets.set(key, hits);
  prune(now);
  return true;
}

export function allowedOrigins() {
  const list = ["https://ochaworth.com", "https://www.ochaworth.com"];
  if (process.env.SITE_URL) list.push(process.env.SITE_URL.replace(/\/$/, ""));
  if (process.env.URL) list.push(process.env.URL.replace(/\/$/, ""));
  return list;
}

export function isAllowedOrigin(event) {
  const origin = event.headers?.origin || event.headers?.Origin;
  if (!origin) return false;
  return allowedOrigins().includes(origin.replace(/\/$/, ""));
}

export function clientIp(event) {
  return (
    event.headers?.["x-nf-client-connection-ip"] ||
    event.headers?.["x-forwarded-for"]?.split(",")[0]?.trim() ||
    "unknown"
  );
}

export function tooManyRequests() {
  return {
    statusCode: 429,
    headers: { "Content-Type": "application/json", "Retry-After": "600" },
    body: JSON.stringify({ error: "Too many requests. Please try again later." }),
  };
}
