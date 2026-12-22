import type { ReactNode } from "react";
import PartnerApplyForm from "@/app/partner/dashboard/apply/PartnerApplyForm";
import { firstSearchParam, isPublicApplySlug } from "@/app/lib/affiliate/links";
import { normalizeAffiliateCode } from "@/app/lib/affiliate/code";
import { fetchPublicPartner } from "@/app/lib/server/fetchPublicPartner";
import BankPartners from "@/app/components/home/bank-partners";
import CtaBanner from "@/app/about/components/cta-banner";

type SearchParams = Promise<{ ref?: string | string[] }>;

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

  return (
    <main className="public-apply-page bg-[#F5F7FB] pt-16 dark:bg-darkmode md:pt-20">
      <div className="public-apply-form mx-auto w-full max-w-[30rem]">
        <PartnerApplyForm mode="public" productSlug={slug} />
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
