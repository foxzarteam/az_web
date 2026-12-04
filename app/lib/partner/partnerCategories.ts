export const PARTNER_CATEGORIES = [
  "Individual",
  "CA / Accountant",
  "Car Dealer",
  "Insurance Agent",
  "Loan Agent / DSA",
  "Business Owner",
  "Financial Consultant",
  "Other",
] as const;

export type PartnerCategory = (typeof PARTNER_CATEGORIES)[number];

export function isPartnerCategory(raw: unknown): raw is PartnerCategory {
  return (PARTNER_CATEGORIES as readonly string[]).includes(String(raw ?? "").trim());
}
