import type { FieldKey } from "./partnerApplyModel";

export const APPLY_FIELD_IDS: Partial<Record<FieldKey, string>> = {
  vehicleType: "az-apply-vehicle-type",
  vehicleRcNumber: "az-apply-vehicle-rc-number",
  carModel: "az-apply-car-model",
  carOwnership: "az-apply-car-ownership",
  carYear: "az-apply-car-year",
  existingCarLoan: "az-apply-existing-car-loan",
  pendingCarLoan: "az-apply-pending-car-loan",
  employmentType: "az-apply-employment",
  cibilBand: "az-apply-intro-cibil",
  loanPurpose: "az-apply-loan-purpose",
  loanAmount: "az-apply-loan-amount",
  netSalary: "az-apply-net-salary",
  transferMode: "az-apply-transfer-mode",
  existingLoan: "az-apply-existing-loan",
  monthlyLoan: "az-apply-monthly-loan",
  businessRegistration: "az-apply-business-registration",
  yearlyTurnover: "az-apply-turnover",
  businessVintage: "az-apply-vintage",
  fullName: "az-apply-full-name",
  dob: "az-apply-dob",
  phone: "az-apply-phone",
  email: "az-apply-email",
  pan: "az-apply-pan",
  homeAddress: "az-apply-home-address",
  city: "az-apply-city",
  pincode: "az-apply-pincode",
  state: "az-apply-state",
  houseType: "az-apply-house-type",
  companyName: "az-apply-company-name",
  companyAddress: "az-apply-company-address",
  workCity: "az-apply-work-city",
  workPincode: "az-apply-work-pincode",
  workState: "az-apply-work-state",
  businessType: "az-apply-business-type",
  businessPlace: "az-apply-business-place",
  otherDoc: "az-apply-all-documents",
};

const API_FIELD_TO_KEY: Record<string, FieldKey> = {
  carDetails: "carModel",
  car_details: "carModel",
  vehicleRc: "vehicleRcNumber",
  vehicle_rc: "vehicleRcNumber",
  vehicleCategory: "vehicleType",
  requiredAmount: "loanAmount",
  netMonthlyIncome: "netSalary",
  mobileNumber: "phone",
  employmentType: "employmentType",
  cibilBand: "cibilBand",
  existingCarLoan: "existingCarLoan",
  existing_car_loan: "existingCarLoan",
  hasExistingEmi: "existingLoan",
  totalMonthlyEmi: "monthlyLoan",
  pan: "pan",
  pincode: "pincode",
  fullName: "fullName",
  email: "email",
  transferMode: "transferMode",
  transfer_mode: "transferMode",
};

/** Map API / DTO field names and messages onto the visible apply input. */
export function mapApplyApiField(field?: string | null, message?: string | null): FieldKey | null {
  const key = API_FIELD_TO_KEY[String(field ?? "").trim()];
  if (key) return key;
  const msg = String(message ?? "").toLowerCase();
  if (!msg) return null;
  if (msg.includes("car model") || msg.includes("car detail")) return "carModel";
  if (msg.includes("rc number")) return "vehicleRcNumber";
  if (msg.includes("vehicle categor") || msg.includes("vehicle type")) return "vehicleType";
  if (msg.includes("existing car loan")) return "existingCarLoan";
  if (msg.includes("cibil")) return "cibilBand";
  if (msg.includes("pincode")) return "pincode";
  if (msg.includes("mobile")) return "phone";
  if (msg.includes(" pan") || msg.startsWith("pan") || msg.includes("invalid pan")) return "pan";
  if (msg.includes("employment")) return "employmentType";
  if (msg.includes("loan amount")) return "loanAmount";
  return null;
}

export function focusApplyField(key: FieldKey) {
  const id = APPLY_FIELD_IDS[key];
  if (!id || typeof document === "undefined") return;
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "center" });
  if (el instanceof HTMLElement) el.focus({ preventScroll: true });
}
