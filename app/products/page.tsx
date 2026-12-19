import type { Metadata } from "next";
import AffiliateLanding from "@/app/components/affiliate/AffiliateLanding";
import JsonLd from "@/app/components/seo/JsonLd";
import SeoSnippetSource from "@/app/components/seo/SeoSnippetSource";
import PageGuide from "@/app/components/seo/PageGuide";
import { PAGE_GUIDES } from "@/app/lib/seo-page-guides";
import { PRODUCTS_HUB_FAQ_ITEMS } from "@/app/components/home/faq/faq-data";
import {
  faqPageJsonLd,
  financialServiceJsonLd,
  indexedPageMetadata,
  pageSeoCopy,
  pageSeoGlue,
} from "@/app/lib/seo";

const { title: PAGE_TITLE, description: PAGE_DESC } = pageSeoCopy("/products");

export const metadata: Metadata = indexedPageMetadata("/products", {
  image: "/images/og-default.jpg",
  imageAlt: "Apply for personal loan or insurance online with Apni Zaroorat",
});

const structuredData = pageSeoGlue({
  name: PAGE_TITLE,
  description: PAGE_DESC,
  path: "/products",
  image: "/images/og-default.jpg",
  includeServiceCatalog: true,
  crumbs: [
    { name: "Home", path: "/" },
    { name: "Products", path: "/products" },
  ],
  extra: [
    financialServiceJsonLd({
      name: "Personal Loan",
      description:
        "Personal loan for medical, travel, wedding, and other personal needs. The partner lender decides the offer after eligibility.",
      path: "/products/loans",
      serviceType: "Personal loan",
    }),
    financialServiceJsonLd({
      name: "Insurance",
      description:
        "Compare and apply for life, health and motor insurance covers with Apni Zaroorat.",
      path: "/products/insurance",
      serviceType: "Insurance",
    }),
    faqPageJsonLd(PRODUCTS_HUB_FAQ_ITEMS, "/products"),
  ],
});

export default function ProductsPage() {
  return (
    <SeoSnippetSource title={PAGE_TITLE} description={PAGE_DESC}>
      <JsonLd data={structuredData} />
      <AffiliateLanding />
      <PageGuide {...PAGE_GUIDES["/products"]} />
    </SeoSnippetSource>
  );
}
