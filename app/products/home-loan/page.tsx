import LoanPageView, { loanPageMetadata } from "@/app/components/products/loans/LoanPageView";
import PartnerReferredApply from "@/app/components/affiliate/PartnerReferredApply";

export const metadata = loanPageMetadata("home-loan");

export default async function HomeLoanPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string | string[] }>;
}) {
  return (
    <PartnerReferredApply slug="home-loan" searchParams={searchParams}>
      <LoanPageView pageKey="home-loan" />
    </PartnerReferredApply>
  );
}
