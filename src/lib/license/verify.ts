import {
  getPaymentProvider,
  isLicenseVerificationConfigured,
  isPaymentsEnabled,
  type PaymentProvider,
} from "@/config/commerce";
import type { BillingInterval } from "@/config/pricing";
import type { LicenseResult } from "@/lib/license/types";

type FetchLike = typeof fetch;

const PROVIDER_TIMEOUT_MS = 8_000;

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

const LEMON_BASE = "https://api.lemonsqueezy.com/v1/licenses";
const GUMROAD_VERIFY = "https://api.gumroad.com/v2/licenses/verify";

function clean(value: string | undefined): string {
  return value?.trim() ?? "";
}

function formBody(fields: Record<string, string>): string {
  return new URLSearchParams(fields).toString();
}

function unavailable(): LicenseResult {
  return {
    ok: false,
    status: 503,
    error:
      "Los pagos todavía no están configurados. No se puede activar Pro ni se realiza ningún cobro.",
  };
}

function planFromVariant(
  variantId: string,
  env: Record<string, string | undefined>,
): BillingInterval | "pro" {
  if (variantId && variantId === clean(env.LEMONSQUEEZY_VARIANT_ID_MONTHLY)) {
    return "monthly";
  }
  if (variantId && variantId === clean(env.LEMONSQUEEZY_VARIANT_ID_YEARLY)) {
    return "yearly";
  }
  return "pro";
}

function lemonIdsMatch(
  meta: Record<string, unknown> | undefined,
  env: Record<string, string | undefined>,
): boolean {
  const storeId = clean(env.LEMONSQUEEZY_STORE_ID);
  const monthly = clean(env.LEMONSQUEEZY_VARIANT_ID_MONTHLY);
  const yearly = clean(env.LEMONSQUEEZY_VARIANT_ID_YEARLY);
  const metaStore = meta?.store_id != null ? String(meta.store_id) : "";
  const metaVariant = meta?.variant_id != null ? String(meta.variant_id) : "";
  if (storeId && metaStore !== storeId) return false;
  const allowed = [monthly, yearly].filter(Boolean);
  if (allowed.length > 0 && !allowed.includes(metaVariant)) return false;
  return true;
}

async function readJson(response: Response): Promise<Record<string, unknown>> {
  try {
    return (await response.json()) as Record<string, unknown>;
  } catch {
    return {};
  }
}

async function activateLemon(
  licenseKey: string,
  env: Record<string, string | undefined>,
  fetchImpl: FetchLike,
): Promise<LicenseResult> {
  const response = await providerFetch(fetchImpl, `${LEMON_BASE}/activate`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: formBody({
      license_key: licenseKey,
      instance_name: "ClaraViva Herramientas",
    }),
  });
  const data = await readJson(response);
  if (!response.ok || data.activated !== true) {
    return {
      ok: false,
      status: 400,
      error:
        typeof data.error === "string"
          ? data.error
          : "No se ha podido activar la licencia.",
    };
  }
  const meta = (data.meta ?? {}) as Record<string, unknown>;
  if (!lemonIdsMatch(meta, env)) {
    return {
      ok: false,
      status: 403,
      error: "Esta licencia no corresponde a ClaraViva Herramientas.",
    };
  }
  const instance = (data.instance ?? {}) as Record<string, unknown>;
  return {
    ok: true,
    provider: "lemonsqueezy",
    instanceId: instance.id != null ? String(instance.id) : null,
    plan: planFromVariant(
      meta.variant_id != null ? String(meta.variant_id) : "",
      env,
    ),
  };
}

async function validateLemon(
  licenseKey: string,
  instanceId: string | null,
  env: Record<string, string | undefined>,
  fetchImpl: FetchLike,
): Promise<LicenseResult> {
  const fields: Record<string, string> = { license_key: licenseKey };
  if (instanceId) fields.instance_id = instanceId;
  const response = await providerFetch(fetchImpl, `${LEMON_BASE}/validate`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: formBody(fields),
  });
  const data = await readJson(response);
  if (!response.ok || data.valid !== true) {
    return {
      ok: false,
      status: 400,
      error:
        typeof data.error === "string"
          ? data.error
          : "La licencia ya no es válida.",
    };
  }
  const meta = (data.meta ?? {}) as Record<string, unknown>;
  if (!lemonIdsMatch(meta, env)) {
    return {
      ok: false,
      status: 403,
      error: "Esta licencia no corresponde a ClaraViva Herramientas.",
    };
  }
  return {
    ok: true,
    provider: "lemonsqueezy",
    instanceId,
    plan: planFromVariant(
      meta.variant_id != null ? String(meta.variant_id) : "",
      env,
    ),
  };
}

async function deactivateLemon(
  licenseKey: string,
  instanceId: string,
  fetchImpl: FetchLike,
): Promise<LicenseResult> {
  const response = await providerFetch(fetchImpl, `${LEMON_BASE}/deactivate`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: formBody({ license_key: licenseKey, instance_id: instanceId }),
  });
  const data = await readJson(response);
  if (!response.ok || data.deactivated !== true) {
    return {
      ok: false,
      status: 400,
      error:
        typeof data.error === "string"
          ? data.error
          : "No se ha podido desactivar la licencia.",
    };
  }
  return {
    ok: true,
    provider: "lemonsqueezy",
    instanceId: null,
    plan: "pro",
  };
}

function gumroadProductIds(env: Record<string, string | undefined>): Array<{
  id: string;
  plan: BillingInterval;
}> {
  const items: Array<{ id: string; plan: BillingInterval }> = [];
  const monthly = clean(env.GUMROAD_PRODUCT_ID_MONTHLY);
  const yearly = clean(env.GUMROAD_PRODUCT_ID_YEARLY);
  if (monthly) items.push({ id: monthly, plan: "monthly" });
  if (yearly) items.push({ id: yearly, plan: "yearly" });
  return items;
}

function gumroadPurchaseActive(purchase: Record<string, unknown>): boolean {
  if (purchase.refunded === true) return false;
  if (purchase.disputed === true && purchase.dispute_won !== true) return false;
  if (purchase.chargebacked === true) return false;
  if (typeof purchase.subscription_ended_at === "string" && purchase.subscription_ended_at) {
    return false;
  }
  if (typeof purchase.subscription_failed_at === "string" && purchase.subscription_failed_at) {
    return false;
  }
  return true;
}

async function verifyGumroad(
  licenseKey: string,
  env: Record<string, string | undefined>,
  fetchImpl: FetchLike,
  incrementUses: boolean,
): Promise<LicenseResult> {
  const products = gumroadProductIds(env);
  let lastError = "No se ha podido verificar la licencia.";

  for (const product of products) {
    const response = await providerFetch(fetchImpl, GUMROAD_VERIFY, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: formBody({
        product_id: product.id,
        license_key: licenseKey,
        increment_uses_count: incrementUses ? "true" : "false",
      }),
    });
    const data = await readJson(response);
    if (data.success === true) {
      const purchase = (data.purchase ?? {}) as Record<string, unknown>;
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
        plan: product.plan,
      };
    }
    if (typeof data.message === "string") lastError = data.message;
  }

  return { ok: false, status: 400, error: lastError };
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

  const provider: PaymentProvider = getPaymentProvider(env);
  if (provider === "gumroad") {
    return verifyGumroad(key, env, fetchImpl, true);
  }
  return activateLemon(key, env, fetchImpl);
}

export async function validateLicense(
  licenseKey: string,
  instanceId: string | null,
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

  if (getPaymentProvider(env) === "gumroad") {
    return verifyGumroad(key, env, fetchImpl, false);
  }
  return validateLemon(key, instanceId, env, fetchImpl);
}

export async function deactivateLicense(
  licenseKey: string,
  instanceId: string | null,
  options: {
    env?: Record<string, string | undefined>;
    fetchImpl?: FetchLike;
  } = {},
): Promise<LicenseResult> {
  const env = options.env ?? process.env;
  const fetchImpl = options.fetchImpl ?? fetch;
  if (!isPaymentsEnabled(env) || !isLicenseVerificationConfigured(env)) {
    return unavailable();
  }
  if (getPaymentProvider(env) === "gumroad") {
    return {
      ok: true,
      provider: "gumroad",
      instanceId: null,
      plan: "pro",
    };
  }
  if (!instanceId) {
    return {
      ok: false,
      status: 400,
      error: "Falta el identificador de activación.",
    };
  }
  return deactivateLemon(licenseKey.trim(), instanceId, fetchImpl);
}
