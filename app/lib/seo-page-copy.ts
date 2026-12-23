import { normalizeKeywordPath } from "./seo-keywords.ts";

export type PageSeoCopy = {
  title: string;
  description: string;
  /** Short unique label for nav, footer, breadcrumbs, JSON-LD sitelinks. */
  sitelink: string;
};

/** Indexable pages — titles/descriptions as shipped for Google SERP + sitelinks.
 *  Constraints (scripts/test-seo.ts): title 20–70 chars, description 70–155 chars, unique.
 */
export const PAGE_SEO: Record<string, PageSeoCopy> = {
  "/": {
    sitelink: "Home",
    title: "Loans, Credit Cards & Insurance in India | Apni Zaroorat",
    description:
      "Apni Zaroorat is an A to Z finance platform in India. Apply online for loans, credit cards, and insurance with trusted banking and financial partners.",
  },
  "/products": {
    sitelink: "Products",
    title: "Apply Loans, Credit Cards & Insurance Online | Apni Zaroorat",
    description:
      "Compare personal, home, vehicle and business loans, credit cards and insurance in one place. Choose a product and apply online in a few quick steps.",
  },
  "/products/loans": {
    sitelink: "Loans",
    title: "Compare Loans Online in India | Apni Zaroorat",
    description:
      "Compare personal, home, vehicle and business loans from partner banks and NBFCs in India. Check eligibility quickly and apply online.",
  },
  "/products/personal-loan": {
    sitelink: "Personal Loan",
    title: "Apply Personal Loan Online up to ₹50 Lakh | Apni Zaroorat",
    description:
      "Apply online for a personal loan from ₹1 lakh to ₹50 lakh in India. Check eligibility quickly and get matched with partner lenders.",
  },
  "/products/home-loan": {
    sitelink: "Home Loan",
    title: "Home Loan in India: Apply Online & Compare | Apni Zaroorat",
    description:
      "Apply online for a new home loan or construction loan in India. Check eligibility and compare EMI options across partner banks.",
  },
  "/products/balance-transfer-topup": {
    sitelink: "Balance Transfer & Top-Up",
    title: "Home Loan Balance Transfer & Top-Up Online | Apni Zaroorat",
    description:
      "Check eligibility for home loan or LAP balance transfer with top-up. Compare partner bank and NBFC offers in India and apply online.",
  },
  "/products/vehicle-loan": {
    sitelink: "Vehicle Loan",
    title: "Vehicle Loan Online: Car, Taxi & Commercial | Apni Zaroorat",
    description:
      "Finance a new or used car, taxi, tractor or commercial vehicle in India. Compare flexible tenures and apply online with a quick eligibility check.",
  },
  "/products/loan-against-car": {
    sitelink: "Loan Against Car",
    title: "Loan Against Car: Quick Eligibility Check | Apni Zaroorat",
    description:
      "Get funds against your car without selling it. Check eligibility quickly, compare partner lender offers in India and apply online.",
  },
  "/products/business-loan": {
    sitelink: "Business Loan",
    title: "Business Loan in India: Apply Online | Apni Zaroorat",
    description:
      "Apply online for secured or unsecured business loans for working capital, machinery or expansion. Compare MSME loan options in India.",
  },
  "/products/insurance": {
    sitelink: "Insurance",
    title: "Life, Health & Motor Insurance Online | Apni Zaroorat",
    description:
      "Compare term life, health, car and commercial vehicle insurance plans online in India. Check coverage benefits and get a quick quote.",
  },
  "/products/credit-card": {
    sitelink: "Credit Card",
    title: "Apply for Credit Cards Online in India | Apni Zaroorat",
    description:
      "Apply online for FD-backed or lifetime-free credit cards in India. Compare rewards and offers from partner banks and check eligibility quickly.",
  },
  "/check-eligibility": {
    sitelink: "Check Eligibility",
    title: "Quick Loan Eligibility Check Online | Apni Zaroorat",
    description:
      "Enter your income, age and EMIs to check loan eligibility quickly and free. See matching loan offers in India and apply online.",
  },
  "/emi-calculator": {
    sitelink: "EMI Calculator",
    title: "Quick EMI Calculator Online in India | Apni Zaroorat",
    description:
      "Free EMI calculator for home, personal and car loans. Enter amount, rate and tenure to see your monthly EMI and compare loan options.",
  },
  "/tax-saving-calculator": {
    sitelink: "Tax Calculator",
    title: "Income Tax Calculator FY 2026-27: Old vs New | Apni Zaroorat",
    description:
      "Calculate your income tax online for FY 2026-27 in India. Compare old vs new regime slabs, deductions and tax savings quickly.",
  },
  "/lending-network": {
    sitelink: "Our Lending Network",
    title: "Bank & NBFC Lending Partners in India | Apni Zaroorat",
    description:
      "See the banks, NBFCs and finance partners behind Apni Zaroorat. Compare and apply online for loans, credit cards and insurance in India.",
  },
  "/about": {
    sitelink: "About Us",
    title: "About Us – Finance Platform in India | Apni Zaroorat",
    description:
      "Learn how Apni Zaroorat helps individuals and MSMEs compare and apply online for loans, credit cards and insurance in India.",
  },
  "/contact": {
    sitelink: "Contact Us",
    title: "Contact Us – Loan, Card & Insurance Support | Apni Zaroorat",
    description:
      "Questions on loans, credit cards or insurance? Reach our team in India for quick application support or DSA partnership inquiries.",
  },
  "/become-partner": {
    sitelink: "Become a Partner",
    title: "Become a DSA Partner Online in India | Apni Zaroorat",
    description:
      "Apply online to join Apni Zaroorat as a DSA partner. Refer loans, credit cards and insurance, track leads and earn payouts as per partner terms.",
  },
  "/terms-and-conditions": {
    sitelink: "Terms & Conditions",
    title: "Terms & Conditions | Apni Zaroorat",
    description:
      "Read the terms governing use of the Apni Zaroorat website, financial product information, calculators and online services in India.",
  },
  "/privacy-policy": {
    sitelink: "Privacy Policy",
    title: "Privacy Policy & Data Protection | Apni Zaroorat",
    description:
      "Read how Apni Zaroorat collects, uses, stores and protects your personal and financial information when you apply online.",
  },
  "/partner-terms": {
    sitelink: "Partner Terms",
    title: "Partner Terms for DSAs & Financial Partners | Apni Zaroorat",
    description:
      "Read the terms for DSAs and financial partners in India who refer loans and credit cards online through Apni Zaroorat.",
  },
};

export function pageSeoCopy(path: string): PageSeoCopy {
  const key = normalizeKeywordPath(path);
  const copy = PAGE_SEO[key];
  if (!copy) {
    throw new Error(`Missing PAGE_SEO copy for path: ${path}`);
  }
  return copy;
}

export function seoSitelink(path: string, fallback: string): string {
  return PAGE_SEO[normalizeKeywordPath(path)]?.sitelink ?? fallback;
}
