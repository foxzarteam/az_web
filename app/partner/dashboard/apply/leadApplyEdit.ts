import type { AdminLeadRow } from "@/app/lib/admin/fetchLeads";
import { mapServiceToCategory } from "@/app/lib/leads/leadApi";
import { employmentTypeForForm } from "@/app/lib/leads/leadForm";
import { productHrefToSlug } from "@/app/lib/services/allowedProducts";
import type { LeadDocumentMeta } from "@/app/admin/dashboard/leads/leadDisplay";
import { leadDocuments } from "@/app/admin/dashboard/leads/leadDisplay";
import { appendDocumentFilePasswords, type ApplySubmitState } from "./applySubmit";
import type {
  BusinessPlace,
  BusinessRegistration,
  BusinessType,
  EmploymentType,
  HouseType,
  InsuranceApplyType,
  LoanPurpose,
  TransferMode,
} from "./partnerApplyModel";
import { INSURANCE_APPLY_TYPES, LOAN_PURPOSES } from "./partnerApplyModel";

const EDIT_STASH_PREFIX = "az_lead_edit:";

export function stashLeadForEdit(lead: AdminLeadRow): void {
  const id = String(lead.id ?? "").trim();
  if (!id || typeof window === "undefined") return;
  try {
    sessionStorage.setItem(`${EDIT_STASH_PREFIX}${id}`, JSON.stringify(lead));
  } catch {
    /* ignore quota */
  }
}

export function loadStashedLeadForEdit(leadId: string): AdminLeadRow | null {
  const id = String(leadId ?? "").trim();
  if (!id || typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(`${EDIT_STASH_PREFIX}${id}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AdminLeadRow;
    if (String(parsed?.id ?? "").trim() !== id) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearStashedLeadForEdit(leadId: string): void {
  const id = String(leadId ?? "").trim();
  if (!id || typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(`${EDIT_STASH_PREFIX}${id}`);
  } catch {
    /* ignore */
  }
}

/** Resolve apply URL slug from lead category + catalog cards. */
export function leadCategoryToApplySlug(
  category: string,
  cards: { href: string }[],
): string {
  const cat = String(category ?? "").trim().toLowerCase().replace(/-/g, "_");
  if (!cat) return "personal-loan";
  const match = cards.find(
    (card) => mapServiceToCategory(productHrefToSlug(card.href)) === cat,
  );
  if (match) return productHrefToSlug(match.href) || cat.replace(/_/g, "-");
  if (cat === "balance_transfer_topup") return "balance-transfer-topup";
  if (cat === "loan_against_car") return "loan-against-car";
  if (cat === "credit_card") return "credit-card";
  return cat.replace(/_/g, "-");
}

function asText(value: unknown): string {
  if (value == null) return "";
  return String(value).trim();
}

function asDigits(value: unknown, max = 20): string {
  return asText(value).replace(/\D/g, "").slice(0, max);
}

function asYesNo(value: unknown): "" | "yes" | "no" {
  if (value === true || value === "true" || value === "yes") return "yes";
  if (value === false || value === "false" || value === "no") return "no";
  return "";
}

function asEmployment(value: unknown, category?: unknown): EmploymentType {
  const raw = employmentTypeForForm(value, category);
  if (raw === "self_employed") return "self_employed";
  return "salaried";
}

function asTransfer(value: unknown): TransferMode {
  const v = asText(value).toLowerCase();
  if (v === "cash" || v === "cheque" || v === "account") return v;
  return "";
}

function asHouse(value: unknown): HouseType {
  const v = asText(value).toLowerCase();
  if (v === "owned" || v === "rented") return v;
  return "";
}

function asBusinessReg(value: unknown): BusinessRegistration {
  const v = asText(value).toLowerCase().replace(/\s+/g, "_");
  if (v === "gst" || v === "msme" || v === "other_licence" || v === "none") return v;
  return "";
}

function asBusinessType(value: unknown): BusinessType {
  const v = asText(value).toLowerCase();
  if (v === "proprietor" || v === "partnership" || v === "pvt_ltd" || v === "llp") return v;
  return "";
}

function asBusinessPlace(value: unknown): BusinessPlace {
  const v = asText(value).toLowerCase();
  if (v === "owned" || v === "rented") return v;
  return "";
}

function asLoanPurpose(value: unknown): LoanPurpose {
  const v = asText(value).toLowerCase();
  if (LOAN_PURPOSES.some((option) => option.value === v)) return v as LoanPurpose;
  return "home_purchase";
}

function asInsuranceType(value: unknown): InsuranceApplyType {
  const v = asText(value).toLowerCase().replace(/_/g, "-");
  const hit = INSURANCE_APPLY_TYPES.find(
    (option) => option.value === v || option.value.replace(/-/g, "_") === v.replace(/-/g, "_"),
  );
  return (hit?.value ?? "") as InsuranceApplyType;
}

function asCreditKind(value: unknown): "" | "fd" | "normal" {
  const v = asText(value).toLowerCase();
  if (v === "fd" || v === "normal") return v;
  return "";
}

export type LeadApplyPrefill = {
  leadId: string;
  documents: LeadDocumentMeta[];
  loanAmount: string;
  netSalary: string;
  transferMode: TransferMode;
  existingLoan: "" | "yes" | "no";
  monthlyLoan: string;
  businessRegistration: BusinessRegistration;
  yearlyTurnover: string;
  businessVintage: string;
  loanPurpose: LoanPurpose;
  btLoanType: string;
  btBank: string;
  btOtherBank: string;
  btBalance: string;
  btRate: string;
  btTopup: string;
  btEmiDuration: string;
  btEmiTrack: string;
  btEmployment: string;
  btIncome: string;
  btPropertyPincode: string;
  employmentType: EmploymentType;
  vehicleType: string;
  carModel: string;
  carOwnership: string;
  carYear: string;
  existingCarLoan: "" | "yes" | "no";
  pendingCarLoan: string;
  vehicleRcNumber: string;
  insuranceType: InsuranceApplyType;
  creditCardKind: "" | "fd" | "normal";
  fdAmount: string;
  cibilBand: string;
  businessType: BusinessType;
  businessPlace: BusinessPlace;
  fullName: string;
  dob: string;
  phone: string;
  email: string;
  pan: string;
  homeAddress: string;
  city: string;
  pincode: string;
  state: string;
  houseType: HouseType;
  companyName: string;
  companyAddress: string;
  workCity: string;
  workPincode: string;
  workState: string;
};

export function leadToApplyPrefill(lead: AdminLeadRow): LeadApplyPrefill {
  const category = asText(lead.category) || "personal_loan";
  const amount = lead.required_amount != null && lead.required_amount !== ""
    ? String(Math.round(Number(lead.required_amount)) || "")
    : "";
  const income =
    lead.net_monthly_income != null && lead.net_monthly_income !== ""
      ? String(Math.round(Number(lead.net_monthly_income)) || "")
      : "";
  const dobRaw = asText(lead.dob);
  const dob = /^\d{4}-\d{2}-\d{2}/.test(dobRaw) ? dobRaw.slice(0, 10) : "";

  return {
    leadId: String(lead.id ?? "").trim(),
    documents: leadDocuments(lead),
    loanAmount: amount,
    netSalary: income,
    transferMode: asTransfer(lead.transfer_mode),
    existingLoan: asYesNo(lead.has_existing_emi),
    monthlyLoan:
      lead.total_monthly_emi != null && lead.total_monthly_emi !== ""
        ? String(Math.round(Number(lead.total_monthly_emi)) || "")
        : "",
    businessRegistration: asBusinessReg(lead.business_registration),
    yearlyTurnover: asText(lead.yearly_turnover),
    businessVintage: asText(lead.business_vintage),
    loanPurpose: asLoanPurpose(lead.loan_purpose),
    btLoanType: asText(lead.loanType),
    btBank: asText(lead.bank),
    btOtherBank: asText(lead.other_bank),
    btBalance: asText(lead.balance),
    btRate: asText(lead.rate),
    btTopup: asText(lead.topup),
    btEmiDuration: asText(lead.emiDuration),
    btEmiTrack: asText(lead.emiTrack),
    btEmployment: asText(lead.employment),
    btIncome: asText(lead.income),
    btPropertyPincode: asDigits(lead.property_pincode ?? lead.pincode, 6),
    employmentType: asEmployment(lead.employment_type, category),
    vehicleType: asText(lead.vehicle_category),
    carModel: asText(lead.car_details),
    carOwnership: asText(lead.car_ownership).toLowerCase(),
    carYear: asText(lead.car_year),
    existingCarLoan: asYesNo(lead.existing_car_loan),
    pendingCarLoan: asText(lead.pending_car_loan),
    vehicleRcNumber: asText(lead.vehicle_rc),
    insuranceType: asInsuranceType(lead.ins_type),
    creditCardKind: asCreditKind(lead.credit_card_kind),
    fdAmount:
      lead.fd_amount != null && lead.fd_amount !== ""
        ? String(Math.round(Number(lead.fd_amount)) || "")
        : "",
    cibilBand: asText(lead.cibil_band),
    businessType: asBusinessType(lead.business_type),
    businessPlace: asBusinessPlace(lead.business_place),
    fullName: asText(lead.full_name),
    dob,
    phone: asDigits(lead.mobile_number, 10),
    email: asText(lead.email),
    pan: asText(lead.pan).toUpperCase(),
    homeAddress: asText(lead.home_address),
    city: asText(lead.city),
    pincode: asDigits(lead.pincode, 6),
    state: asText(lead.state),
    houseType: asHouse(lead.house_type),
    companyName: asText(lead.company_name),
    companyAddress: asText(lead.company_address),
    workCity: asText(lead.work_city),
    workPincode: asDigits(lead.work_pincode, 6),
    workState: asText(lead.work_state),
  };
}

const MASKED_PAN = /^[A-Z]{5}\*{4}[A-Z]$/;

export function isMaskedPan(value: string): boolean {
  return MASKED_PAN.test(value.trim().toUpperCase());
}

/** JSON body for PATCH /api/admin/leads/:id from multi-step edit. */
export function buildPanelEditPayload(state: ApplySubmitState): Record<string, unknown> {
  const category = (() => {
    if (state.isBalanceTransfer) return "balance_transfer_topup";
    if (state.isCreditCard) return "credit_card";
    if (state.isInsurance) return "insurance";
    if (state.isLoanAgainstCar) return "loan_against_car";
    if (state.isVehicleLoan) return "vehicle_loan";
    if (state.isBusinessLoan) return "business_loan";
    if (state.isHomeLoan) return "home_loan";
    return "personal_loan";
  })();

  const payload: Record<string, unknown> = {
    fullName: state.fullName.trim(),
    mobileNumber: state.phone.trim(),
    email: state.email.trim() || null,
    pincode: (state.pincode.trim() || state.btPropertyPincode.trim()) || null,
    category,
  };

  const pan = state.pan.trim().toUpperCase();
  if (pan && !isMaskedPan(pan)) payload.pan = pan;

  const needsAmount =
    category !== "credit_card" && category !== "insurance" && category !== "balance_transfer_topup";
  if (needsAmount && state.loanAmount.trim()) {
    payload.requiredAmount = Number(state.loanAmount.trim());
  }

  if (state.isInsurance && state.insuranceType) payload.insType = state.insuranceType;

  if (state.isCreditCard) {
    payload.creditCardKind = state.creditCardKind || null;
    if (state.creditCardKind === "fd" && state.fdAmount.trim()) {
      payload.fdAmount = Number(state.fdAmount.trim());
    }
    if (state.creditCardKind === "normal" && state.cibilBand) payload.cibilBand = state.cibilBand;
    if (state.netSalary.trim()) payload.netMonthlyIncome = Number(state.netSalary.trim());
    if (state.transferMode) payload.transferMode = state.transferMode;
    if (state.dob) payload.dob = state.dob;
  } else if (state.isBusinessLoan) {
    payload.employmentType = "self_employed";
    payload.yearlyTurnover = state.yearlyTurnover || null;
    payload.businessRegistration = state.businessRegistration || null;
    payload.businessVintage = state.businessVintage || null;
    payload.netMonthlyIncome = 50_000;
    if (state.cibilBand) payload.cibilBand = state.cibilBand;
    payload.hasExistingEmi = state.existingLoan === "yes";
    payload.totalMonthlyEmi = state.existingLoan === "yes" ? Number(state.monthlyLoan.trim() || 0) : 0;
  } else if (state.isBalanceTransfer) {
    payload.loanType = state.btLoanType || null;
    payload.bank =
      state.btBank === "Other Bank / NBFC" ? state.btOtherBank.trim() : state.btBank || null;
    payload.otherBank = state.btOtherBank || null;
    payload.balance = state.btBalance || null;
    payload.rate = state.btRate || null;
    payload.topup = state.btTopup || null;
    payload.emiDuration = state.btEmiDuration || null;
    payload.emiTrack = state.btEmiTrack || null;
    payload.employment = state.btEmployment || null;
    payload.income = state.btIncome || null;
    payload.propertyPincode = state.btPropertyPincode || null;
    payload.hasExistingEmi = state.existingLoan === "yes";
    payload.totalMonthlyEmi = state.existingLoan === "yes" ? Number(state.monthlyLoan.trim() || 0) : 0;
  } else if (!state.isInsurance) {
    if (state.employmentType) {
      payload.employmentType =
        state.employmentType === "self_employed" ? "self_employed" : "salaried";
    }
    if (state.cibilBand) payload.cibilBand = state.cibilBand;
    if (state.netSalary.trim()) payload.netMonthlyIncome = Number(state.netSalary.trim());
    if (state.transferMode) payload.transferMode = state.transferMode;
    if (!(state.isVehicleLoan && !state.isLoanAgainstCar)) {
      payload.hasExistingEmi = state.existingLoan === "yes";
      payload.totalMonthlyEmi =
        state.existingLoan === "yes" ? Number(state.monthlyLoan.trim() || 0) : 0;
    }
  }

  if (state.isVehicleLoan && !state.isLoanAgainstCar && state.vehicleType) {
    payload.vehicleCategory = state.vehicleType;
  }
  if (state.isLoanAgainstCar) {
    payload.carDetails = state.carModel.trim() || null;
    payload.carOwnership = state.carOwnership || null;
    payload.carYear = state.carYear || null;
    payload.existingCarLoan = state.existingCarLoan === "yes";
    if (state.existingCarLoan === "yes") payload.pendingCarLoan = state.pendingCarLoan.trim() || null;
    const rc = state.vehicleRcNumber.trim();
    if (rc) payload.vehicleRc = rc;
  }
  if (state.isHomeLoan && state.loanPurpose) payload.loanPurpose = state.loanPurpose;

  if (state.dob) payload.dob = state.dob;
  if (state.homeAddress.trim()) payload.homeAddress = state.homeAddress.trim();
  if (state.city.trim()) payload.city = state.city.trim();
  if (state.state) payload.state = state.state;
  if (state.houseType) payload.houseType = state.houseType;
  if (state.companyName.trim()) payload.companyName = state.companyName.trim();
  if (state.companyAddress.trim()) payload.companyAddress = state.companyAddress.trim();
  if (state.workCity.trim()) payload.workCity = state.workCity.trim();
  if (state.workPincode.trim()) payload.workPincode = state.workPincode.trim();
  if (state.workState) payload.workState = state.workState;
  if (state.businessType) payload.businessType = state.businessType;
  if (state.businessPlace) payload.businessPlace = state.businessPlace;

  return payload;
}

export function buildEditDocUploadForm(state: ApplySubmitState): FormData | null {
  const form = new FormData();
  let any = false;
  const append = (field: string, files: File[]) => {
    for (const file of files) {
      if (file instanceof File && file.size > 0) {
        form.append(field, file, file.name);
        any = true;
      }
    }
  };
  append("panDoc", state.panDoc);
  append("aadhaarDoc", state.aadhaarDoc);
  append("photoDoc", state.photoDoc);
  append("salarySlips", state.salarySlips);
  append("itrs", state.itrs);
  append("gstCert", state.gstCert);
  append("propertyPaper", state.propertyPaper);
  append("vehicleRc", state.vehicleRc);
  append("bankStatement", state.bankStatement);
  append("otherDoc", state.otherDoc);
  append("previousInsurance", state.previousInsurance);
  if (state.aadhaarPass.trim()) form.set("aadhaarDocPassword", state.aadhaarPass.trim());
  if (state.salaryPass.trim()) form.set("salarySlipsPassword", state.salaryPass.trim());
  if (state.itrPass.trim()) form.set("itrsPassword", state.itrPass.trim());
  if (state.gstPass.trim()) form.set("gstCertPassword", state.gstPass.trim());
  appendDocumentFilePasswords(form, state);
  const removed = state.removedDocuments ?? [];
  if (removed.length) {
    form.set("removedDocuments", JSON.stringify(removed));
    any = true;
  }
  return any ? form : null;
}
