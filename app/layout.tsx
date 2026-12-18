import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { DM_Sans } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";
import AosInit from "@/app/components/AosInit";
import { PUBLIC_SITE_URL } from "@/app/config/constants";
import { getActiveCatalog } from "@/app/data/getActiveServices";
import { ServiceCardsProvider } from "@/app/components/providers/ServiceCardsProvider";
import {
  DEFAULT_OG_IMAGE,
  DEFAULT_OG_IMAGE_ALT,
  SEO_INDEXING_ENABLED,
  SITE_DEFAULT_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
} from "@/app/lib/seo";
import Header from "./components/layout/header";
import Footer from "./components/layout/footer";
import LoanHelperChatLazy from "./components/loan-helper/LoanHelperChatLazy";
import WhatsAppFloat from "./components/whatsapp/WhatsAppFloat";
import PartnerLandingHero from "./components/affiliate/PartnerLandingHero";
import PartnerRefSession from "./components/affiliate/PartnerRefSession";
import GoogleMarketingTags from "./components/seo/GoogleMarketingTags";

const dmSans = DM_Sans({
  subsets: ["latin"],
  display: "swap",
  preload: true,
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAF8FF" },
    { media: "(prefers-color-scheme: dark)", color: "#0c121e" },
  ],
};

export const metadata: Metadata = {
  // Canonical + og:url belong on each page via buildPageMetadata({ path }).
  // Do not set alternates.canonical here — child pages would inherit "/" .
  metadataBase: new URL(PUBLIC_SITE_URL),
  title: {
    default: `${SITE_NAME} | ${SITE_TAGLINE}`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DEFAULT_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: PUBLIC_SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "finance",
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: SITE_NAME,
    title: `${SITE_NAME} | ${SITE_TAGLINE}`,
    description: SITE_DEFAULT_DESCRIPTION,
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: DEFAULT_OG_IMAGE_ALT,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} | ${SITE_TAGLINE}`,
    description: SITE_DEFAULT_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
  robots: SEO_INDEXING_ENABLED
    ? {
        index: true,
        follow: true,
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
  icons: {
    icon: [{ url: "/favicon.webp", type: "image/webp", sizes: "64x64" }],
    shortcut: "/favicon.webp",
    apple: [{ url: "/images/logo/app_icon.webp", sizes: "192x192", type: "image/webp" }],
  },
  manifest: "/site.webmanifest",
  other: {
    "geo.region": "IN-RJ",
    "geo.placename": "Jaipur",
    "geo.position": "26.9124;75.7873",
    ICBM: "26.9124, 75.7873",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const catalog = await getActiveCatalog();

  return (
    <html lang="en-IN" suppressHydrationWarning className="min-h-[100dvh]">
      <body className={`${dmSans.className} min-h-[100dvh] min-w-0`} suppressHydrationWarning>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-[100] focus:rounded-md focus:bg-white focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-midnight_text"
        >
          Skip to main content
        </a>
        <GoogleMarketingTags />
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          enableColorScheme={false}
          disableTransitionOnChange
        >
          <AosInit>
            <Suspense fallback={null}>
              <PartnerRefSession />
            </Suspense>
            <ServiceCardsProvider
              cards={catalog.cards}
              insuranceTypes={catalog.insuranceTypes}
              vehicleCategories={catalog.vehicleCategories}
              loanProducts={catalog.loanProducts}
            >
              <Header />
              <PartnerLandingHero />
              <div
                id="main-content"
                className="relative min-w-0 w-full max-w-full pb-[env(safe-area-inset-bottom,0px)]"
              >
                {children}
              </div>
              <Footer />
            </ServiceCardsProvider>
            <LoanHelperChatLazy />
            <WhatsAppFloat />
          </AosInit>
        </ThemeProvider>
      </body>
    </html>
  );
}
