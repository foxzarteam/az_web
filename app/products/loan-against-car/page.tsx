import type { Metadata } from "next";
import JsonLd from "@/app/components/seo/JsonLd";
import SeoSnippetSource from "@/app/components/seo/SeoSnippetSource";
import {
  faqPageJsonLd,
  financialServiceJsonLd,
  indexedPageMetadata,
  loanOrCreditJsonLd,
  pageSeoCopy,
  pageSeoGlue,
} from "@/app/lib/seo";
import { VEHICLE_LOAN_AMOUNT_MAX, VEHICLE_LOAN_AMOUNT_MIN } from "@/app/lib/leads/loanAmountLimits";
import VehicleLanding from "@/app/products/vehicle/VehicleLanding";
import PartnerReferredApply from "@/app/components/affiliate/PartnerReferredApply";
import { LOAN_AGAINST_CAR_FAQ } from "@/app/products/vehicle/copy";

const PATH = "/products/loan-against-car";
const { title: PAGE_TITLE, description: PAGE_DESC } = pageSeoCopy(PATH);

export const metadata: Metadata = indexedPageMetadata(PATH, {
  image: "/images/features/old.webp",
  imageAlt: "Loan against car online in India — up to 150% of car value | Apni Zaroorat",
});

const structuredData = pageSeoGlue({
  name: PAGE_TITLE,
  description: PAGE_DESC,
  path: PATH,
  image: "/images/features/old.webp",
  includeServiceCatalog: true,
  crumbs: [
    { name: "Home", path: "/" },
    { name: "Products", path: "/products" },
    { name: "Loan Against Car", path: PATH },
  ],
  extra: [
    financialServiceJsonLd({
      name: "Loan Against Car",
      description: PAGE_DESC,
      path: PATH,
      serviceType: "Loan Against Car",
    }),
    loanOrCreditJsonLd({
      name: "Loan Against Car",
      description: PAGE_DESC,
      path: PATH,
      minAmount: VEHICLE_LOAN_AMOUNT_MIN,
      maxAmount: VEHICLE_LOAN_AMOUNT_MAX,
    }),
    faqPageJsonLd(LOAN_AGAINST_CAR_FAQ, PATH),
  ],
});

export default async function LoanAgainstCarPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string | string[] }>;
}) {
  return (
    <PartnerReferredApply slug="loan-against-car" searchParams={searchParams}>
    <SeoSnippetSource title={PAGE_TITLE} description={PAGE_DESC}>
      <JsonLd data={structuredData} />
      <VehicleLanding
        heading="Loan Against Car Online — Get up to 150% of Car Value"
        loanTitle="Loan Against Car"
        loanSubtitle="Need urgent funds? Pledge your existing car, keep driving it, and check eligibility online for offers up to 150% valuation."
        imageSrc="/images/features/old.webp"
        imageClassName="block h-auto w-full max-w-[300px] object-contain sm:max-w-[360px] lg:max-w-[420px]"
        loanBadge="Loan against car"
        initialVehicleCategory="used_car"
        lockVehicleCategory
        needSection="used-car-offer"
        formHeading={
          <>
            Get Funds Against Your{" "}
            <span className="theme-gradient-text font-extrabold">Existing Car</span>
          </>
        }
        faqItems={LOAN_AGAINST_CAR_FAQ}
        ctaTitle="Ready to apply for a loan against your car?"
        ctaDescription="Share a few details, check eligibility, and get offers up to 150% of your car’s value. You keep driving while partner lenders review your application."
      />
    </SeoSnippetSource>
    </PartnerReferredApply>
  );
}
