import LoanPageView, { loanPageMetadata } from "@/app/components/products/loans/LoanPageView";
import PartnerReferredApply from "@/app/components/affiliate/PartnerReferredApply";

export const metadata = loanPageMetadata("personal-loan");

export default async function PersonalLoanPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string | string[] }>;
}) {
  return (
    <PartnerReferredApply slug="personal-loan" searchParams={searchParams}>
      <LoanPageView pageKey="personal-loan" />
    </PartnerReferredApply>
  );
}
