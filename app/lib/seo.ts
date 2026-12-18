import type { Metadata } from "next";
import { CONTACT, PUBLIC_SITE_URL, SOCIAL_LINKS } from "@/app/config/constants";
import { PUBLIC_GOOGLE_MAPS_DIRECTIONS_URL } from "@/app/config/publicEnv";
import { keywordsForPath, normalizeKeywordPath } from "@/app/lib/seo-keywords";
import { PAGE_SEO, pageSeoCopy } from "@/app/lib/seo-page-copy";
import { SITELINK_PAGES } from "@/app/lib/seo-site-tree";

export type { SiteTreeNode } from "@/app/lib/seo-site-tree";
export { INDEXABLE_ROUTES, SITE_TREE, SITELINK_PAGES } from "@/app/lib/seo-site-tree";
export { PAGE_SEO, pageSeoCopy } from "@/app/lib/seo-page-copy";

/**
 * Bump this date (YYYY-MM-DD) whenever public titles/meta/content ship.
 * Sitemap lastmod uses it so crawlers re-prioritize after deploy.
 */
export const SEO_CONTENT_VERSION = "2026-12-18";

/** Official social profiles — wired to Organization sameAs + footer + AEO/GEO docs. */
export const SOCIAL_PROFILES = [
  { name: "Instagram", url: SOCIAL_LINKS.INSTAGRAM },
  { name: "YouTube", url: SOCIAL_LINKS.YOUTUBE },
  { name: "Facebook", url: SOCIAL_LINKS.FACEBOOK },
  { name: "LinkedIn", url: SOCIAL_LINKS.LINKEDIN },
] as const;

export const SOCIAL_SAME_AS = SOCIAL_PROFILES.map((p) => p.url);

export const SITE_NAME = "Apni Zaroorat";
export const SITE_TAGLINE = "Loans, Credit Cards & Insurance Online";
export const SITE_DEFAULT_DESCRIPTION = PAGE_SEO["/"].description;
export const SEO_CONTENT_MODIFIED = `${SEO_CONTENT_VERSION}T12:00:00+05:30`;
export const DEFAULT_OG_IMAGE = "/images/og-default.jpg";
export const DEFAULT_OG_IMAGE_ALT = SITE_DEFAULT_DESCRIPTION;
export const SEO_INDEXING_ENABLED = true;

/** Trailing-slash path for sitemap / canonical (matches next.config trailingSlash). */
export function seoPath(path: string): string {
  if (!path || path === "/") return "/";
  const clean = path.startsWith("/") ? path : `/${path}`;
  return clean.endsWith("/") ? clean : `${clean}/`;
}

export function absoluteSeoUrl(path: string): string {
  const p = seoPath(path);
  return p === "/" ? `${PUBLIC_SITE_URL}/` : `${PUBLIC_SITE_URL}${p}`;
}

type BuildPageMetadataInput = {
  title: string;
  description: string;
  path: string;
  image?: string;
  imageAlt?: string;
  type?: "website" | "article";
  noIndex?: boolean;
  absoluteTitle?: boolean;
  /** Optional; Google ignores meta keywords for ranking — still useful for Bing/legacy tools. */
  keywords?: string | string[];
};

/**
 * Shared page metadata: canonical, hreflang, Open Graph, Twitter, robots.
 * Always pass `path` so canonical is this page — never inherit homepage "/".
 */
export function buildPageMetadata({
  title,
  description,
  path,
  image = DEFAULT_OG_IMAGE,
  imageAlt = DEFAULT_OG_IMAGE_ALT,
  type = "website",
  noIndex,
  absoluteTitle = false,
  keywords,
}: BuildPageMetadataInput): Metadata {
  const canonical = seoPath(path);
  const url = absoluteSeoUrl(path);
  const shouldIndex = SEO_INDEXING_ENABLED && !noIndex;
  const displayTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
  const keywordList = noIndex ? undefined : keywordsForPath(path, keywords);

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    ...(keywordList?.length ? { keywords: keywordList } : {}),
    applicationName: SITE_NAME,
    category: "finance",
    referrer: "origin-when-cross-origin",
    authors: [{ name: SITE_NAME, url: PUBLIC_SITE_URL }],
    creator: SITE_NAME,
    publisher: SITE_NAME,
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    alternates: {
      canonical,
      languages: {
        "en-IN": url,
        "hi-IN": url,
        "x-default": url,
      },
    },
    openGraph: {
      type,
      locale: "en_IN",
      url,
      siteName: SITE_NAME,
      title: displayTitle,
      description,
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: imageAlt,
          type: image.endsWith(".webp") ? "image/webp" : "image/jpeg",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: displayTitle,
      description,
      images: [image],
    },
    robots: shouldIndex
      ? {
          index: true,
          follow: true,
          "max-image-preview": "large",
          "max-snippet": -1,
          "max-video-preview": -1,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        }
      : {
          index: false,
          follow: false,
          noarchive: true,
          googleBot: {
            index: false,
            follow: false,
            noimageindex: true,
          },
        },
  };
}

/** Indexable public page: uses PAGE_SEO title/description and a unique canonical. */
export function indexedPageMetadata(
  path: string,
  extras?: Omit<BuildPageMetadataInput, "title" | "description" | "path" | "absoluteTitle">,
): Metadata {
  const copy = pageSeoCopy(path);
  return buildPageMetadata({
    title: copy.title,
    description: copy.description,
    path,
    absoluteTitle: true,
    ...extras,
    // Prefer page-specific OG alt; never fall back to homepage description.
    imageAlt: extras?.imageAlt ?? copy.description,
  });
}

export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function organizationJsonLd() {
  return {
    "@type": ["Organization", "FinancialService"],
    "@id": `${PUBLIC_SITE_URL}/#organization`,
    name: SITE_NAME,
    legalName: SITE_NAME,
    alternateName: [
      "ApniZaroorat",
      "Apni Zaroorat Loans",
      "apnizaroorat.com",
      "A to Z finance",
      "A to Z finance solutions",
      "AtoZ finance",
    ],
    url: `${PUBLIC_SITE_URL}/`,
    logo: {
      "@type": "ImageObject",
      "@id": `${PUBLIC_SITE_URL}/#logo`,
      url: absoluteSeoUrl("/images/logo/logo.webp"),
      contentUrl: absoluteSeoUrl("/images/logo/logo.webp"),
      width: 512,
      height: 512,
      caption: SITE_NAME,
    },
    image: {
      "@type": "ImageObject",
      url: absoluteSeoUrl(DEFAULT_OG_IMAGE),
      width: 1200,
      height: 630,
    },
    description: SITE_DEFAULT_DESCRIPTION,
    email: CONTACT.EMAIL,
    telephone: CONTACT.PHONE_TEL,
    slogan: SITE_TAGLINE,
    foundingLocation: {
      "@type": "Place",
      name: "Jaipur, Rajasthan, India",
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: CONTACT.ADDRESS,
      addressLocality: "Jaipur",
      addressRegion: "Rajasthan",
      postalCode: "302002",
      addressCountry: "IN",
    },
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: CONTACT.PHONE_TEL,
        contactType: "customer service",
        areaServed: "IN",
        availableLanguage: ["English", "Hindi"],
        email: CONTACT.EMAIL,
        url: absoluteSeoUrl("/contact"),
      },
      {
        "@type": "ContactPoint",
        telephone: CONTACT.PHONE_TEL,
        contactType: "sales",
        areaServed: "IN",
        availableLanguage: ["English", "Hindi"],
        url: absoluteSeoUrl("/become-partner"),
      },
    ],
    areaServed: {
      "@type": "Country",
      name: "India",
    },
    knowsAbout: [
      "Apply loan online India",
      "Personal loan eligibility",
      "Home loan apply online",
      "Vehicle loan EMI",
      "Business loan MSME",
      "Loan against car",
      "FD credit card apply",
      "Buy insurance online",
      "Check loan eligibility",
      "Loan EMI calculator",
      "Balance transfer top-up",
      "A to Z finance",
      "A to Z finance solutions",
    ],
    hasOfferCatalog: { "@id": `${PUBLIC_SITE_URL}/#services` },
    brand: {
      "@type": "Brand",
      name: SITE_NAME,
      logo: { "@id": `${PUBLIC_SITE_URL}/#logo` },
      sameAs: SOCIAL_SAME_AS,
    },
    sameAs: SOCIAL_SAME_AS,
  };
}

export function websiteJsonLd() {
  return {
    "@type": "WebSite",
    "@id": `${PUBLIC_SITE_URL}/#website`,
    url: `${PUBLIC_SITE_URL}/`,
    name: SITE_NAME,
    alternateName: [
      "apnizaroorat.com",
      "ApniZaroorat",
      "A to Z finance",
      "A to Z finance solutions",
    ],
    description: SITE_DEFAULT_DESCRIPTION,
    publisher: { "@id": `${PUBLIC_SITE_URL}/#organization` },
    inLanguage: ["en-IN", "hi-IN"],
    copyrightHolder: { "@id": `${PUBLIC_SITE_URL}/#organization` },
    about: { "@id": `${PUBLIC_SITE_URL}/#organization` },
    significantLink: SITELINK_PAGES.map((page) => absoluteSeoUrl(page.path)),
    potentialAction: [
      {
        "@type": "EntryPoint",
        urlTemplate: absoluteSeoUrl("/check-eligibility"),
        actionPlatform: [
          "http://schema.org/DesktopWebPlatform",
          "http://schema.org/MobileWebPlatform",
        ],
        name: "Check loan eligibility",
      },
      {
        "@type": "EntryPoint",
        urlTemplate: absoluteSeoUrl("/emi-calculator"),
        actionPlatform: [
          "http://schema.org/DesktopWebPlatform",
          "http://schema.org/MobileWebPlatform",
        ],
        name: "Loan EMI calculator",
      },
    ],
  };
}

export function siteNavigationJsonLd() {
  return {
    "@type": "ItemList",
    "@id": `${PUBLIC_SITE_URL}/#sitenavigation`,
    name: `${SITE_NAME} primary pages`,
    numberOfItems: SITELINK_PAGES.length,
    itemListOrder: "https://schema.org/ItemListOrderAscending",
    itemListElement: SITELINK_PAGES.map((page, index) => ({
      "@type": "SiteNavigationElement",
      "@id": `${absoluteSeoUrl(page.path)}#nav`,
      position: index + 1,
      name: page.name,
      description: page.description,
      url: absoluteSeoUrl(page.path),
    })),
  };
}

const CATALOG_OFFERS = [
  {
    name: "Personal Loan",
    path: "/products/personal-loan",
    description:
      "Apply personal loan online from ₹1 lakh to ₹50 lakh. Partner lender sets the final offer after eligibility.",
  },
  {
    name: "Home Loan",
    path: "/products/home-loan",
    description:
      "Home loan and balance transfer from ₹1 lakh to ₹1 crore via partner banks and NBFCs.",
  },
  {
    name: "Balance Transfer & Top-Up",
    path: "/products/balance-transfer-topup",
    description:
      "Home loan or LAP balance transfer with optional top-up from ₹1 lakh to ₹1 crore.",
  },
  {
    name: "Vehicle Loan",
    path: "/products/vehicle-loan",
    description:
      "Vehicle loans from ₹1 lakh for new/used car, taxi, tractor, commercial vehicle, or equipment.",
  },
  {
    name: "Loan Against Car",
    path: "/products/loan-against-car",
    description:
      "Loan against your existing car from ₹1 lakh — keep driving and get funds from partner lenders.",
  },
  {
    name: "Business Loan",
    path: "/products/business-loan",
    description:
      "MSME and startup business loans from ₹1 lakh to ₹1 crore with a digital application.",
  },
  {
    name: "Insurance",
    path: "/products/insurance",
    description: "Life, health and motor insurance plans — compare and apply online.",
  },
  {
    name: "Credit Card",
    path: "/products/credit-card",
    description: "Apply FD credit card and lifetime-free credit cards online in India.",
  },
] as const;

export function serviceCatalogJsonLd() {
  return {
    "@type": "OfferCatalog",
    "@id": `${PUBLIC_SITE_URL}/#services`,
    name: `${SITE_NAME} products`,
    numberOfItems: CATALOG_OFFERS.length,
    itemListElement: CATALOG_OFFERS.map((offer, index) => ({
      "@type": "Offer",
      position: index + 1,
      ...("price" in offer && offer.price
        ? { priceCurrency: "INR", price: offer.price }
        : {}),
      itemOffered: {
        "@type": "Service",
        name: offer.name,
        description: offer.description,
        url: absoluteSeoUrl(offer.path),
        provider: { "@id": `${PUBLIC_SITE_URL}/#organization` },
      },
    })),
  };
}

export function breadcrumbJsonLd(
  items: { name: string; path: string }[],
  pagePath?: string,
) {
  const listPath = pagePath ?? items[items.length - 1]?.path ?? "/";
  return {
    "@type": "BreadcrumbList",
    "@id": `${absoluteSeoUrl(listPath)}#breadcrumb`,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteSeoUrl(item.path),
    })),
  };
}

export function faqPageJsonLd(
  items: { question: string; answer: string }[],
  path = "/",
): Record<string, unknown> | null {
  const rows = items.filter((item) => item.question?.trim() && item.answer?.trim());
  if (!rows.length) return null;
  return {
    "@type": "FAQPage",
    "@id": `${absoluteSeoUrl(path)}#faq`,
    inLanguage: "en-IN",
    mainEntity: rows.map((item) => ({
      "@type": "Question",
      name: item.question.trim(),
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer.trim(),
      },
    })),
  };
}

export function financialServiceJsonLd(input: {
  name: string;
  description: string;
  path: string;
  serviceType: string;
}) {
  return {
    "@type": "FinancialService",
    "@id": `${absoluteSeoUrl(input.path)}#service`,
    name: input.name,
    description: input.description,
    url: absoluteSeoUrl(input.path),
    provider: { "@id": `${PUBLIC_SITE_URL}/#organization` },
    areaServed: {
      "@type": "Country",
      name: "India",
    },
    serviceType: input.serviceType,
    termsOfService: absoluteSeoUrl("/terms-and-conditions"),
  };
}

/** LoanOrCredit schema with platform apply amount band (not a guaranteed sanction). */
export function loanOrCreditJsonLd(input: {
  name: string;
  description: string;
  path: string;
  minAmount: number;
  maxAmount: number;
}) {
  return {
    "@type": "LoanOrCredit",
    "@id": `${absoluteSeoUrl(input.path)}#loan`,
    name: input.name,
    description: input.description,
    url: absoluteSeoUrl(input.path),
    provider: { "@id": `${PUBLIC_SITE_URL}/#organization` },
    areaServed: { "@type": "Country", name: "India" },
    currency: "INR",
    amount: {
      "@type": "MonetaryAmount",
      currency: "INR",
      minValue: input.minAmount,
      maxValue: input.maxAmount,
    },
  };
}

export function personalLoanProductJsonLd(path = "/products/personal-loan") {
  return loanOrCreditJsonLd({
    name: "Personal Loan",
    description:
      "Apply online for a personal loan from ₹1 lakh to ₹50 lakh. The partner lender decides the offer after eligibility.",
    path,
    minAmount: 1_00_000,
    maxAmount: 50_00_000,
  });
}

export function localBusinessJsonLd() {
  return {
    "@type": ["LocalBusiness", "FinancialService"],
    "@id": `${PUBLIC_SITE_URL}/#localbusiness`,
    name: SITE_NAME,
    image: absoluteSeoUrl(DEFAULT_OG_IMAGE),
    url: `${PUBLIC_SITE_URL}/`,
    telephone: CONTACT.PHONE_TEL,
    email: CONTACT.EMAIL,
    priceRange: "$$",
    parentOrganization: { "@id": `${PUBLIC_SITE_URL}/#organization` },
    address: {
      "@type": "PostalAddress",
      streetAddress: CONTACT.ADDRESS,
      addressLocality: "Jaipur",
      addressRegion: "Rajasthan",
      postalCode: "302002",
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 26.9124,
      longitude: 75.7873,
    },
    hasMap: PUBLIC_GOOGLE_MAPS_DIRECTIONS_URL,
    openingHoursSpecification: {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ],
      opens: "10:00",
      closes: "19:00",
    },
    areaServed: { "@type": "Country", name: "India" },
    sameAs: SOCIAL_SAME_AS,
  };
}

export type WebPageSchemaType =
  | "WebPage"
  | "AboutPage"
  | "ContactPage"
  | "CollectionPage"
  | "WebSite";

export function webPageJsonLd(input: {
  name: string;
  description: string;
  path: string;
  type?: WebPageSchemaType;
  image?: string;
  includeBreadcrumb?: boolean;
  mainEntityId?: string;
}) {
  const url = absoluteSeoUrl(input.path);
  const image = input.image ?? DEFAULT_OG_IMAGE;
  return {
    "@type": input.type ?? "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: input.name,
    description: input.description,
    isPartOf: { "@id": `${PUBLIC_SITE_URL}/#website` },
    about: { "@id": `${PUBLIC_SITE_URL}/#organization` },
    publisher: { "@id": `${PUBLIC_SITE_URL}/#organization` },
    ...(input.includeBreadcrumb ? { breadcrumb: { "@id": `${url}#breadcrumb` } } : {}),
    ...(input.mainEntityId ? { mainEntity: { "@id": input.mainEntityId } } : {}),
    primaryImageOfPage: {
      "@type": "ImageObject",
      url: absoluteSeoUrl(image),
    },
    inLanguage: "en-IN",
    dateModified: SEO_CONTENT_MODIFIED,
    isAccessibleForFree: true,
  };
}

/**
 * Full SEO “glue” graph for every public page so Google can link brand ↔ site ↔ page.
 * Core: Organization + WebSite + SiteNavigation + WebPage + Breadcrumb (+ extras).
 */
export function pageSeoGlue(input: {
  name: string;
  description: string;
  path: string;
  pageType?: WebPageSchemaType;
  image?: string;
  crumbs?: { name: string; path: string }[];
  extra?: Array<Record<string, unknown> | null | undefined>;
  /** Kept for callers; catalog is always in the graph so Organization.hasOfferCatalog resolves. */
  includeServiceCatalog?: boolean;
  includeLocalBusiness?: boolean;
}) {
  const isHome = !input.path || input.path === "/";
  const sitelinkName = PAGE_SEO[normalizeKeywordPath(input.path)]?.sitelink ?? input.name;
  const extras = (input.extra ?? []).filter(
    (node): node is Record<string, unknown> => Boolean(node),
  );
  const mainEntity = extras.find((node) => {
    const type = node["@type"];
    return type === "LoanOrCredit" || type === "FinancialService" || type === "WebApplication";
  });
  const crumbs =
    input.crumbs ??
    (isHome
      ? []
      : [
          { name: "Home", path: "/" },
          { name: sitelinkName, path: input.path },
        ]);

  const nodes: Record<string, unknown>[] = [
    organizationJsonLd(),
    websiteJsonLd(),
    siteNavigationJsonLd(),
    webPageJsonLd({
      name: input.name,
      description: input.description,
      path: input.path,
      type: input.pageType ?? "WebPage",
      image: input.image,
      includeBreadcrumb: crumbs.length > 1,
      mainEntityId: typeof mainEntity?.["@id"] === "string" ? mainEntity["@id"] : undefined,
    }),
  ];

  if (crumbs.length > 1) {
    nodes.push(breadcrumbJsonLd(crumbs, input.path));
  }

  nodes.push(serviceCatalogJsonLd());
  if (input.includeLocalBusiness) {
    nodes.push(localBusinessJsonLd());
  }
  nodes.push(...extras);

  return graphJsonLd(...nodes);
}

export function graphJsonLd(...nodes: Array<Record<string, unknown> | null | undefined>) {
  return {
    "@context": "https://schema.org",
    "@graph": nodes.filter((node): node is Record<string, unknown> => Boolean(node)),
  };
}

export { renderLlmsFullTxt, renderLlmsTxt } from "./seo-llms.ts";
