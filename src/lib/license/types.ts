import type { BillingInterval } from "@/config/pricing";
import type { PaymentProvider } from "@/config/commerce";

export type LicenseRecord = {
  provider: PaymentProvider;
  licenseKey: string;
  instanceId: string | null;
  plan: BillingInterval | "pro";
  activatedAt: string;
  lastVerifiedAt: string;
};

export type LicenseSuccess = {
  ok: true;
  provider: PaymentProvider;
  instanceId: string | null;
  plan: BillingInterval | "pro";
};

export type LicenseFailure = {
  ok: false;
  error: string;
  status: number;
};

export type LicenseResult = LicenseSuccess | LicenseFailure;

export const LICENSE_RECHECK_MS = 24 * 60 * 60 * 1000;

export function shouldRecheckLicense(
  lastVerifiedAt: string | undefined,
  now = Date.now(),
): boolean {
  if (!lastVerifiedAt) return true;
  const parsed = Date.parse(lastVerifiedAt);
  if (!Number.isFinite(parsed)) return true;
  return now - parsed >= LICENSE_RECHECK_MS;
}
