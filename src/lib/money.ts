/** Redondeo comercial a céntimos (mitad hacia arriba, alejado de cero en negativos). */
export function roundCents(value: number): number {
  if (!Number.isFinite(value)) return 0;
  const sign = value < 0 ? -1 : 1;
  return sign * Math.round(Math.abs(value));
}

export function eurosToCents(euros: number): number {
  return roundCents(euros * 100);
}

export function centsToEuros(cents: number): number {
  return cents / 100;
}

export function percentOf(baseCents: number, ratePercent: number): number {
  return roundCents((baseCents * ratePercent) / 100);
}

export function formatMoney(cents: number): string {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    useGrouping: "always",
  }).format(cents / 100);
}

export function formatRate(rate: number): string {
  return `${new Intl.NumberFormat("es-ES", {
    maximumFractionDigits: 2,
  }).format(rate)} %`;
}

/** Acepta 12,50 o 12.50. Devuelve céntimos o null si no es un número válido. */
export function parseEuroInput(raw: string): number | null {
  const normalized = raw.trim().replace(/\s/g, "").replace(",", ".");
  if (!normalized) return null;
  if (!/^-?\d+(\.\d+)?$/.test(normalized)) return null;
  const value = Number(normalized);
  if (!Number.isFinite(value)) return null;
  return eurosToCents(value);
}

export function parseDecimalInput(raw: string): number | null {
  const normalized = raw.trim().replace(/\s/g, "").replace(",", ".");
  if (!normalized) return null;
  if (!/^-?\d+(\.\d+)?$/.test(normalized)) return null;
  const value = Number(normalized);
  if (!Number.isFinite(value)) return null;
  return value;
}
