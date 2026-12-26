import type { Metadata } from "next";
import FaqSection from "@/app/components/home/faq";
import { CONTACT_FAQ_ITEMS } from "@/app/components/home/faq/faq-data";
import JsonLd from "@/app/components/seo/JsonLd";
import ContactInfo from "./components/contact-info";
import ContactForm from "./components/form";
import SeoSnippetSource from "@/app/components/seo/SeoSnippetSource";
import {
  faqPageJsonLd,
  indexedPageMetadata,
  pageSeoCopy,
  pageSeoGlue,
} from "@/app/lib/seo";

const { title: PAGE_TITLE, description: PAGE_DESC } = pageSeoCopy("/contact");

export const metadata: Metadata = indexedPageMetadata("/contact", {
  image: "/images/contact-page/contact.webp",
  imageAlt: "Contact Apni Zaroorat",
});

const structuredData = pageSeoGlue({
  name: PAGE_TITLE,
  description: PAGE_DESC,
  path: "/contact",
  pageType: "ContactPage",
  image: "/images/contact-page/contact.webp",
  includeLocalBusiness: true,
  extra: [faqPageJsonLd(CONTACT_FAQ_ITEMS, "/contact")],
});

export default function ContactPage() {
  return (
    <SeoSnippetSource title={PAGE_TITLE} description={PAGE_DESC}>
      <JsonLd data={structuredData} />
      <div className="pt-24 sm:pt-28 md:pt-32 pb-6 sm:pb-8 theme-gradient-bg px-4 sm:px-6">
        <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md">
          <div className="max-w-3xl mx-auto text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 text-white text-[10px] sm:text-xs font-semibold px-3 sm:px-4 py-1 mb-3 sm:mb-4 border border-white/20">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              We&apos;re here to help
            </span>
            <h1 className="text-2xl xs:text-3xl sm:text-4xl md:text-5xl font-bold text-white">
              Contact Apni Zaroorat
            </h1>
          </div>
        </div>
      </div>
      <ContactForm />
      <ContactInfo />
      <FaqSection
        items={CONTACT_FAQ_ITEMS}
        heading={
          <>
            Contact &amp; Support <span className="theme-gradient-text">FAQs</span>
          </>
        }
      />
    </SeoSnippetSource>
  );
}
