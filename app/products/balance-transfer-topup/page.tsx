import LoanPageView, { loanPageMetadata } from "@/app/components/products/loans/LoanPageView";
import PartnerReferredApply from "@/app/components/affiliate/PartnerReferredApply";

export const metadata = loanPageMetadata("balance-transfer-topup");

export default async function BalanceTransferTopupPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string | string[] }>;
}) {
  return (
    <PartnerReferredApply slug="balance-transfer-topup" searchParams={searchParams}>
      <LoanPageView pageKey="balance-transfer-topup" />
    </PartnerReferredApply>
  );
}
