/**
 * Deterministic integer minor-unit currency calculations.
 * Avoids floating-point drift across quotation creation, preview, and PDF export.
 */

export const SUPPORTED_CURRENCIES = ["KES", "USD", "EUR", "GBP"] as const;
export type SupportedCurrency = (typeof SUPPORTED_CURRENCIES)[number];

export interface QuotationCalcLine {
  quantity: number;
  unitPriceMinor: number;
}

export interface QuotationCalcTotals {
  lineTotalsMinor: number[];
  subtotalMinor: number;
  discountMinor: number;
  taxableMinor: number;
  taxMinor: number;
  totalMinor: number;
}

/**
 * Parse a decimal major-unit string (e.g. "12500.50" or "12,500") into exact minor units (1250050).
 */
export function majorToMinor(input: string | number): number {
  const raw = String(input).replace(/,/g, "").trim();
  if (!raw) return 0;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0) return 0;
  return Math.round(parsed * 100);
}

/**
 * Format integer minor units into a major-unit decimal string without currency symbol (e.g. "12500.50").
 */
export function minorToMajorString(minor: number): string {
  const safe = Number.isFinite(minor) ? Math.round(minor) : 0;
  return (safe / 100).toFixed(2);
}

/**
 * Format integer minor units for human display (e.g. "KES 12,500.00").
 */
export function formatMoneyMinor(minor: number | null | undefined, currency = "KES"): string {
  if (minor === null || minor === undefined || !Number.isFinite(minor)) return "—";
  const safe = Math.round(minor);
  const absMajor = Math.abs(safe) / 100;
  const formatted = new Intl.NumberFormat("en-KE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(absMajor);
  const sign = safe < 0 ? "-" : "";
  return `${sign}${currency.toUpperCase()} ${formatted}`;
}

/**
 * Deterministic quotation totals mirroring public.save_quotation_with_items() SQL RPC exactly.
 */
export function calculateQuotationTotals(params: {
  items: QuotationCalcLine[];
  discountType: "none" | "fixed" | "percent";
  discountValue: number; // major units if fixed, percentage 0-100 if percent
  taxRateBps: number; // integer basis points, e.g. 1600 = 16%
}): QuotationCalcTotals {
  const lineTotalsMinor = params.items.map((item) => {
    const qty = Math.max(0.01, Number.isFinite(item.quantity) ? item.quantity : 1);
    const price = Math.max(0, Math.round(Number.isFinite(item.unitPriceMinor) ? item.unitPriceMinor : 0));
    return Math.round(qty * price);
  });

  const subtotalMinor = lineTotalsMinor.reduce((acc, n) => acc + n, 0);

  let discountMinor = 0;
  if (params.discountType === "fixed") {
    const fixedMinor = Math.max(0, Math.round((Number.isFinite(params.discountValue) ? params.discountValue : 0) * 100));
    discountMinor = Math.min(subtotalMinor, fixedMinor);
  } else if (params.discountType === "percent") {
    const pct = Math.min(100, Math.max(0, Number.isFinite(params.discountValue) ? params.discountValue : 0));
    discountMinor = Math.min(subtotalMinor, Math.round((subtotalMinor * pct) / 100));
  }

  const taxableMinor = Math.max(0, subtotalMinor - discountMinor);
  const bps = Math.min(10000, Math.max(0, Math.round(Number.isFinite(params.taxRateBps) ? params.taxRateBps : 0)));
  const taxMinor = Math.round((taxableMinor * bps) / 10000);
  const totalMinor = taxableMinor + taxMinor;

  return {
    lineTotalsMinor,
    subtotalMinor,
    discountMinor,
    taxableMinor,
    taxMinor,
    totalMinor,
  };
}

/**
 * Reliable reading time calculation from structured article blocks (~220 wpm).
 */
export function estimateReadingTimeMinutes(blocks: Array<{ heading?: string; paragraphs?: string[]; bullets?: string[] }>): number {
  const text = blocks
    .map((b) => [b.heading ?? "", ...(b.paragraphs ?? []), ...(b.bullets ?? [])].join(" "))
    .join(" ")
    .trim();
  if (!text) return 1;
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}
