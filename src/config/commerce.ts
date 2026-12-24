import type { BillingInterval } from "@/config/pricing";
import { gumroad } from "@/config/pricing";

export type PaymentProvider = "gumroad";

export type PublicCommerceConfig = {
  provider: PaymentProvider;
  paymentsEnabled: boolean;
  checkout: Record<BillingInterval, string>;
};

function clean(value: string | undefined): string {
  return value?.trim() ?? "";
}

/** Solo se aceptan enlaces https. Cualquier otro esquema se ignora. */
export function safeHttpsUrl(value: string | undefined): string {
  const raw = clean(value);
  if (!raw) return "";
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:") return "";
    return url.toString();
  } catch {
    return "";
  }
}

export type EnvMap = Record<string, string | undefined>;

export function getPaymentProvider(): PaymentProvider {
  return "gumroad";
}

function checkoutOverride(
  env: EnvMap,
  key: string,
  fallback: string,
): string {
  const override = safeHttpsUrl(env[key]);
  return override || safeHttpsUrl(fallback);
}

export function getCheckoutUrls(
  env: EnvMap = process.env,
): Record<BillingInterval, string> {
  return {
    monthly: checkoutOverride(
      env,
      "NEXT_PUBLIC_GUMROAD_CHECKOUT_MONTHLY_URL",
      gumroad.checkoutMonthly,
    ),
    yearly: checkoutOverride(
      env,
      "NEXT_PUBLIC_GUMROAD_CHECKOUT_YEARLY_URL",
      gumroad.checkoutYearly,
    ),
  };
}

export function getGumroadProductId(env: EnvMap = process.env): string {
  return clean(env.GUMROAD_PRODUCT_ID) || gumroad.productId;
}

export function isCheckoutConfigured(
  env: EnvMap = process.env,
): boolean {
  const urls = getCheckoutUrls(env);
  return Boolean(urls.monthly || urls.yearly);
}

export function isLicenseVerificationConfigured(
  env: EnvMap = process.env,
): boolean {
  return Boolean(getGumroadProductId(env));
}

/** Los cobros están activos con los datos públicos de Gumroad, salvo que un override los deje vacíos. */
export function isPaymentsEnabled(
  env: EnvMap = process.env,
): boolean {
  if (clean(env.PAYMENTS_ENABLED).toLowerCase() === "false") return false;
  return isCheckoutConfigured(env) && isLicenseVerificationConfigured(env);
}

export function getPublicCommerceConfig(
  env: EnvMap = process.env,
): PublicCommerceConfig {
  const paymentsEnabled = isPaymentsEnabled(env);
  return {
    provider: "gumroad",
    paymentsEnabled,
    checkout: paymentsEnabled
      ? getCheckoutUrls(env)
      : { monthly: "", yearly: "" },
  };
}

export function areAdsEnabled(
  env: EnvMap = process.env,
): boolean {
  return clean(env.NEXT_PUBLIC_ADS_ENABLED).toLowerCase() === "true";
}
