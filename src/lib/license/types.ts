import type { BillingInterval } from "@/config/pricing";
import type { PaymentProvider } from "@/config/commerce";

export type LicenseRecord = {
  provider: PaymentProvider;
  licenseKey: string;
  instanceId: string | null;
  plan: BillingInterval | "pro";
  activatedAt: string;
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
