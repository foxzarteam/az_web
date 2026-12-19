import LoanPageView, { loanPageMetadata } from "@/app/components/products/loans/LoanPageView";
import PartnerReferredApply from "@/app/components/affiliate/PartnerReferredApply";

export const metadata = loanPageMetadata("business-loan");

export default async function BusinessLoanPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string | string[] }>;
}) {
  return (
    <PartnerReferredApply slug="business-loan" searchParams={searchParams}>
      <LoanPageView pageKey="business-loan" />
    </PartnerReferredApply>
  );
}
