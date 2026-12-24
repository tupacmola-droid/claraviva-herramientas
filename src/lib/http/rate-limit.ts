type Bucket = {
  count: number;
  resetAt: number;
};

const buckets = new Map<string, Bucket>();
const MAX_BUCKETS = 5_000;

export type RateLimitResult =
  | { ok: true }
  | { ok: false; retryAfterSec: number };

function prune(now: number): void {
  if (buckets.size < MAX_BUCKETS) return;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
  if (buckets.size < MAX_BUCKETS) return;
  const oldest = buckets.keys().next().value;
  if (oldest) buckets.delete(oldest);
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const candidate =
    forwarded?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    "unknown";
  return candidate.slice(0, 64);
}

export function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
  now = Date.now(),
): RateLimitResult {
  prune(now);
  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true };
  }
  if (current.count >= limit) {
    return {
      ok: false,
      retryAfterSec: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }
  current.count += 1;
  return { ok: true };
}

export function resetRateLimitForTests(): void {
  buckets.clear();
}

export const LICENSE_IP_LIMIT = 8;
export const LICENSE_IP_WINDOW_MS = 10 * 60 * 1000;
export const LICENSE_GLOBAL_LIMIT = 60;
export const LICENSE_GLOBAL_WINDOW_MS = 60 * 1000;
export const COMMERCE_IP_LIMIT = 30;
export const COMMERCE_IP_WINDOW_MS = 60 * 1000;
export const MAX_JSON_BYTES = 4_096;
export const MAX_LICENSE_KEY_LENGTH = 128;
export const MAX_INSTANCE_ID_LENGTH = 128;

export function licenseRateLimit(request: Request, route: string): Response | null {
  const ip = clientIp(request);
  const perIp = rateLimit(
    `license:${route}:${ip}`,
    LICENSE_IP_LIMIT,
    LICENSE_IP_WINDOW_MS,
  );
  if (!perIp.ok) {
    return tooMany(perIp.retryAfterSec);
  }
  const global = rateLimit(
    "license:global",
    LICENSE_GLOBAL_LIMIT,
    LICENSE_GLOBAL_WINDOW_MS,
  );
  if (!global.ok) {
    return tooMany(global.retryAfterSec);
  }
  return null;
}

export function commerceRateLimit(request: Request): Response | null {
  const result = rateLimit(
    `commerce:${clientIp(request)}`,
    COMMERCE_IP_LIMIT,
    COMMERCE_IP_WINDOW_MS,
  );
  if (!result.ok) return tooMany(result.retryAfterSec);
  return null;
}

function tooMany(retryAfterSec: number): Response {
  return Response.json(
    {
      ok: false,
      error: "Demasiadas peticiones. Espera un momento e inténtalo de nuevo.",
    },
    {
      status: 429,
      headers: { "Retry-After": String(retryAfterSec) },
    },
  );
}

export async function readJsonBody(
  request: Request,
  maxBytes = MAX_JSON_BYTES,
): Promise<Record<string, unknown> | null> {
  const lengthHeader = request.headers.get("content-length");
  if (lengthHeader) {
    const length = Number(lengthHeader);
    if (Number.isFinite(length) && length > maxBytes) return null;
  }
  const text = await request.text();
  if (text.length > maxBytes) return null;
  try {
    const parsed: unknown = JSON.parse(text);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return null;
    }
    return parsed as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function readBoundedString(
  value: unknown,
  maxLength: number,
): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > maxLength) return null;
  return trimmed;
}
