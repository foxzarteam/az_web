export interface CreateLeadRequest {
  pan?: string;
  mobileNumber: string;
  fullName: string;
  /** Service slug with underscores (personal-loan → personal_loan). */
  category: string;
  userId?: string;
  email?: string;
  pincode?: string;
  requiredAmount?: number;
  loanAmt?: string;
  insType?: string;
  netMonthlyIncome?: number;
  employmentType?: string;
  referralCode?: string;
  cibilBand?: string;
  creditCardKind?: "fd" | "normal";
  fdAmount?: number;
  vehicleCategory?: string;
  carDetails?: string;
  vehicleRc?: string;
  existingCarLoan?: boolean;
  hasExistingEmi?: boolean;
  totalMonthlyEmi?: number;
  /** True only when the applicant checked the lead-form consent box. */
  consentAccepted: boolean;
  /** Balance transfer and top-up answers. Stored by these input names. */
  loanType?: string;
  bank?: string;
  balance?: string;
  rate?: string;
  topup?: string;
  emiDuration?: string;
  emiTrack?: string;
  employment?: string;
  income?: string;
}

export interface CreateLeadResponse {
  success: boolean;
  data?: unknown;
  message?: string;
  code?: string;
}

export type LeadRecord = {
  id?: string;
  mobile_number?: string;
  full_name?: string;
  pan?: string;
  category?: string;
};

/** Same-origin BFF — browser never calls Nest directly. */
export function getLeadsApiBase(): string {
  return "/api/leads";
}
