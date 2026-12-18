/**
 * Loan apply amount floors/ceilings.
 * Keep constants + bounds helpers in sync with server/src/wallet/loan-amount.ts
 * (asserted by az_web/scripts/assert-loan-amount-sync.mjs).
 */

export const PERSONAL_LOAN_AMOUNT_MIN = 1_00_000;
export const PERSONAL_LOAN_AMOUNT_MAX = 50_00_000;
export const HOME_LOAN_AMOUNT_MIN = 1_00_000;
export const HOME_LOAN_AMOUNT_MAX = 1_00_00_000;
export const VEHICLE_LOAN_AMOUNT_MIN = 1_00_000;
export const VEHICLE_LOAN_AMOUNT_MAX = 1_00_00_000;

export function loanAmountBoundsForCategory(category?: string | null): { min: number; max: number } {
  const value = String(category ?? "")
    .trim()
    .toLowerCase()
    .replace(/-/g, "_");
  if (value.includes("vehicle") || value.includes("car")) {
    return { min: VEHICLE_LOAN_AMOUNT_MIN, max: VEHICLE_LOAN_AMOUNT_MAX };
  }
  if (value.includes("home") || value.includes("business") || value.includes("balance")) {
    return { min: HOME_LOAN_AMOUNT_MIN, max: HOME_LOAN_AMOUNT_MAX };
  }
  return { min: PERSONAL_LOAN_AMOUNT_MIN, max: PERSONAL_LOAN_AMOUNT_MAX };
}

/** Catalog limits win inside the product floor and ceiling. Missing rows use the product defaults. */
export function effectiveLoanAmountBounds(
  category: string | null | undefined,
  bounds?: { min: number; max: number } | null,
): { min: number; max: number } {
  const fallback = loanAmountBoundsForCategory(category);
  if (!bounds || !(bounds.max >= bounds.min)) return fallback;
  const min = Math.max(bounds.min, fallback.min);
  const max = Math.min(bounds.max, fallback.max);
  if (max < min) return fallback;
  return { min, max };
}

/** Midpoint of `50000_100000`-style range keys. */
export function amountFromLoanAmtRange(loanAmt: unknown): number {
  const key = String(loanAmt ?? "").trim();
  if (!key) return 0;
  const m = key.match(/^(\d+)_(\d+)$/);
  if (!m) return 0;
  const lo = Number(m[1]);
  const hi = Number(m[2]);
  if (!Number.isFinite(lo) || !Number.isFinite(hi) || hi <= 0) return 0;
  return Math.round(Math.max(0, (lo + hi) / 2) * 100) / 100;
}

/** Exact required_amount, else midpoint of legacy loan_amt range. */
export function leadLoanAmount(lead: {
  required_amount?: unknown;
  requiredAmount?: unknown;
  loan_amt?: unknown;
  loanAmt?: unknown;
}): number {
  const exact = Number(lead.required_amount ?? lead.requiredAmount);
  if (Number.isFinite(exact) && exact > 0) return exact;
  return amountFromLoanAmtRange(lead.loan_amt ?? lead.loanAmt);
}

/** Shared public/partner field error for amount vs bounds. */
export function loanAmountRangeError(
  amount: number,
  bounds: { min: number; max: number } | undefined,
  opts?: { missingRange?: boolean },
): string {
  if (opts?.missingRange) return "Amount range is not available for this loan.";
  if (!bounds || !(amount > 0)) return "";
  if (amount < bounds.min) return `Enter at least ₹${bounds.min.toLocaleString("en-IN")}`;
  if (amount > bounds.max) return `Enter up to ₹${bounds.max.toLocaleString("en-IN")}`;
  return "";
}
