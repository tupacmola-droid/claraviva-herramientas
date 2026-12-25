import {
  getGumroadProductId,
  isLicenseVerificationConfigured,
  isPaymentsEnabled,
} from "@/config/commerce";
import type { BillingInterval } from "@/config/pricing";
import type { LicenseResult } from "@/lib/license/types";

type FetchLike = typeof fetch;

const PROVIDER_TIMEOUT_MS = 8_000;
const GUMROAD_VERIFY = "https://api.gumroad.com/v2/licenses/verify";

async function providerFetch(
  fetchImpl: FetchLike,
  url: string,
  init: RequestInit,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PROVIDER_TIMEOUT_MS);
  try {
    return await fetchImpl(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function formBody(fields: Record<string, string>): string {
  return new URLSearchParams(fields).toString();
}

function unavailable(): LicenseResult {
  return {
    ok: false,
    status: 503,
    error:
      "Los pagos no están disponibles ahora. No se puede activar Pro ni se realiza ningún cobro.",
  };
}

async function readJson(response: Response): Promise<Record<string, unknown>> {
  try {
    return (await response.json()) as Record<string, unknown>;
  } catch {
    return {};
  }
}

function parseTimestamp(value: unknown): number | null {
  if (typeof value !== "string" || !value.trim()) return null;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function timestampInPast(value: unknown, now: number): boolean {
  if (value == null || value === "") return false;
  const parsed = parseTimestamp(value);
  // A set but unreadable end date is treated as already ended.
  if (parsed == null) return true;
  return parsed <= now;
}

/**
 * Gumroad keeps a cancelled or payment-failed membership active until the
 * paid period or free trial ends. See:
 * https://gumroad.com/help/article/76-license-keys
 * https://gumroad.com/api#licenses
 * https://gumroad.com/api#subscribers
 */
export function gumroadPurchaseActive(
  purchase: Record<string, unknown>,
  now = Date.now(),
): boolean {
  if (purchase.refunded === true) return false;
  if (purchase.chargebacked === true) return false;
  if (timestampInPast(purchase.subscription_ended_at, now)) return false;
  // Help docs: cancelled_at is the membership end date, not the request time.
  if (timestampInPast(purchase.subscription_cancelled_at, now)) return false;
  // API docs: subscription_failed_at is the last failed charge. Gumroad retries
  // before ending the membership, so a failure alone does not revoke Pro.
  return true;
}

function planFromPurchase(
  purchase: Record<string, unknown>,
): BillingInterval | "pro" {
  const recurrence =
    typeof purchase.recurrence === "string"
      ? purchase.recurrence.toLowerCase()
      : "";
  if (recurrence === "monthly") return "monthly";
  if (recurrence === "yearly") return "yearly";
  return "pro";
}

async function verifyGumroad(
  licenseKey: string,
  env: Record<string, string | undefined>,
  fetchImpl: FetchLike,
): Promise<LicenseResult> {
  const productId = getGumroadProductId(env);
  let response: Response;
  try {
    response = await providerFetch(fetchImpl, GUMROAD_VERIFY, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: formBody({
        product_id: productId,
        license_key: licenseKey,
        increment_uses_count: "false",
      }),
    });
  } catch {
    return {
      ok: false,
      status: 503,
      error: "No se ha podido comprobar la licencia. Inténtalo de nuevo.",
    };
  }

  const data = await readJson(response);
  if (data.success !== true) {
    return {
      ok: false,
      status: 400,
      error:
        typeof data.message === "string"
          ? data.message
          : "La licencia no es válida.",
    };
  }

  const purchase = (data.purchase ?? {}) as Record<string, unknown>;
  const purchaseProductId =
    purchase.product_id != null ? String(purchase.product_id) : productId;
  if (purchaseProductId !== productId) {
    return {
      ok: false,
      status: 403,
      error: "Esta licencia no corresponde a ClaraViva Herramientas.",
    };
  }
  if (!gumroadPurchaseActive(purchase)) {
    return {
      ok: false,
      status: 400,
      error: "La compra asociada a esta licencia ya no está activa.",
    };
  }

  return {
    ok: true,
    provider: "gumroad",
    instanceId: null,
    plan: planFromPurchase(purchase),
  };
}

export async function activateLicense(
  licenseKey: string,
  options: {
    env?: Record<string, string | undefined>;
    fetchImpl?: FetchLike;
  } = {},
): Promise<LicenseResult> {
  const env = options.env ?? process.env;
  const fetchImpl = options.fetchImpl ?? fetch;
  const key = licenseKey.trim();
  if (!key) {
    return { ok: false, status: 400, error: "Introduce una clave de licencia." };
  }
  if (!isPaymentsEnabled(env) || !isLicenseVerificationConfigured(env)) {
    return unavailable();
  }
  return verifyGumroad(key, env, fetchImpl);
}

export async function validateLicense(
  licenseKey: string,
  _instanceId: string | null,
  options: {
    env?: Record<string, string | undefined>;
    fetchImpl?: FetchLike;
  } = {},
): Promise<LicenseResult> {
  return activateLicense(licenseKey, options);
}

export async function deactivateLicense(
  _licenseKey: string,
  _instanceId: string | null,
  options: {
    env?: Record<string, string | undefined>;
  } = {},
): Promise<LicenseResult> {
  const env = options.env ?? process.env;
  if (!isPaymentsEnabled(env) || !isLicenseVerificationConfigured(env)) {
    return unavailable();
  }
  return {
    ok: true,
    provider: "gumroad",
    instanceId: null,
    plan: "pro",
  };
}
