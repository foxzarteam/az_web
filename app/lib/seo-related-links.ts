import { normalizeKeywordPath } from "./seo-keywords.ts";

export type RelatedLink = {
  path: string;
  /** Keyword-rich crawlable anchor text (not exact-match spam). */
  anchor: string;
};

/** Trailing-slash href (matches next.config trailingSlash) — keep local to avoid seo.ts cycles. */
function hrefFor(path: string): string {
  if (!path || path === "/") return "/";
  const clean = path.startsWith("/") ? path : `/${path}`;
  return clean.endsWith("/") ? clean : `${clean}/`;
}

/**
 * Contextual internal links for each indexable page.
 * Keep 4–6 links; no self-links; prefer parent/sibling/tool relationships.
 */
const RELATED_BY_PATH: Record<string, RelatedLink[]> = {
  "/": [
    { path: "/products/personal-loan", anchor: "Apply personal loan online" },
    { path: "/products/home-loan", anchor: "Home loan in India" },
    { path: "/products/credit-card", anchor: "Apply credit card online" },
    { path: "/products/insurance", anchor: "Compare insurance online" },
    { path: "/check-eligibility", anchor: "Quick loan eligibility check" },
    { path: "/emi-calculator", anchor: "Quick EMI calculator" },
  ],
  "/products": [
    { path: "/products/loans", anchor: "Compare loans online in India" },
    { path: "/products/personal-loan", anchor: "Personal loan up to ₹50 lakh" },
    { path: "/products/business-loan", anchor: "Business loan for MSMEs" },
    { path: "/products/credit-card", anchor: "Lifetime-free credit cards" },
    { path: "/products/insurance", anchor: "Life, health & motor insurance" },
    { path: "/check-eligibility", anchor: "Free eligibility check" },
  ],
  "/products/loans": [
    { path: "/products/personal-loan", anchor: "Apply personal loan online" },
    { path: "/products/home-loan", anchor: "Compare home loans" },
    { path: "/products/vehicle-loan", anchor: "Vehicle loan for car & taxi" },
    { path: "/products/business-loan", anchor: "Apply business loan online" },
    { path: "/check-eligibility", anchor: "Quick loan eligibility check" },
    { path: "/emi-calculator", anchor: "Loan EMI calculator" },
  ],
  "/products/personal-loan": [
    { path: "/products/loans", anchor: "Compare loans online" },
    { path: "/products/home-loan", anchor: "Apply home loan online" },
    { path: "/products/business-loan", anchor: "MSME business loan" },
    { path: "/check-eligibility", anchor: "Personal loan eligibility check" },
    { path: "/emi-calculator", anchor: "Personal loan EMI calculator" },
    { path: "/products/credit-card", anchor: "Apply credit card in India" },
  ],
  "/products/home-loan": [
    { path: "/products/balance-transfer-topup", anchor: "Home loan balance transfer & top-up" },
    { path: "/products/loans", anchor: "Compare loans from banks & NBFCs" },
    { path: "/products/personal-loan", anchor: "Personal loan in India" },
    { path: "/check-eligibility", anchor: "Home loan eligibility check" },
    { path: "/emi-calculator", anchor: "Home loan EMI calculator" },
    { path: "/lending-network", anchor: "Bank & NBFC lending partners" },
  ],
  "/products/balance-transfer-topup": [
    { path: "/products/home-loan", anchor: "Apply home loan online" },
    { path: "/products/loans", anchor: "Compare loans online India" },
    { path: "/products/personal-loan", anchor: "Personal loan eligibility" },
    { path: "/check-eligibility", anchor: "Balance transfer eligibility" },
    { path: "/emi-calculator", anchor: "Quick EMI calculator" },
    { path: "/lending-network", anchor: "Trusted loan partners" },
  ],
  "/products/vehicle-loan": [
    { path: "/products/loan-against-car", anchor: "Loan against car online" },
    { path: "/products/loans", anchor: "Compare loans online" },
    { path: "/products/personal-loan", anchor: "Apply personal loan online" },
    { path: "/products/insurance", anchor: "Car insurance renewal" },
    { path: "/check-eligibility", anchor: "Vehicle loan eligibility" },
    { path: "/emi-calculator", anchor: "Car loan EMI calculator" },
  ],
  "/products/loan-against-car": [
    { path: "/products/vehicle-loan", anchor: "Vehicle loan online" },
    { path: "/products/personal-loan", anchor: "Personal loan up to 50 lakh" },
    { path: "/products/business-loan", anchor: "Working capital loan" },
    { path: "/check-eligibility", anchor: "Loan against car eligibility" },
    { path: "/products/loans", anchor: "Compare loans online India" },
    { path: "/emi-calculator", anchor: "EMI calculator online" },
  ],
  "/products/business-loan": [
    { path: "/products/personal-loan", anchor: "Apply personal loan online" },
    { path: "/products/home-loan", anchor: "Home loan in India" },
    { path: "/products/loans", anchor: "Compare loans online" },
    { path: "/check-eligibility", anchor: "Business loan eligibility" },
    { path: "/lending-network", anchor: "Partner lenders in India" },
    { path: "/become-partner", anchor: "Become a DSA partner" },
  ],
  "/products/insurance": [
    { path: "/products", anchor: "All financial products" },
    { path: "/products/credit-card", anchor: "Apply credit card online" },
    { path: "/products/personal-loan", anchor: "Personal loan in India" },
    { path: "/products/vehicle-loan", anchor: "Vehicle loan & motor cover" },
    { path: "/contact", anchor: "Insurance support online" },
    { path: "/about", anchor: "About our finance platform" },
  ],
  "/products/credit-card": [
    { path: "/products", anchor: "Loans, cards & insurance" },
    { path: "/products/insurance", anchor: "Compare insurance online" },
    { path: "/products/personal-loan", anchor: "Apply personal loan online" },
    { path: "/check-eligibility", anchor: "Credit card eligibility check" },
    { path: "/lending-network", anchor: "Bank partners in India" },
    { path: "/contact", anchor: "Credit card help" },
  ],
  "/check-eligibility": [
    { path: "/products/personal-loan", anchor: "Apply personal loan online" },
    { path: "/products/home-loan", anchor: "Apply home loan online" },
    { path: "/products/business-loan", anchor: "Apply business loan online" },
    { path: "/products/loans", anchor: "Compare loans online India" },
    { path: "/emi-calculator", anchor: "Quick EMI calculator" },
    { path: "/products/loan-against-car", anchor: "Loan against car eligibility" },
  ],
  "/emi-calculator": [
    { path: "/products/personal-loan", anchor: "Personal loan EMI" },
    { path: "/products/home-loan", anchor: "Home loan EMI options" },
    { path: "/products/vehicle-loan", anchor: "Car loan EMI" },
    { path: "/check-eligibility", anchor: "Free eligibility check" },
    { path: "/tax-saving-calculator", anchor: "Tax calculator FY 2026-27" },
    { path: "/products/loans", anchor: "Compare loan options" },
  ],
  "/tax-saving-calculator": [
    { path: "/emi-calculator", anchor: "EMI calculator online" },
    { path: "/products/personal-loan", anchor: "Personal loan in India" },
    { path: "/products", anchor: "Financial products online" },
    { path: "/check-eligibility", anchor: "Quick loan eligibility check" },
    { path: "/about", anchor: "About Apni Zaroorat" },
    { path: "/contact", anchor: "Contact our team" },
  ],
  "/lending-network": [
    { path: "/products/personal-loan", anchor: "Apply personal loan online" },
    { path: "/products/business-loan", anchor: "MSME business loan" },
    { path: "/products", anchor: "Compare products online" },
    { path: "/become-partner", anchor: "DSA partner program" },
    { path: "/check-eligibility", anchor: "Check loan eligibility" },
    { path: "/about", anchor: "Finance platform in India" },
  ],
  "/about": [
    { path: "/products", anchor: "Loans, credit cards & insurance" },
    { path: "/lending-network", anchor: "Our lending network" },
    { path: "/contact", anchor: "Contact Apni Zaroorat" },
    { path: "/become-partner", anchor: "Become a DSA partner in India" },
    { path: "/products/personal-loan", anchor: "Apply personal loan online" },
    { path: "/check-eligibility", anchor: "Quick eligibility check" },
  ],
  "/contact": [
    { path: "/about", anchor: "About Apni Zaroorat" },
    { path: "/become-partner", anchor: "DSA partnership inquiry" },
    { path: "/products/personal-loan", anchor: "Loan support — apply personal loan" },
    { path: "/products/insurance", anchor: "Insurance support online" },
    { path: "/products", anchor: "Browse financial products" },
    { path: "/partner-terms", anchor: "Partner terms for DSAs" },
  ],
  "/become-partner": [
    { path: "/partner-terms", anchor: "DSA partner terms" },
    { path: "/lending-network", anchor: "Bank & NBFC partners" },
    { path: "/contact", anchor: "Contact for partnership" },
    { path: "/products", anchor: "Products you can refer" },
    { path: "/products/personal-loan", anchor: "Refer personal loans" },
    { path: "/about", anchor: "About our platform" },
  ],
  "/terms-and-conditions": [
    { path: "/privacy-policy", anchor: "Privacy policy & data protection" },
    { path: "/partner-terms", anchor: "Partner terms for DSAs" },
    { path: "/", anchor: "Apni Zaroorat home" },
    { path: "/contact", anchor: "Contact us" },
    { path: "/about", anchor: "About Us" },
    { path: "/products", anchor: "Financial products" },
  ],
  "/privacy-policy": [
    { path: "/terms-and-conditions", anchor: "Terms & conditions" },
    { path: "/partner-terms", anchor: "Partner agreement" },
    { path: "/contact", anchor: "Contact Apni Zaroorat" },
    { path: "/", anchor: "Apply loans & insurance online" },
    { path: "/about", anchor: "About our finance platform" },
    { path: "/products", anchor: "Browse products" },
  ],
  "/partner-terms": [
    { path: "/become-partner", anchor: "Become a DSA partner online" },
    { path: "/terms-and-conditions", anchor: "Website terms of use" },
    { path: "/privacy-policy", anchor: "Data protection policy" },
    { path: "/contact", anchor: "Partnership contact" },
    { path: "/lending-network", anchor: "Lending partners in India" },
    { path: "/about", anchor: "About Apni Zaroorat" },
  ],
};

export function relatedLinksForPath(path: string): RelatedLink[] {
  const key = normalizeKeywordPath(path);
  const links = RELATED_BY_PATH[key] ?? [];
  return links
    .filter((link) => normalizeKeywordPath(link.path) !== key)
    .map((link) => ({
      path: hrefFor(link.path),
      anchor: link.anchor,
    }));
}

/** Incoming link audit helper for verification scripts. */
export function relatedLinkGraph(): { from: string; to: string; anchor: string }[] {
  const edges: { from: string; to: string; anchor: string }[] = [];
  for (const [from, links] of Object.entries(RELATED_BY_PATH)) {
    for (const link of links) {
      edges.push({ from, to: normalizeKeywordPath(link.path), anchor: link.anchor });
    }
  }
  return edges;
}
