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
    title: "Apni Zaroorat | Loans, Credit Cards & Insurance Online",
    description:
      "Compare all types of loans, credit cards, and insurance online. Check your eligibility and choose the right financial solution with Apni Zaroorat.",
  },
  "/products": {
    sitelink: "Products",
    title: "Financial Products: Loans, Cards & Insurance | Apni Zaroorat",
    description:
      "Explore personal loans, business loans, credit cards and insurance plans in India. Compare features and apply online with Apni Zaroorat.",
  },
  "/products/loans": {
    sitelink: "Loans",
    title: "Apply for Loans Online – Personal, Home & Vehicle | Apni Zaroorat",
    description:
      "Compare personal, home, vehicle and business loans from top banks and NBFCs. Check eligibility and apply online easily with Apni Zaroorat.",
  },
  "/products/personal-loan": {
    sitelink: "Personal Loan",
    title: "Personal Loan Online | Check Eligibility | Apni Zaroorat",
    description:
      "Check personal loan eligibility online for medical, travel, wedding or urgent needs. The partner lender sets the amount and tenure after you apply.",
  },
  "/products/home-loan": {
    sitelink: "Home Loan",
    title: "Home Loan & Balance Transfer Online | Apni Zaroorat",
    description:
      "Apply for a new home loan, construction loan or home loan balance transfer. Compare interest rates and EMI options across partner banks.",
  },
  "/products/balance-transfer-topup": {
    sitelink: "Balance Transfer & Top-Up",
    title: "Home Loan & LAP Balance Transfer + Top-Up | Save Lakhs on EMI",
    description:
      "Check home loan or LAP balance transfer and Top-Up eligibility. Compare bank and NBFC offers. This inquiry does not trigger a hard CIBIL check.",
  },
  "/products/vehicle-loan": {
    sitelink: "Vehicle Loan",
    title: "Car & Commercial Vehicle Loan Online | Apni Zaroorat",
    description:
      "Finance new or used cars, taxis, tractors and commercial vehicles with flexible tenures. Compare vehicle loan offers on Apni Zaroorat.",
  },
  "/products/loan-against-car": {
    sitelink: "Loan Against Car",
    title: "Loan Against Car – Instant Funds on Existing Car | Apni Zaroorat",
    description:
      "Unlock your car's value for personal or business needs without selling it. Compare loan against car offers and eligibility on Apni Zaroorat.",
  },
  "/products/business-loan": {
    sitelink: "Business Loan",
    title: "Business Loan Online for MSMEs & Startups | Apni Zaroorat",
    description:
      "Get unsecured and secured business loans for working capital, machinery or expansion. Compare MSME loan options on Apni Zaroorat.",
  },
  "/products/insurance": {
    sitelink: "Insurance",
    title: "Life, Health & Motor Insurance Plans Online | Apni Zaroorat",
    description:
      "Compare term life, health, car and commercial vehicle insurance policies. Check coverage benefits and secure your family or vehicle online.",
  },
  "/products/credit-card": {
    sitelink: "Credit Card",
    title: "Best Credit Cards & FD-Backed Cards Online | Apni Zaroorat",
    description:
      "Compare lifetime-free, cashback, rewards and FD-backed credit cards from leading banks. Check eligibility and apply online easily.",
  },
  "/check-eligibility": {
    sitelink: "Check Eligibility",
    title: "Check Loan Eligibility Online Free | Apni Zaroorat",
    description:
      "Check your loan eligibility in minutes based on monthly income, age and existing EMIs. Find matching loan offers on Apni Zaroorat.",
  },
  "/emi-calculator": {
    sitelink: "EMI Calculator",
    title: "Loan EMI Calculator – Calculate Monthly EMI Online | Apni Zaroorat",
    description:
      "Calculate monthly EMI, total interest and repayment schedule for personal, home, car and business loans with our free EMI calculator.",
  },
  "/tax-saving-calculator": {
    sitelink: "Tax Calculator",
    title: "Income Tax Calculator FY 2026-27 (Old vs New) | Apni Zaroorat",
    description:
      "Calculate income tax for FY 2026-27 and compare old vs. new tax regime slabs, deductions and tax savings online on Apni Zaroorat.",
  },
  "/lending-network": {
    sitelink: "Our Lending Network",
    title: "Our Lending Network | Apni Zaroorat",
    description:
      "Explore trusted banks, NBFCs and financial institutions partnered with Apni Zaroorat to offer loans, credit cards and insurance products.",
  },
  "/about": {
    sitelink: "About Us",
    title: "About Apni Zaroorat – Digital Financial Marketplace",
    description:
      "Learn about Apni Zaroorat, our mission and how we simplify loans, credit cards and insurance comparison for individuals and MSMEs in India.",
  },
  "/contact": {
    sitelink: "Contact Us",
    title: "Contact Us – Customer Support & Queries | Apni Zaroorat",
    description:
      "Contact Apni Zaroorat for loan assistance, credit card queries, insurance support or DSA partnership inquiries. We are here to help.",
  },
  "/become-partner": {
    sitelink: "Become a Partner",
    title: "Become a DSA & Financial Partner – Earn With Us | Apni Zaroorat",
    description:
      "Join Apni Zaroorat as a DSA and financial partner. Refer loans, credit cards and insurance, track leads online and earn attractive payouts.",
  },
  "/terms-and-conditions": {
    sitelink: "Terms & Conditions",
    title: "Terms & Conditions | Apni Zaroorat",
    description:
      "Read the terms and conditions governing website access, financial product information, calculators and online services on Apni Zaroorat.",
  },
  "/privacy-policy": {
    sitelink: "Privacy Policy",
    title: "Privacy Policy & Data Protection | Apni Zaroorat",
    description:
      "Read how Apni Zaroorat collects, uses, stores and protects your personal and financial information when you use our platform.",
  },
  "/partner-terms": {
    sitelink: "Partner Terms",
    title: "Partner Terms | Apni Zaroorat",
    description:
      "Read the partner terms for DSAs and financial partners who refer loans and credit cards through Apni Zaroorat, a loan facilitation platform.",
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
