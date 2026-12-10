import { normalizeKeywordPath } from "./seo-keywords.ts";

export type PageSeoCopy = {
  title: string;
  description: string;
  /** Short unique label for nav, footer, breadcrumbs, JSON-LD sitelinks. */
  sitelink: string;
};

/** Indexable pages — titles/descriptions as shipped for Google SERP + sitelinks. */
export const PAGE_SEO: Record<string, PageSeoCopy> = {
  "/": {
    sitelink: "Home",
    title: "Apni Zaroorat - Apply Loans, Credit Cards & Insurance",
    description:
      "Compare and apply online for personal, home, business & car loans, FD credit cards, and insurance across India. Check eligibility & EMI in minutes.",
  },
  "/products": {
    sitelink: "Products",
    title: "Explore Loans, Credit Cards & Insurance - Apni Zaroorat",
    description:
      "Browse all financial products in one place—personal, home, vehicle & business loans, lifetime-free credit cards, and insurance across India.",
  },
  "/products/loans": {
    sitelink: "Loans",
    title: "Compare & Apply for Loans Online - Apni Zaroorat",
    description:
      "Looking for a personal, home, vehicle, or business loan? Compare trusted Indian lenders, check eligibility online, and apply easily.",
  },
  "/products/personal-loan": {
    sitelink: "Personal Loan",
    title: "Personal Loan from ₹5 Lakh to ₹50 Lakh - Apni Zaroorat",
    description:
      "Get a personal loan from ₹5 lakh to ₹50 lakh with simple digital steps. Check your eligibility in 60 seconds and compare top Indian lenders.",
  },
  "/products/home-loan": {
    sitelink: "Home Loan",
    title: "Apply Home Loan Online in India - Check Eligibility",
    description:
      "Buying or building your dream home? Check home loan eligibility, compare top bank interest rates, and apply online with Apni Zaroorat.",
  },
  "/products/vehicle-loan": {
    sitelink: "Vehicle Loan",
    title: "Vehicle Loan Online - Car, Taxi, Tractor & Commercial",
    description:
      "Get easy financing for a new or used car, taxi, tractor, commercial vehicle, or construction equipment. Check eligibility online in India.",
  },
  "/products/loan-against-car": {
    sitelink: "Loan Against Car",
    title: "Loan Against Car Online - Get up to 150% Car Value",
    description:
      "Need urgent funds? Get a loan against your existing car up to 150% valuation. Keep driving your car, enjoy quick approval, and check eligibility online.",
  },
  "/products/business-loan": {
    sitelink: "Business Loan",
    title: "Business Loan Online in India - Fast MSME Funding",
    description:
      "Expand your business or manage working capital with collateral-free business loans. Check eligibility and compare Indian lenders online.",
  },
  "/products/insurance": {
    sitelink: "Insurance",
    title: "Buy Life, Health & Motor Insurance Online - Apni Zaroorat",
    description:
      "Protect your family and vehicle with the right plan. Compare life, health, car, and bike insurance quotes online from trusted Indian insurers.",
  },
  "/products/credit-card": {
    sitelink: "Credit Card",
    title: "Apply FD Credit Card & Lifetime Free Cards Online",
    description:
      "Build your CIBIL score with an FD-backed credit card (no income proof needed) or apply for lifetime-free HDFC, IDFC & Axis cards online.",
  },
  "/check-eligibility": {
    sitelink: "Check Eligibility",
    title: "Check Loan Eligibility Free - No CIBIL Score Impact",
    description:
      "Find out how much loan you can get in under 60 seconds. Enter your monthly income and EMIs for a free estimate with zero CIBIL impact.",
  },
  "/emi-calculator": {
    sitelink: "EMI Calculator",
    title: "Free Loan EMI Calculator Online - Apni Zaroorat",
    description:
      "Plan your loan smartly. Adjust loan amount, interest rate, and tenure to calculate your exact monthly EMI and total interest in seconds.",
  },
  "/tax-saving-calculator": {
    sitelink: "Tax Calculator",
    title: "Income Tax Calculator FY 2026-27 - New vs Old Regime",
    description:
      "Confused between New and Old tax regimes? Calculate your FY 2026-27 tax instantly with 80C, 80D, HRA, NPS, and standard deduction.",
  },
  "/banking-partners": {
    sitelink: "Banking Partners",
    title: "Our Banking & Lending Partners - Apni Zaroorat",
    description:
      "Meet the banks, NBFCs, and insurance companies partnered with Apni Zaroorat to bring verified financial products across India.",
  },
  "/about": {
    sitelink: "About Us",
    title: "About Apni Zaroorat - Your A to Z Finance Platform",
    description:
      "Based in Jaipur, Apni Zaroorat (apnizaroorat.com) simplifies loans, credit cards, and insurance with transparent digital tools across India.",
  },
  "/contact": {
    sitelink: "Contact Us",
    title: "Contact Apni Zaroorat - Customer & Partner Support",
    description:
      "Have questions about your loan, card, or insurance application? Reach out to Apni Zaroorat’s Jaipur support team via call, email, or form.",
  },
  "/become-partner": {
    sitelink: "Become a Partner",
    title: "Become a Loan & Insurance Partner - Earn with Us",
    description:
      "Start or grow your financial distribution business with Apni Zaroorat. Refer loans, credit cards, and insurance across India and earn commissions.",
  },
  "/terms-and-conditions": {
    sitelink: "Terms & Conditions",
    title: "Terms & Conditions - Apni Zaroorat",
    description:
      "Read the terms and conditions governing the use of Apni Zaroorat’s website, financial calculators, and loan or insurance services.",
  },
  "/privacy-policy": {
    sitelink: "Privacy Policy",
    title: "Privacy Policy & Data Protection - Apni Zaroorat",
    description:
      "Learn how Apni Zaroorat collects, safeguards, and uses your personal and financial details when you check eligibility or apply online.",
  },
  "/refund-policy": {
    sitelink: "Refund Policy",
    title: "Refund & Cancellation Policy - Apni Zaroorat",
    description:
      "Check Apni Zaroorat’s refund and cancellation rules for loan, credit card, and insurance applications processed on our platform.",
  },
  "/disclaimer": {
    sitelink: "Disclaimer",
    title: "Platform Disclaimer - Apni Zaroorat",
    description:
      "Read Apni Zaroorat’s disclaimer regarding third-party lender approvals, illustrative EMI and tax calculators, and our aggregator role.",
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
