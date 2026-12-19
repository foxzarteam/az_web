import type { Metadata } from "next";
import ServicePage from "@/app/components/services/ServicePage";
import HowItWorks from "@/app/components/products/loans/HowItWorks";
import LoanPurposes from "@/app/components/home/loan-purposes";
import VehicleNeedSection from "@/app/components/products/vehicle/VehicleNeedSection";
import LoanCategories from "@/app/components/products/loans/LoanCategories";
import { LoanSelectionProvider } from "@/app/components/products/loans/loanSelection";
import BalanceTransferApply from "@/app/components/products/balance-transfer/BalanceTransferApply";
import BalanceTransferTrust from "@/app/components/products/balance-transfer/BalanceTransferTrust";
import FaqSection from "@/app/components/home/faq";
import {
  BALANCE_TRANSFER_FAQ_ITEMS,
  BUSINESS_LOAN_FAQ_ITEMS,
  HOME_LOAN_FAQ_ITEMS,
  LOANS_HUB_FAQ_ITEMS,
  PERSONAL_LOAN_FAQ_ITEMS,
  VEHICLE_LOAN_FAQ_ITEMS,
  type FaqItem,
} from "@/app/components/home/faq/faq-data";
import CtaBanner from "@/app/about/components/cta-banner";
import BankPartners from "@/app/components/home/bank-partners";
import JsonLd from "@/app/components/seo/JsonLd";
import SeoSnippetSource from "@/app/components/seo/SeoSnippetSource";
import PageGuide from "@/app/components/seo/PageGuide";
import { PAGE_GUIDES } from "@/app/lib/seo-page-guides";
import {
  faqPageJsonLd,
  financialServiceJsonLd,
  indexedPageMetadata,
  loanOrCreditJsonLd,
  pageSeoCopy,
  pageSeoGlue,
  personalLoanProductJsonLd,
} from "@/app/lib/seo";
import {
  HOME_LOAN_AMOUNT_MAX,
  HOME_LOAN_AMOUNT_MIN,
  PERSONAL_LOAN_AMOUNT_MAX,
  PERSONAL_LOAN_AMOUNT_MIN,
  VEHICLE_LOAN_AMOUNT_MAX,
  VEHICLE_LOAN_AMOUNT_MIN,
} from "@/app/lib/leads/loanAmountLimits";

export type LoanPageKey =
  | "loans"
  | "personal-loan"
  | "home-loan"
  | "balance-transfer-topup"
  | "vehicle-loan"
  | "business-loan";

type LoanPageCopy = {
  slug: string;
  path: string;
  title: string;
  description: string;
  crumb: string;
  h1: string;
  serviceName: string;
  serviceDescription: string;
  image?: string;
};

const LOAN_PAGES: Record<LoanPageKey, LoanPageCopy> = {
  loans: {
    slug: "personal-loan",
    path: "/products/loans",
    ...pageSeoCopy("/products/loans"),
    crumb: "Loans",
    h1: "Loans",
    serviceName: "Loan",
    serviceDescription:
      "Personal, home, vehicle, and business loans with a digital application. The partner lender decides the offer after eligibility.",
  },
  "personal-loan": {
    slug: "personal-loan",
    path: "/products/personal-loan",
    ...pageSeoCopy("/products/personal-loan"),
    crumb: "Personal Loan",
    h1: "Personal Loan",
    serviceName: "Personal Loan",
    serviceDescription:
      "Apply personal loan online from ₹1 lakh to ₹50 lakh. The partner lender decides the offer after eligibility.",
  },
  "home-loan": {
    slug: "home-loan",
    path: "/products/home-loan",
    ...pageSeoCopy("/products/home-loan"),
    crumb: "Home Loan",
    h1: "Home Loan",
    serviceName: "Home Loan",
    serviceDescription:
      "Home loan from ₹1 lakh to ₹1 crore via partner banks and NBFCs with a guided digital application.",
  },
  "balance-transfer-topup": {
    slug: "balance-transfer-topup",
    path: "/products/balance-transfer-topup",
    ...pageSeoCopy("/products/balance-transfer-topup"),
    crumb: "Balance Transfer & Top-Up",
    h1: "Home Loan Balance Transfer & Top-Up",
    serviceName: "Home Loan Balance Transfer & Top-Up",
    serviceDescription:
      "Home loan and LAP balance transfer with optional top-up from ₹1 lakh to ₹1 crore. Soft inquiry only on this form.",
  },
  "vehicle-loan": {
    slug: "vehicle-loan",
    path: "/products/vehicle-loan",
    ...pageSeoCopy("/products/vehicle-loan"),
    image: "/images/og-default.jpg",
    crumb: "Vehicle Loan",
    h1: "Vehicle Loan",
    serviceName: "Vehicle Loan",
    serviceDescription:
      "Vehicle loans from ₹1 lakh for car, taxi, tractor and commercial vehicles with a simple online application.",
  },
  "business-loan": {
    slug: "business-loan",
    path: "/products/business-loan",
    ...pageSeoCopy("/products/business-loan"),
    crumb: "Business Loan",
    h1: "Business Loan",
    serviceName: "Business Loan",
    serviceDescription:
      "MSME and startup business loans from ₹1 lakh to ₹1 crore with a digital application.",
  },
};

function loanProductSchema(pageKey: LoanPageKey, page: LoanPageCopy) {
  if (pageKey === "loans") {
    return personalLoanProductJsonLd(page.path);
  }
  if (pageKey === "personal-loan") {
    return loanOrCreditJsonLd({
      name: page.serviceName,
      description: page.description,
      path: page.path,
      minAmount: PERSONAL_LOAN_AMOUNT_MIN,
      maxAmount: PERSONAL_LOAN_AMOUNT_MAX,
    });
  }
  if (pageKey === "vehicle-loan") {
    return loanOrCreditJsonLd({
      name: page.serviceName,
      description: page.description,
      path: page.path,
      minAmount: VEHICLE_LOAN_AMOUNT_MIN,
      maxAmount: VEHICLE_LOAN_AMOUNT_MAX,
    });
  }
  // home, business, BT share ₹1L–₹1Cr platform band
  return loanOrCreditJsonLd({
    name: page.serviceName,
    description: page.description,
    path: page.path,
    minAmount: HOME_LOAN_AMOUNT_MIN,
    maxAmount: HOME_LOAN_AMOUNT_MAX,
  });
}

export function loanPageMetadata(pageKey: LoanPageKey): Metadata {
  const page = LOAN_PAGES[pageKey];
  return indexedPageMetadata(page.path, {
    image: page.image ?? "/images/service/personal.webp",
    imageAlt: `${page.h1} with Apni Zaroorat`,
  });
}

function faqItemsForLoanPage(pageKey: LoanPageKey): FaqItem[] {
  switch (pageKey) {
    case "loans":
      return LOANS_HUB_FAQ_ITEMS;
    case "personal-loan":
      return PERSONAL_LOAN_FAQ_ITEMS;
    case "home-loan":
      return HOME_LOAN_FAQ_ITEMS;
    case "vehicle-loan":
      return VEHICLE_LOAN_FAQ_ITEMS;
    case "business-loan":
      return BUSINESS_LOAN_FAQ_ITEMS;
    case "balance-transfer-topup":
      return BALANCE_TRANSFER_FAQ_ITEMS;
    default:
      return PERSONAL_LOAN_FAQ_ITEMS;
  }
}

export default function LoanPageView({ pageKey }: { pageKey: LoanPageKey }) {
  const page = LOAN_PAGES[pageKey];
  const faqItems = faqItemsForLoanPage(pageKey);
  const structuredData = pageSeoGlue({
    name: page.title,
    description: page.description,
    path: page.path,
    image: page.image ?? "/images/service/personal.webp",
    includeServiceCatalog: pageKey === "loans",
    crumbs: [
      { name: "Home", path: "/" },
      { name: "Products", path: "/products" },
      { name: page.crumb, path: page.path },
    ],
    extra: [
      financialServiceJsonLd({
        name: page.serviceName,
        description: page.description,
        path: page.path,
        serviceType: page.serviceName,
      }),
      loanProductSchema(pageKey, page),
      faqPageJsonLd(faqItems, page.path),
    ],
  });

  return (
    <SeoSnippetSource title={page.title} description={page.description}>
      <JsonLd data={structuredData} />
      <LoanSelectionProvider initialSlug={page.slug}>
        {pageKey === "loans" ? (
          <div className="bg-white px-4 pt-24 dark:bg-darkmode sm:px-6 sm:pt-28">
            <div className="container mx-auto max-w-full lg:max-w-screen-xl">
              <h1 className="text-2xl font-bold text-midnight_text dark:text-white sm:text-3xl md:text-4xl">
                Compare loans online in India
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-gray dark:text-gray-300 sm:text-base">
                {page.serviceDescription}
              </p>
            </div>
          </div>
        ) : null}
        {pageKey === "balance-transfer-topup" ? (
          <BalanceTransferApply />
        ) : (
          <ServicePage
            title="Loan"
            subtitle={page.serviceDescription}
            imageSrc="/images/service/personal.webp"
            badge="Instant personal loan assistance"
            hideHeader
            keepFormHeadingAsH2={pageKey === "loans"}
            loanTabs
          />
        )}
        <section className="bg-white pb-8 pt-6 dark:bg-darkmode sm:pb-12 sm:pt-10 lg:pt-12">
          <div className="container mx-auto max-w-full px-4 sm:px-6 md:max-w-screen-md lg:max-w-screen-xl lg:px-8">
            <LoanCategories embedded hideHeading whiteIcons className="!py-0" />
          </div>
        </section>
      </LoanSelectionProvider>
      {pageKey === "vehicle-loan" ? <VehicleNeedSection /> : null}
      {pageKey === "balance-transfer-topup" ? <HowItWorks variant="balance-transfer" /> : <LoanPurposes />}
      {pageKey === "balance-transfer-topup" ? <BalanceTransferTrust /> : null}
      <BankPartners />
      {pageKey === "balance-transfer-topup" ? null : <HowItWorks />}
      {PAGE_GUIDES[page.path] ? <PageGuide {...PAGE_GUIDES[page.path]} /> : null}
      <FaqSection items={faqItems} />
      <CtaBanner
        title="Your Loan Is One Step Away"
        description="Share a few details and we’ll help you move forward — a quick, simple, and secure process."
        primaryHref="#apply"
        primaryLabel="Apply Now"
        secondaryHref="/check-eligibility/"
        secondaryLabel="Check Eligibility"
      />
    </SeoSnippetSource>
  );
}
