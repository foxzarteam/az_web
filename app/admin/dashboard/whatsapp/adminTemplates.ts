export const ADMIN_TEMPLATES = [
  { id: "eligibility_check", label: "Eligibility Check", dot: "#4338ca" },
  { id: "idfc_utm", label: "IDFC UTM", dot: "#be185d" },
  { id: "car_loan_150", label: "Used Car Loan 150%", dot: "#f97316" },
  { id: "fd_credit_card_request", label: "Credit Card Request", dot: "#1d4ed8" },
  { id: "vehicle_refinance_kyc", label: "Used vehicle (purchase) / Existing vehicle (refinanace)", dot: "#2563eb" },
  { id: "vehicle_purchase_kyc", label: "New vehicle loan (purchase)", dot: "#ea580c" },
  { id: "personal_loan_kyc", label: "Personal Loan (PL KYC)", dot: "#128C7E" },
  { id: "self_employed_kyc", label: "Self employee KYC", dot: "#0891b2" },
  { id: "document_pending_reminder", label: "Reminder: Documents Pending", dot: "#d97706" },
  { id: "call_not_answered_followup", label: "Reminder: Call Not Answered", dot: "#7c3aed" },
  { id: "reject_template", label: "Reject Application", dot: "#dc2626" },
  { id: "improve_cibil_score", label: "Improve CIBIL Score", dot: "#0f766e" },
] as const;

export function isAdminTemplateId(value: string): boolean {
  return ADMIN_TEMPLATES.some((item) => item.id === value);
}
