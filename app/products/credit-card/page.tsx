import type { Metadata } from "next";
import ServicePage from "@/app/components/services/ServicePage";
import LoanCategories from "@/app/components/products/loans/LoanCategories";
import { LoanSelectionProvider } from "@/app/components/products/loans/loanSelection";
import CibilBoostSection from "@/app/components/products/credit-card/CibilBoostSection";
import CreditCardOffers from "@/app/components/products/credit-card/CreditCardOffers";
import HowItWorks from "@/app/components/products/credit-card/HowItWorks";
import FaqSection from "@/app/components/home/faq";
import { CREDIT_CARD_FAQ_ITEMS } from "@/app/components/home/faq/faq-data";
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

const { title: PAGE_TITLE, description: PAGE_DESC } = pageSeoCopy("/products/credit-card");

export const metadata: Metadata = indexedPageMetadata("/products/credit-card", {
  image: "/images/service/card.webp",
  imageAlt: PAGE_TITLE,
});

const structuredData = pageSeoGlue({
  name: PAGE_TITLE,
  description: PAGE_DESC,
  path: "/products/credit-card",
  image: "/images/service/card.webp",
  includeServiceCatalog: true,
  crumbs: [
    { name: "Home", path: "/" },
    { name: "Products", path: "/products" },
    { name: "Credit Card", path: "/products/credit-card" },
  ],
  extra: [
    financialServiceJsonLd({
      name: "Credit Card Application",
      description: PAGE_DESC,
      path: "/products/credit-card",
      serviceType: "Credit Card",
    }),
    faqPageJsonLd(CREDIT_CARD_FAQ_ITEMS, "/products/credit-card"),
  ],
});

export default async function CreditCardPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string | string[] }>;
}) {
  return (
    <PartnerReferredApply slug="credit-card" searchParams={searchParams}>
    <SeoSnippetSource title={PAGE_TITLE} description={PAGE_DESC}>
      <JsonLd data={structuredData} />
      <ServicePage
        title="FD-Backed & Lifetime-Free Credit Cards"
        subtitle="Apply FD credit card or lifetime-free cards online. Improve CIBIL, get shopping offers, and earn interest on your FD."
        imageSrc="/images/service/card.webp"
        badge="Cards from partner banks"
        hideHeader
        navBorder
        serviceSlug="credit-card"
      />
      <LoanSelectionProvider initialSlug="credit-card">
        <section className="bg-white pb-8 pt-6 dark:bg-darkmode sm:pb-12 sm:pt-10 lg:pt-12">
          <div className="container mx-auto max-w-full px-4 sm:px-6 md:max-w-screen-md lg:max-w-screen-xl lg:px-8">
            <LoanCategories embedded hideHeading whiteIcons className="!py-0" />
          </div>
        </section>
      </LoanSelectionProvider>
      <CibilBoostSection />
      <CreditCardOffers />
      <HowItWorks />
      <FaqSection
        items={CREDIT_CARD_FAQ_ITEMS}
        heading={
          <>
            Credit Card <span className="theme-gradient-text">FAQs</span>
          </>
        }
      />
    </SeoSnippetSource>
    </PartnerReferredApply>
  );
}
