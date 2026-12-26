import type { Metadata } from "next";
import dynamic from "next/dynamic";
import JsonLd from "@/app/components/seo/JsonLd";
import {
  faqPageJsonLd,
  indexedPageMetadata,
  pageSeoCopy,
  pageSeoGlue,
  personalLoanProductJsonLd,
} from "@/app/lib/seo";
import SeoSnippetSource from "@/app/components/seo/SeoSnippetSource";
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

const { title: PAGE_TITLE, description: PAGE_DESC } = pageSeoCopy("/");

export const metadata: Metadata = indexedPageMetadata("/", {
  imageAlt: PAGE_DESC,
});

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
    <SeoSnippetSource title={PAGE_TITLE} description={PAGE_DESC}>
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
      <FaqSection
        heading={
          <>
            Loans, Credit Cards &amp; Insurance <span className="theme-gradient-text">FAQs</span>
          </>
        }
      />
      <HomeDisclaimerBanner />
    </main>
    </SeoSnippetSource>
  );
}
