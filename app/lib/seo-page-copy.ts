import { normalizeKeywordPath } from "./seo-keywords.ts";

export type PageSeoCopy = {
  title: string;
  description: string;
  /** Short unique label for nav, footer, breadcrumbs, JSON-LD sitelinks. */
  sitelink: string;
};

/** Indexable pages — high-intent SERP copy (apply / eligibility / online India).
 *  Constraints (scripts/test-seo.ts): title 20–70 chars, description 70–155 chars, unique.
 */
export const PAGE_SEO: Record<string, PageSeoCopy> = {
  "/": {
    sitelink: "Home",
    title: "Apply Loan Online India | Credit Card & Insurance",
    description:
      "Apply loan online in India—personal, home, vehicle, business. Check eligibility, EMI estimate, FD credit cards and insurance with Apni Zaroorat.",
  },
  "/products": {
    sitelink: "Products",
    title: "Apply Online – Loans, Credit Cards & Insurance",
    description:
      "Apply online for personal loan, home loan, vehicle loan, business loan, FD credit card or insurance. Check eligibility and start your application today.",
  },
  "/products/loans": {
    sitelink: "Loans",
    title: "Apply Loan Online – Personal Home Vehicle Business",
    description:
      "Apply loan online and check eligibility for personal, home, vehicle and business loans. Compare bank and NBFC options with Apni Zaroorat India.",
  },
  "/products/personal-loan": {
    sitelink: "Personal Loan",
    title: "Apply Personal Loan Online ₹1L–₹50L | Eligibility",
    description:
      "Apply personal loan online from ₹1 lakh to ₹50 lakh. Free eligibility check—lenders decide interest rate, amount and tenure. Start on Apni Zaroorat.",
  },
  "/products/home-loan": {
    sitelink: "Home Loan",
    title: "Apply Home Loan Online – Eligibility & EMI India",
    description:
      "Apply home loan online for purchase, construction or balance transfer. Check eligibility, compare partner rates and EMI options across India.",
  },
  "/products/balance-transfer-topup": {
    sitelink: "Balance Transfer & Top-Up",
    title: "Home Loan Balance Transfer & Top-Up Apply Online",
    description:
      "Apply home loan or LAP balance transfer with top-up online. Soft eligibility check—no hard CIBIL hit to explore offers on Apni Zaroorat.",
  },
  "/products/vehicle-loan": {
    sitelink: "Vehicle Loan",
    title: "Apply Car Loan Online – Taxi & CV Loan India",
    description:
      "Apply car loan online for new or used cars, taxi, tractor or commercial vehicle. Check vehicle loan eligibility and EMI with Apni Zaroorat.",
  },
  "/products/loan-against-car": {
    sitelink: "Loan Against Car",
    title: "Apply Loan Against Car Online – Check Eligibility",
    description:
      "Apply loan against car online without selling your vehicle. Check eligibility, compare partner offers and get funds while you keep driving.",
  },
  "/products/business-loan": {
    sitelink: "Business Loan",
    title: "Apply Business Loan Online for MSME | Eligibility",
    description:
      "Apply business loan online for MSME working capital or expansion. Check eligibility and compare unsecured or secured partner offers in India.",
  },
  "/products/insurance": {
    sitelink: "Insurance",
    title: "Buy Life Health Motor Insurance Online | Compare",
    description:
      "Buy or compare life, health and motor insurance online in India. Check plans, coverage and apply with partner insurers via Apni Zaroorat.",
  },
  "/products/credit-card": {
    sitelink: "Credit Card",
    title: "Apply FD & Lifetime Free Credit Card Online India",
    description:
      "Apply FD credit card or lifetime-free credit card online. Check eligibility, CIBIL-friendly options and rewards from partner banks in India.",
  },
  "/check-eligibility": {
    sitelink: "Check Eligibility",
    title: "Check Loan Eligibility Online Free – No Obligation",
    description:
      "Check loan eligibility online free using income, age and EMI. See how much you may get—soft check style inquiry, no obligation—on Apni Zaroorat.",
  },
  "/emi-calculator": {
    sitelink: "EMI Calculator",
    title: "Loan EMI Calculator Online Free – Interest & Tenure",
    description:
      "Use free loan EMI calculator online to estimate monthly EMI by amount, interest and tenure. Illustration only; lenders set the final offer.",
  },
  "/tax-saving-calculator": {
    sitelink: "Tax Calculator",
    title: "Income Tax Calculator Online FY 2026-27 India",
    description:
      "Use income tax calculator online for FY 2026-27. Compare old vs new regime, estimate tax liability and plan savings with Apni Zaroorat.",
  },
  "/lending-network": {
    sitelink: "Our Lending Network",
    title: "Banks & NBFC Partners to Apply Loan Online India",
    description:
      "Partner banks and NBFCs to apply loan, credit card or insurance online across India. See Apni Zaroorat lending and insurance network.",
  },
  "/about": {
    sitelink: "About Us",
    title: "About Apni Zaroorat – Apply Finance Products Online",
    description:
      "About Apni Zaroorat: Jaipur A to Z finance platform to apply loan online, credit cards and insurance with trusted partners across India.",
  },
  "/contact": {
    sitelink: "Contact Us",
    title: "Contact to Apply Loan Online – Support Apni Zaroorat",
    description:
      "Contact Apni Zaroorat for help to apply loan online, credit card or insurance, or DSA partnership. Call or email customer support in India.",
  },
  "/become-partner": {
    sitelink: "Become a Partner",
    title: "Become DSA Partner – Earn on Loan Referrals India",
    description:
      "Become a DSA partner in India. Refer customers to apply loan, credit card or insurance online, track leads and earn commission with Apni Zaroorat.",
  },
  "/terms-and-conditions": {
    sitelink: "Terms & Conditions",
    title: "Terms for Apply Loan Online Services | Apni Zaroorat",
    description:
      "Terms for Apni Zaroorat users who apply loan online, check eligibility, use EMI tools or browse credit card and insurance offers in India.",
  },
  "/privacy-policy": {
    sitelink: "Privacy Policy",
    title: "Privacy Policy – Data When You Apply Loan Online",
    description:
      "Privacy policy for data collected when you apply loan online, check eligibility or share KYC details for credit cards and insurance on Apni Zaroorat.",
  },
  "/partner-terms": {
    sitelink: "Partner Terms",
    title: "DSA Partner Terms – Loan Referral Agreement India",
    description:
      "Partner terms for DSAs who refer customers to apply loan or credit card online through Apni Zaroorat, a loan facilitation platform in India.",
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
