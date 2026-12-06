import type { Metadata } from "next";
import dynamic from "next/dynamic";
import JsonLd from "@/app/components/seo/JsonLd";
import { buildPageMetadata, faqPageJsonLd, pageSeoGlue, personalLoanProductJsonLd } from "@/app/lib/seo";
import Hero from "./components/home/hero";
import LoanCategories from "./components/products/loans/LoanCategories";
import HomeDisclaimerBanner from "./components/home/HomeDisclaimerBanner";
import EligibilityCalculator from "./components/home/eligibility-calculator";
import BankPartners from "./components/home/bank-partners";
import Listing from "./components/home/property-list";
import PartnersMarquee from "./components/home/partners-marquee";
import FaqSection from "./components/home/faq";
import { FAQ_ITEMS } from "./components/home/faq/faq-data";

const Calculator = dynamic(() => import("./components/home/calculator"));

const PAGE_TITLE = "Apni Zaroorat | Apply for Personal Loan, Insurance & Credit Card Online in India";
const PAGE_DESC =
  "Apni Zaroorat (apnizaroorat.com) — apply online in India for a personal loan from ₹50,000 to ₹50 lakh, plus home loan, vehicle loan, business loan, FD credit card and insurance. Check eligibility, calculate EMI, and submit a short form from Jaipur-based A to Z finance.";

export const metadata: Metadata = {
  ...buildPageMetadata({
    title: PAGE_TITLE,
    description: PAGE_DESC,
    path: "/",
    absoluteTitle: true,
    keywords: [
      "Apni Zaroorat",
      "apnizaroorat",
      "apnizaroorat.com",
      "personal loan online India",
      "apply personal loan Jaipur",
      "home loan online",
      "vehicle loan online",
      "used car loan",
      "business loan online",
      "FD credit card India",
      "insurance online India",
      "EMI calculator",
      "loan eligibility check",
    ],
  }),
};

const structuredData = pageSeoGlue({
  name: PAGE_TITLE,
  description: PAGE_DESC,
  path: "/",
  includeServiceCatalog: true,
  includeLocalBusiness: true,
  extra: [faqPageJsonLd(FAQ_ITEMS, "/"), personalLoanProductJsonLd("/products/personal-loan")],
});

export default function Home() {
  return (
    <main>
      <JsonLd data={structuredData} />
      <Hero />
      <LoanCategories
        className="!py-4 sm:!py-5"
        showInsurance
        showApply
        softBg
        hideHeading
      />
      <Calculator />
      <EligibilityCalculator />
      <BankPartners />
      <div className="h-8 bg-[#F7F8FC] sm:h-12 dark:bg-semidark" aria-hidden />
      <Listing />
      <PartnersMarquee />
      <FaqSection />
      <HomeDisclaimerBanner />
    </main>
  );
}
