/** Same numbers as server/src/wallet/loan-amount.ts. Used only when a product row has no limits. */

export const PERSONAL_LOAN_AMOUNT_MIN = 5_00_000;
export const PERSONAL_LOAN_AMOUNT_MAX = 50_00_000;
export const HOME_LOAN_AMOUNT_MIN = 5_00_000;
export const HOME_LOAN_AMOUNT_MAX = 10_00_00_000;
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
  category?: string | null,
  bounds?: { min: number; max: number } | null,
): { min: number; max: number } {
  const fallback = loanAmountBoundsForCategory(category);
  if (!bounds || !(bounds.max >= bounds.min)) return fallback;
  const min = Math.max(bounds.min, fallback.min);
  const max = Math.min(bounds.max, fallback.max);
  if (max < min) return fallback;
  return { min, max };
}
