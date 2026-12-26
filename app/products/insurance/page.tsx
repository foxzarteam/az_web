import type { Metadata } from "next";
import ServicePage from "@/app/components/services/ServicePage";
import LoanCategories from "@/app/components/products/loans/LoanCategories";
import { LoanSelectionProvider } from "@/app/components/products/loans/loanSelection";
import HowItWorks from "@/app/components/products/insurance/HowItWorks";
import InsuranceCategories from "@/app/components/products/insurance/InsuranceCategories";
import { InsuranceSelectionProvider } from "@/app/components/products/insurance/insuranceSelection";
import FaqSection from "@/app/components/home/faq";
import { INSURANCE_FAQ_ITEMS } from "@/app/components/home/faq/faq-data";
import JsonLd from "@/app/components/seo/JsonLd";
import SeoSnippetSource from "@/app/components/seo/SeoSnippetSource";
import PartnerReferredApply from "@/app/components/affiliate/PartnerReferredApply";
import {
  faqPageJsonLd,
  financialServiceJsonLd,
  indexedPageMetadata,
  pageSeoCopy,
  pageSeoGlue,
} from "@/app/lib/seo";

const { title: PAGE_TITLE, description: PAGE_DESC } = pageSeoCopy("/products/insurance");

export const metadata: Metadata = indexedPageMetadata("/products/insurance", {
  image: "/images/service/insurance.webp",
  imageAlt: PAGE_TITLE,
});

const structuredData = pageSeoGlue({
  name: PAGE_TITLE,
  description: PAGE_DESC,
  path: "/products/insurance",
  image: "/images/service/insurance.webp",
  includeServiceCatalog: true,
  crumbs: [
    { name: "Home", path: "/" },
    { name: "Products", path: "/products" },
    { name: "Insurance", path: "/products/insurance" },
  ],
  extra: [
    financialServiceJsonLd({
      name: "Insurance",
      description: PAGE_DESC,
      path: "/products/insurance",
      serviceType: "Insurance",
    }),
    faqPageJsonLd(INSURANCE_FAQ_ITEMS, "/products/insurance"),
  ],
});

export default async function InsurancePage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string | string[] }>;
}) {
  return (
    <PartnerReferredApply slug="insurance" searchParams={searchParams}>
    <SeoSnippetSource title={PAGE_TITLE} description={PAGE_DESC}>
      <JsonLd data={structuredData} />
      <InsuranceSelectionProvider>
        <ServicePage
          title="Life, Health & Motor Insurance"
          subtitle="Get the right insurance cover with competitive premiums from partner insurers."
          imageSrc="/images/service/insurance.webp"
          badge="Protect what matters most"
          hideHeader
          navBorder
        />
        <LoanSelectionProvider initialSlug="insurance">
          <section className="bg-white pb-8 pt-6 dark:bg-darkmode sm:pb-12 sm:pt-10 lg:pt-12">
            <div className="container mx-auto max-w-full px-4 sm:px-6 md:max-w-screen-md lg:max-w-screen-xl lg:px-8">
              <LoanCategories embedded hideHeading whiteIcons className="!py-0" />
            </div>
          </section>
        </LoanSelectionProvider>
        <InsuranceCategories />
      </InsuranceSelectionProvider>
      <HowItWorks />
      <FaqSection
        items={INSURANCE_FAQ_ITEMS}
        heading={
          <>
            Life, Health &amp; Motor Insurance <span className="theme-gradient-text">FAQs</span>
          </>
        }
      />
    </SeoSnippetSource>
    </PartnerReferredApply>
  );
}
