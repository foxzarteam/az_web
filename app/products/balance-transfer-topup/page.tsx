import LoanPageView, { loanPageMetadata } from "@/app/components/products/loans/LoanPageView";

export const metadata = loanPageMetadata("balance-transfer-topup");

export default function BalanceTransferTopupPage() {
  return <LoanPageView pageKey="balance-transfer-topup" />;
}
