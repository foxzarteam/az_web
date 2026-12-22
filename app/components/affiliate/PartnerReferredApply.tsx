import type { ReactNode } from "react";
import PartnerApplyForm from "@/app/partner/dashboard/apply/PartnerApplyForm";
import { firstSearchParam, isPublicApplySlug } from "@/app/lib/affiliate/links";
import { normalizeAffiliateCode } from "@/app/lib/affiliate/code";
import { fetchPublicPartner } from "@/app/lib/server/fetchPublicPartner";
import BankPartners from "@/app/components/home/bank-partners";
import CtaBanner from "@/app/about/components/cta-banner";

type SearchParams = Promise<{ ref?: string | string[] }>;

/** Same product images shown beside the form on the public product pages. */
const PRODUCT_FORM_IMAGES: Record<string, { src: string; alt: string; className: string }> = {
  "personal-loan": {
    src: "/images/service/personal.webp?v=2",
    alt: "Personal Loan",
    className: "block h-auto w-full max-w-[560px] object-contain",
  },
  "home-loan": {
    src: "/images/service/personal.webp?v=2",
    alt: "Home Loan",
    className: "block h-auto w-full max-w-[560px] object-contain",
  },
  "vehicle-loan": {
    src: "/images/service/personal.webp?v=2",
    alt: "Vehicle Loan",
    className: "block h-auto w-full max-w-[560px] object-contain",
  },
  "business-loan": {
    src: "/images/service/personal.webp?v=2",
    alt: "Business Loan",
    className: "block h-auto w-full max-w-[560px] object-contain",
  },
  "balance-transfer-topup": {
    src: "/images/service/bt.webp?v=4",
    alt: "Home loan balance transfer and top-up",
    className: "block h-auto w-full max-w-[560px] object-contain",
  },
  "loan-against-car": {
    src: "/images/features/old.webp?v=2",
    alt: "Loan Against Car",
    className: "block h-auto w-full max-w-[300px] object-contain sm:max-w-[360px] lg:max-w-[420px]",
  },
  "credit-card": {
    src: "/images/service/card.webp?v=2",
    alt: "Credit Card",
    className: "block h-auto w-full max-w-[560px] object-contain",
  },
  insurance: {
    src: "/images/service/insurance.webp?v=2",
    alt: "Insurance",
    className: "block h-auto w-full max-w-[560px] object-contain",
  },
};

/** Product page without `?ref=` stays public. Valid partner `?ref=` opens the share apply form. */
export default async function PartnerReferredApply({
  slug,
  searchParams,
  children,
}: {
  slug: string;
  searchParams?: SearchParams;
  children: ReactNode;
}) {
  if (!isPublicApplySlug(slug)) return children;

  const query = searchParams ? await searchParams : {};
  const ref = normalizeAffiliateCode(firstSearchParam(query.ref));
  if (!ref) return children;

  const partner = await fetchPublicPartner(ref);
  if (partner === null) return children;

  const productImage = PRODUCT_FORM_IMAGES[slug];

  return (
    <main className="public-apply-page bg-white pt-16 md:pt-20">
      <div className="container mx-auto grid w-full max-w-full grid-cols-1 items-center gap-6 px-4 sm:px-6 lg:max-w-screen-xl lg:grid-cols-12 lg:gap-10 lg:px-8">
        <div className="public-apply-form order-1 mx-auto w-full min-w-0 lg:col-span-7">
          <PartnerApplyForm mode="public" productSlug={slug} />
        </div>
        {productImage ? (
          <div className="order-2 flex min-w-0 items-center justify-center pb-8 lg:col-span-5 lg:pb-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={productImage.src}
              alt={productImage.alt}
              className={productImage.className}
            />
          </div>
        ) : null}
      </div>
      <BankPartners />
      <CtaBanner
        title="Your Loan & Insurance Is One Step Away"
        description="Share a few details and we’ll help you move forward — a quick, simple, and secure process."
        primaryLabel="Apply Now"
        showSecondary={false}
        scrollToTop
      />
    </main>
  );
}
