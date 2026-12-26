import type { ApplyProduct } from "./partnerApplyModel";

export type ApplySubmitState = {
  product: ApplyProduct;
  isBalanceTransfer: boolean;
  isLoanAgainstCar: boolean;
  isVehicleLoan: boolean;
  isBusinessLoan: boolean;
  isHomeLoan: boolean;
  isCreditCard: boolean;
  isInsurance: boolean;
  loanAmount: string;
  netSalary: string;
  transferMode: string;
  existingLoan: "" | "yes" | "no";
  monthlyLoan: string;
  businessRegistration: string;
  yearlyTurnover: string;
  businessVintage: string;
  loanPurpose: string;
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
  employmentType: string;
  vehicleType: string;
  carModel: string;
  carOwnership: string;
  carYear: string;
  existingCarLoan: "" | "yes" | "no";
  pendingCarLoan: string;
  vehicleRcNumber: string;
  insuranceType: string;
  creditCardKind: string;
  fdAmount: string;
  cibilBand: string;
  businessType: string;
  businessPlace: string;
  fullName: string;
  dob: string;
  phone: string;
  email: string;
  pan: string;
  homeAddress: string;
  city: string;
  pincode: string;
  state: string;
  houseType: string;
  companyName: string;
  companyAddress: string;
  workCity: string;
  workPincode: string;
  workState: string;
  panDoc: File[];
  aadhaarDoc: File[];
  aadhaarPass: string;
  photoDoc: File[];
  salarySlips: File[];
  salaryPass: string;
  itrs: File[];
  itrPass: string;
  gstCert: File[];
  gstPass: string;
  propertyPaper: File[];
  vehicleRc: File[];
  bankStatement: File[];
  otherDoc: File[];
  previousInsurance: File[];
  documentPasswords?: Record<string, string>;
  removedDocuments?: { field: string; index: number }[];
};

function categoryFromState(state: ApplySubmitState): string {
  if (state.isBalanceTransfer) return "balance_transfer_topup";
  if (state.isCreditCard) return "credit_card";
  if (state.isInsurance) return "insurance";
  if (state.isLoanAgainstCar) return "loan_against_car";
  if (state.isVehicleLoan) return "vehicle_loan";
  if (state.isBusinessLoan) return "business_loan";
  if (state.isHomeLoan) return "home_loan";
  return "personal_loan";
}

function appendFiles(form: FormData, field: string, files: File[]) {
  for (const file of files) {
    if (file instanceof File && file.size > 0) form.append(field, file, file.name);
  }
}

/** Build multipart body for POST /api/admin/leads/apply */
export function buildPanelApplyFormData(state: ApplySubmitState): FormData {
  const form = new FormData();
  const category = categoryFromState(state);
  form.set("category", category);
  form.set("fullName", state.fullName.trim());
  form.set("mobileNumber", state.phone.trim());
  form.set("email", state.email.trim());
  form.set("pincode", (state.pincode.trim() || state.btPropertyPincode.trim()));
  if (state.pan.trim()) form.set("pan", state.pan.trim().toUpperCase());

  const needsAmount =
    category !== "credit_card" && category !== "insurance" && category !== "balance_transfer_topup";
  if (needsAmount && state.loanAmount.trim()) form.set("requiredAmount", state.loanAmount.trim());

  if (state.isInsurance && state.insuranceType) form.set("insType", state.insuranceType);

  if (state.isCreditCard) {
    form.set("creditCardKind", state.creditCardKind);
    if (state.creditCardKind === "fd" && state.fdAmount.trim()) form.set("fdAmount", state.fdAmount.trim());
    if (state.creditCardKind === "normal" && state.cibilBand) form.set("cibilBand", state.cibilBand);
    if (state.netSalary.trim()) form.set("netMonthlyIncome", state.netSalary.trim());
    if (state.transferMode) form.set("transfer_mode", state.transferMode);
    if (state.dob) form.set("dob", state.dob);
  } else if (state.isBusinessLoan) {
    form.set("employmentType", "self_employed");
    form.set("yearly_turnover", state.yearlyTurnover);
    form.set("business_registration", state.businessRegistration);
    form.set("business_vintage", state.businessVintage);
    form.set("netMonthlyIncome", "50000");
    if (state.cibilBand) form.set("cibilBand", state.cibilBand);
    form.set("hasExistingEmi", state.existingLoan === "yes" ? "true" : "false");
    form.set("totalMonthlyEmi", state.existingLoan === "yes" ? state.monthlyLoan.trim() || "0" : "0");
  } else if (state.isBalanceTransfer) {
    form.set("loanType", state.btLoanType);
    form.set(
      "bank",
      state.btBank === "Other Bank / NBFC" ? state.btOtherBank.trim() : state.btBank,
    );
    form.set("other_bank", state.btOtherBank);
    form.set("balance", state.btBalance);
    form.set("rate", state.btRate);
    form.set("topup", state.btTopup);
    form.set("emiDuration", state.btEmiDuration);
    form.set("emiTrack", state.btEmiTrack);
    form.set("employment", state.btEmployment);
    form.set("income", state.btIncome);
    form.set("property_pincode", state.btPropertyPincode);
    form.set("hasExistingEmi", state.existingLoan === "yes" ? "true" : "false");
    form.set("totalMonthlyEmi", state.existingLoan === "yes" ? state.monthlyLoan.trim() || "0" : "0");
  } else if (!state.isInsurance) {
    if (state.employmentType) {
      form.set(
        "employmentType",
        state.employmentType === "self_employed" ? "self_employed" : "salaried",
      );
    }
    if (state.cibilBand) form.set("cibilBand", state.cibilBand);
    if (state.netSalary.trim()) form.set("netMonthlyIncome", state.netSalary.trim());
    if (state.transferMode) form.set("transfer_mode", state.transferMode);
    if (!(state.isVehicleLoan && !state.isLoanAgainstCar)) {
      form.set("hasExistingEmi", state.existingLoan === "yes" ? "true" : "false");
      form.set("totalMonthlyEmi", state.existingLoan === "yes" ? state.monthlyLoan.trim() || "0" : "0");
    }
  }

  if (state.isVehicleLoan && !state.isLoanAgainstCar && state.vehicleType) {
    form.set("vehicleCategory", state.vehicleType);
  }
  if (state.isLoanAgainstCar) {
    form.set("car_details", state.carModel.trim());
    form.set("car_ownership", state.carOwnership);
    form.set("car_year", state.carYear);
    form.set("existing_car_loan", state.existingCarLoan === "yes" ? "true" : "false");
    if (state.existingCarLoan === "yes") form.set("pending_car_loan", state.pendingCarLoan.trim());
    const rc = state.vehicleRcNumber.trim();
    if (rc) form.set("vehicle_rc", rc);
  }
  if (state.isHomeLoan && state.loanPurpose) form.set("loan_purpose", state.loanPurpose);

  if (state.dob) form.set("dob", state.dob);
  if (state.homeAddress.trim()) form.set("home_address", state.homeAddress.trim());
  if (state.city.trim()) form.set("city", state.city.trim());
  if (state.state) form.set("state", state.state);
  if (state.houseType) form.set("house_type", state.houseType);
  if (state.companyName.trim()) form.set("company_name", state.companyName.trim());
  if (state.companyAddress.trim()) form.set("company_address", state.companyAddress.trim());
  if (state.workCity.trim()) form.set("work_city", state.workCity.trim());
  if (state.workPincode.trim()) form.set("work_pincode", state.workPincode.trim());
  if (state.workState) form.set("work_state", state.workState);
  if (state.businessType) form.set("business_type", state.businessType);
  if (state.businessPlace) form.set("business_place", state.businessPlace);

  appendFiles(form, "panDoc", state.panDoc);
  appendFiles(form, "aadhaarDoc", state.aadhaarDoc);
  appendFiles(form, "photoDoc", state.photoDoc);
  appendFiles(form, "salarySlips", state.salarySlips);
  appendFiles(form, "itrs", state.itrs);
  appendFiles(form, "gstCert", state.gstCert);
  appendFiles(form, "propertyPaper", state.propertyPaper);
  appendFiles(form, "vehicleRc", state.vehicleRc);
  appendFiles(form, "bankStatement", state.bankStatement);
  appendFiles(form, "otherDoc", state.otherDoc);
  appendFiles(form, "previousInsurance", state.previousInsurance);

  if (state.aadhaarPass.trim()) form.set("aadhaarDocPassword", state.aadhaarPass.trim());
  if (state.salaryPass.trim()) form.set("salarySlipsPassword", state.salaryPass.trim());
  if (state.itrPass.trim()) form.set("itrsPassword", state.itrPass.trim());
  if (state.gstPass.trim()) form.set("gstCertPassword", state.gstPass.trim());
  appendDocumentFilePasswords(form, state);

  return form;
}

export function documentFileKey(file: File): string {
  return `${file.name}-${file.size}-${file.lastModified}`;
}

export function appendDocumentFilePasswords(form: FormData, state: ApplySubmitState) {
  const passwords = state.documentPasswords ?? {};
  const list = state.otherDoc
    .filter((file) => file instanceof File && file.size > 0)
    .map((file) => String(passwords[documentFileKey(file)] ?? "").trim().slice(0, 120));
  if (list.some(Boolean)) {
    form.set("otherDocFilePasswords", JSON.stringify(list));
    form.set("combinedDocuments", "1");
  } else if (state.otherDoc.length) {
    form.set("combinedDocuments", "1");
  }
}
