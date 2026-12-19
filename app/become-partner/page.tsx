import type { Metadata } from "next";
import JsonLd from "@/app/components/seo/JsonLd";
import FaqSection from "@/app/components/home/faq";
import { DSA_FAQ_ITEMS } from "@/app/components/home/faq/faq-data";
import PartnerAudience from "./components/partner-audience";
import PartnerBenefits from "./components/partner-benefits";
import ThreeSteps from "./components/three-steps";
import IndiaMapClient from "./components/IndiaMapClient";
import SeoSnippetSource from "@/app/components/seo/SeoSnippetSource";
import PageGuide from "@/app/components/seo/PageGuide";
import { PAGE_GUIDES } from "@/app/lib/seo-page-guides";
import {
  faqPageJsonLd,
  indexedPageMetadata,
  pageSeoCopy,
  pageSeoGlue,
} from "@/app/lib/seo";

const { title: PAGE_TITLE, description: PAGE_DESC } = pageSeoCopy("/become-partner");

export const metadata: Metadata = indexedPageMetadata("/become-partner");

const structuredData = pageSeoGlue({
  name: PAGE_TITLE,
  description: PAGE_DESC,
  path: "/become-partner",
  includeServiceCatalog: true,
  extra: [faqPageJsonLd(DSA_FAQ_ITEMS, "/become-partner")],
});

export default function BecomePartnerPage() {
  return (
    <SeoSnippetSource title={PAGE_TITLE} description={PAGE_DESC}>
      <JsonLd data={structuredData} />
      <div className="partner-hero-shine pt-24 sm:pt-28 md:pt-32 pb-8 sm:pb-12 theme-gradient-bg px-4 sm:px-6">
        <div className="relative z-[1] container mx-auto lg:max-w-screen-xl md:max-w-screen-md">
          <h1
            className="text-2xl xs:text-3xl sm:text-4xl md:text-5xl font-bold text-white text-center"
            data-aos="fade-up"
          >
            Become a Partner
          </h1>
        </div>
      </div>
      <IndiaMapClient>
        <PartnerAudience />
      </IndiaMapClient>
      {/* Temporarily hidden — do not delete ThreeSteps */}
      {false ? <ThreeSteps /> : null}
      <PartnerBenefits />
      <PageGuide {...PAGE_GUIDES["/become-partner"]} />
      <FaqSection items={DSA_FAQ_ITEMS} />
    </SeoSnippetSource>
  );
}
