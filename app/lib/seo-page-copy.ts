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
    title: "Apni Zaroorat - Instant Loans, Credit Cards & Insurance",
    description:
      "Compare top banks for personal, home & business loans, lifetime-free credit cards & insurance. Check eligibility in 60 seconds with Apni Zaroorat.",
  },
  "/products": {
    sitelink: "Products",
    title: "Explore All Loans, Cards & Insurance - Apni Zaroorat",
    description:
      "One trusted platform for all your financial needs. Compare low-interest loans, FD credit cards, and family insurance plans across India.",
  },
  "/products/loans": {
    sitelink: "Loans",
    title: "Compare & Apply for Instant Loans Online - Apni Zaroorat",
    description:
      "Need quick funds? Compare personal, home, car, and business loans from 30+ verified banks & NBFCs. Check instant eligibility online.",
  },
  "/products/personal-loan": {
    sitelink: "Personal Loan",
    title: "Instant Personal Loan up to ₹50 Lakh - Apni Zaroorat",
    description:
      "Get fast personal loans up to ₹50 lakh with minimal paperwork and low EMIs. Check your offer in 60 seconds with zero CIBIL impact.",
  },
  "/products/home-loan": {
    sitelink: "Home Loan",
    title: "Lowest Rate Home Loans & Balance Transfer - Apni Zaroorat",
    description:
      "Buy or build your dream home with top bank rates and fast digital sanction. Check your home loan eligibility online in 60 seconds.",
  },
  "/products/vehicle-loan": {
    sitelink: "Vehicle Loan",
    title: "Car, Taxi, Tractor & Commercial Loan - Apni Zaroorat",
    description:
      "Easy financing for new or used cars, taxis, tractors, and commercial vehicles across India. Check vehicle loan eligibility in minutes.",
  },
  "/products/loan-against-car": {
    sitelink: "Loan Against Car",
    title: "Loan Against Car: Get Up to 150% Value - Apni Zaroorat",
    description:
      "Unlock up to 150% of your car's value for urgent cash needs while keeping your car. Enjoy quick approval and flexible EMIs.",
  },
  "/products/business-loan": {
    sitelink: "Business Loan",
    title: "Grow Your Business with Easy & Quick Business Loans - Apni Zaroorat",
    description:
      "Get fast business and MSME loans with simple steps and flexible repayment. Compare top Indian lenders and check eligibility in 60 seconds.",
  },
  "/products/insurance": {
    sitelink: "Insurance",
    title: "Compare Life, Health & Motor Insurance - Apni Zaroorat",
    description:
      "Protect your family and vehicle with affordable plans. Compare instant quotes from trusted Indian insurers and buy online easily.",
  },
  "/products/credit-card": {
    sitelink: "Credit Card",
    title: "Lifetime-Free & FD Credit Cards Online - Apni Zaroorat",
    description:
      "Build your CIBIL score with an FD credit card (no income proof) or apply for lifetime-free HDFC, IDFC & Axis cards in minutes.",
  },
  "/check-eligibility": {
    sitelink: "Check Eligibility",
    title: "Free Loan Eligibility Check (0 CIBIL Impact) - Apni Zaroorat",
    description:
      "Know your exact loan amount in 60 seconds! Enter your monthly income and EMIs for a free estimate with zero impact on your CIBIL score.",
  },
  "/emi-calculator": {
    sitelink: "EMI Calculator",
    title: "Smart Loan EMI Calculator Online Free - Apni Zaroorat",
    description:
      "Plan your loan smartly before applying. Adjust loan amount, interest rate, and tenure to calculate your exact monthly EMI in seconds.",
  },
  "/tax-saving-calculator": {
    sitelink: "Tax Calculator",
    title: "Income Tax Calculator FY 2026-27 (New vs Old) - Apni Zaroorat",
    description:
      "Save maximum tax this year! Compare New vs Old Tax Regime for FY 2026-27 instantly with 80C, 80D, HRA, NPS & standard deduction.",
  },
  "/banking-partners": {
    sitelink: "Banking Partners",
    title: "Our Verified Bank & NBFC Partners - Apni Zaroorat",
    description:
      "Meet the trusted banks, NBFCs, and insurance companies partnered with Apni Zaroorat to deliver fast financial approvals across India.",
  },
  "/about": {
    sitelink: "About Us",
    title: "About Apni Zaroorat - India's Trusted Finance Hub",
    description:
      "Based in Jaipur, Apni Zaroorat (apnizaroorat.com) simplifies loans, credit cards, and insurance with 100% transparent digital tools.",
  },
  "/contact": {
    sitelink: "Contact Us",
    title: "Contact Apni Zaroorat - Fast Customer & Partner Help",
    description:
      "Have questions about your loan, credit card, or insurance? Reach Apni Zaroorat's Jaipur support team via call, email, or quick form.",
  },
  "/become-partner": {
    sitelink: "Become a Partner",
    title: "DSA & Business Partner Program - Apni Zaroorat",
    description:
      "Start your own financial distribution business with Apni Zaroorat. Refer loans, credit cards & insurance across India and earn high payouts.",
  },
  "/terms-and-conditions": {
    sitelink: "Terms & Conditions",
    title: "User Agreement & Terms of Service - Apni Zaroorat",
    description:
      "Read the official user agreement and terms governing the use of Apni Zaroorat's website, free calculators, and loan or insurance services.",
  },
  "/privacy-policy": {
    sitelink: "Privacy Policy",
    title: "Privacy Policy & 100% Data Protection - Apni Zaroorat",
    description:
      "Your financial data is safe with us. Learn how Apni Zaroorat collects, encrypts, and protects your details when you check eligibility or apply.",
  },
  "/refund-policy": {
    sitelink: "Refund Policy",
    title: "Refund & Cancellation Policy - Apni Zaroorat",
    description:
      "Review Apni Zaroorat's clear, transparent refund and cancellation rules for loan, credit card, and insurance applications submitted online.",
  },
  "/disclaimer": {
    sitelink: "Disclaimer",
    title: "Official Platform & Loan Disclaimer - Apni Zaroorat",
    description:
      "Read Apni Zaroorat's official disclaimer regarding bank and NBFC loan approvals, illustrative EMI/tax calculators, and our digital aggregator role.",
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
