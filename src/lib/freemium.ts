export const FREE_INVOICE_LIMIT = 3;
export const FREE_HISTORY_LIMIT = 3;
export const PRO_HISTORY_LIMIT = 50;

export type Plan = "free" | "pro";

export type Feature =
  | "invoiceWatermark"
  | "unlimitedInvoices"
  | "qrSvg"
  | "qrLogo"
  | "invoiceLogo"
  | "savedClients"
  | "savedProducts"
  | "csvExport"
  | "fullHistory"
  | "breakEven";

export function canUse(plan: Plan, feature: Feature): boolean {
  if (feature === "invoiceWatermark") return plan === "free";
  return plan === "pro";
}

export function invoiceLimit(plan: Plan): number | null {
  return plan === "pro" ? null : FREE_INVOICE_LIMIT;
}

export function historyLimit(plan: Plan): number {
  return plan === "pro" ? PRO_HISTORY_LIMIT : FREE_HISTORY_LIMIT;
}

export function canCreateInvoice(plan: Plan, savedCount: number): boolean {
  const limit = invoiceLimit(plan);
  if (limit === null) return true;
  return savedCount < limit;
}

export function canExportQr(plan: Plan, format: "png" | "svg"): boolean {
  if (format === "png") return true;
  return canUse(plan, "qrSvg");
}
