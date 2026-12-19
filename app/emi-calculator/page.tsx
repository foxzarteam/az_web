import type { Metadata } from "next";
import CtaBanner from "@/app/about/components/cta-banner";
import EmiCalculator from "@/app/components/home/calculator";
import FaqSection from "@/app/components/home/faq";
import { EMI_FAQ_ITEMS } from "@/app/components/home/faq/faq-data";
import JsonLd from "@/app/components/seo/JsonLd";
import SeoSnippetSource from "@/app/components/seo/SeoSnippetSource";
import PageGuide from "@/app/components/seo/PageGuide";
import { PAGE_GUIDES } from "@/app/lib/seo-page-guides";
import {
  faqPageJsonLd,
  indexedPageMetadata,
  pageSeoCopy,
  pageSeoGlue,
} from "@/app/lib/seo";

const PATH = "/emi-calculator";
const { title: PAGE_TITLE, description: PAGE_DESC } = pageSeoCopy(PATH);

export const metadata: Metadata = indexedPageMetadata(PATH);

const structuredData = pageSeoGlue({
  name: PAGE_TITLE,
  description: PAGE_DESC,
  path: PATH,
  crumbs: [
    { name: "Home", path: "/" },
    { name: "EMI Calculator", path: PATH },
  ],
  extra: [faqPageJsonLd(EMI_FAQ_ITEMS, PATH)],
});

export default function EmiCalculatorPage() {
  return (
    <SeoSnippetSource title={PAGE_TITLE} description={PAGE_DESC}>
      <JsonLd data={structuredData} />

      <section className="theme-gradient-bg px-4 pb-6 pt-24 text-white sm:px-6 sm:pb-8 sm:pt-28 md:pt-32">
        <div className="container mx-auto md:max-w-screen-md lg:max-w-screen-xl">
          <div className="mx-auto max-w-3xl text-center">
            <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-semibold sm:mb-4 sm:px-4 sm:text-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Free · Instant EMI estimate
            </span>
            <h1 className="text-2xl font-bold text-white xs:text-3xl sm:text-4xl md:text-5xl">
              EMI Calculator
            </h1>
          </div>
        </div>
      </section>

      <EmiCalculator />

      <PageGuide {...PAGE_GUIDES["/emi-calculator"]} />
      <FaqSection items={EMI_FAQ_ITEMS} />

      <CtaBanner
        title="Your loan is one step away"
        description="Share a few details and we’ll help you move forward — a quick, simple, and secure process."
        primaryHref="/products/loans/"
        primaryLabel="Apply Now"
        secondaryHref="/check-eligibility/"
        secondaryLabel="Check Eligibility"
      />
    </SeoSnippetSource>
  );
}
