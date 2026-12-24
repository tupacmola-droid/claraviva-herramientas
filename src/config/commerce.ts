import type { BillingInterval } from "@/config/pricing";

export type PaymentProvider = "lemonsqueezy" | "gumroad";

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

export function getPaymentProvider(
  env: EnvMap = process.env,
): PaymentProvider {
  return clean(env.PAYMENT_PROVIDER).toLowerCase() === "gumroad"
    ? "gumroad"
    : "lemonsqueezy";
}

export function getCheckoutUrls(
  env: EnvMap = process.env,
): Record<BillingInterval, string> {
  const provider = getPaymentProvider(env);
  if (provider === "gumroad") {
    return {
      monthly: safeHttpsUrl(env.NEXT_PUBLIC_GUMROAD_CHECKOUT_MONTHLY_URL),
      yearly: safeHttpsUrl(env.NEXT_PUBLIC_GUMROAD_CHECKOUT_YEARLY_URL),
    };
  }
  return {
    monthly: safeHttpsUrl(env.NEXT_PUBLIC_LEMONSQUEEZY_CHECKOUT_MONTHLY_URL),
    yearly: safeHttpsUrl(env.NEXT_PUBLIC_LEMONSQUEEZY_CHECKOUT_YEARLY_URL),
  };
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
  if (getPaymentProvider(env) === "gumroad") {
    return Boolean(
      clean(env.GUMROAD_PRODUCT_ID_MONTHLY) ||
        clean(env.GUMROAD_PRODUCT_ID_YEARLY),
    );
  }
  return Boolean(
    clean(env.LEMONSQUEEZY_STORE_ID) &&
      (clean(env.LEMONSQUEEZY_VARIANT_ID_MONTHLY) ||
        clean(env.LEMONSQUEEZY_VARIANT_ID_YEARLY)),
  );
}

/** Los cobros solo están activos si hay checkout y datos para verificar licencias. */
export function isPaymentsEnabled(
  env: EnvMap = process.env,
): boolean {
  return isCheckoutConfigured(env) && isLicenseVerificationConfigured(env);
}

export function getPublicCommerceConfig(
  env: EnvMap = process.env,
): PublicCommerceConfig {
  const paymentsEnabled = isPaymentsEnabled(env);
  return {
    provider: getPaymentProvider(env),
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
