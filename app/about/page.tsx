import type { Metadata } from "next";
import dynamic from "next/dynamic";
import FaqSection from "@/app/components/home/faq";
import { ABOUT_FAQ_ITEMS } from "@/app/components/home/faq/faq-data";
import JsonLd from "@/app/components/seo/JsonLd";
import SeoSnippetSource from "@/app/components/seo/SeoSnippetSource";
import PageGuide from "@/app/components/seo/PageGuide";
import { PAGE_GUIDES } from "@/app/lib/seo-page-guides";
import { faqPageJsonLd, indexedPageMetadata, pageSeoCopy, pageSeoGlue } from "@/app/lib/seo";

import CityLoansSlider from "./components/city-loans-slider";
import AboutIntro from "./components/about-intro";
import MissionVision from "./components/mission-vision";
import CtaBanner from "./components/cta-banner";

const Features = dynamic(() => import("../components/shared/features"));

const { title: PAGE_TITLE, description: PAGE_DESC } = pageSeoCopy("/about");

export const metadata: Metadata = indexedPageMetadata("/about", {
  image: "/images/hero/about.webp",
  imageAlt: "About Apni Zaroorat — simplifying your loan journey",
});

const structuredData = pageSeoGlue({
  name: PAGE_TITLE,
  description: PAGE_DESC,
  path: "/about",
  pageType: "AboutPage",
  image: "/images/hero/about.webp",
  includeServiceCatalog: true,
  extra: [faqPageJsonLd(ABOUT_FAQ_ITEMS, "/about")],
});

export default function AboutPage() {
  return (
    <SeoSnippetSource title={PAGE_TITLE} description={PAGE_DESC}>
      <JsonLd data={structuredData} />
      <div className="pt-24 sm:pt-28 md:pt-32 pb-6 sm:pb-8 theme-gradient-bg px-4 sm:px-6">
        <div className="container mx-auto lg:max-w-screen-xl md:max-w-screen-md">
          <div className="max-w-3xl mx-auto text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 text-white text-[10px] sm:text-xs font-semibold px-3 sm:px-4 py-1 mb-3 sm:mb-4 border border-white/20">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Your trusted financial partner
            </span>
            <h1 className="text-2xl xs:text-3xl sm:text-4xl md:text-5xl font-bold text-white">
              About Us
            </h1>
          </div>
        </div>
      </div>
      <AboutIntro />
      <MissionVision />
      <Features />
      <CityLoansSlider />
      <PageGuide {...PAGE_GUIDES["/about"]} />
      <FaqSection items={ABOUT_FAQ_ITEMS} />
      <CtaBanner />
    </SeoSnippetSource>
  );
}
