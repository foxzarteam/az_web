import LoanPageView, { loanPageMetadata } from "@/app/components/products/loans/LoanPageView";
import PartnerReferredApply from "@/app/components/affiliate/PartnerReferredApply";

export const metadata = loanPageMetadata("vehicle-loan");

export default async function VehicleLoanPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string | string[] }>;
}) {
  return (
    <PartnerReferredApply slug="vehicle-loan" searchParams={searchParams}>
      <LoanPageView pageKey="vehicle-loan" />
    </PartnerReferredApply>
  );
}
