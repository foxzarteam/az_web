import { MSG_NET_INCOME_MIN } from "@/app/lib/leads/leadForm";
import { APPLY_DOC_MAX_BYTES, isAllowedApplyFile } from "./DocUploadCard";

const STEPS = ["Loan and salary", "Customer", "Home", "Work", "Documents", "Review"] as const;

export type TransferMode = "cash" | "cheque" | "account" | "";
export type HouseType = "owned" | "rented" | "";
export type BusinessRegistration = "gst" | "msme" | "other_licence" | "none" | "";
export type LoanPurpose = "home_purchase" | "land_purchase_construction" | "construction";
export type EmploymentType = "salaried" | "self_employed";
export type BusinessType = "proprietor" | "partnership" | "pvt_ltd" | "llp" | "";
export type BusinessPlace = "owned" | "rented" | "";
export type ApplyProduct = "credit-card" | "insurance" | "loan-against-car" | "vehicle" | "home" | "business" | "personal";

export const LOAN_PURPOSES: { value: LoanPurpose; label: string }[] = [
  { value: "home_purchase", label: "Home purchase" },
  { value: "land_purchase_construction", label: "Land purchase + construction" },
  { value: "construction", label: "Construction" },
];

export const EMPLOYMENT_TYPES: { value: EmploymentType; label: string }[] = [
  { value: "salaried", label: "Salaried (Job)" },
  { value: "self_employed", label: "Self-employed (Business)" },
];

export const BUSINESS_REGISTRATION: { value: Exclude<BusinessRegistration, "">; label: string }[] = [
  { value: "gst", label: "GST" },
  { value: "msme", label: "MSME" },
  { value: "other_licence", label: "Any Other Licence" },
  { value: "none", label: "No Registration" },
];

export const YEARLY_TURNOVER = [
  "Below 20 lakh",
  "20-30 lakh",
  "30-50 lakh",
  "50 lakh se 1 crore",
  "1 crore+",
] as const;

export const BUSINESS_VINTAGE = ["Less than 1 year", "1 year+", "2 year+", "3 year+"] as const;

export const BUSINESS_TYPES: { value: Exclude<BusinessType, "">; label: string }[] = [
  { value: "proprietor", label: "Proprietor" },
  { value: "partnership", label: "Partnership" },
  { value: "pvt_ltd", label: "Pvt Ltd" },
  { value: "llp", label: "LLP" },
];

export const TRANSFER_OPTIONS: { value: Exclude<TransferMode, "">; label: string }[] = [
  { value: "cash", label: "Cash" },
  { value: "cheque", label: "Cheque" },
  { value: "account", label: "Account Transfer" },
];

export const TRANSFER_LABEL: Record<Exclude<TransferMode, "">, string> = {
  cash: "Cash",
  cheque: "Cheque",
  account: "Account Transfer",
};

export const CAR_OWNERSHIP_OPTIONS = [
  { value: "self", label: "Self" },
  { value: "family", label: "Family" },
  { value: "company", label: "Company" },
  { value: "other", label: "Other" },
] as const;

export const INSURANCE_APPLY_TYPES = [
  { value: "health", label: "Health" },
  { value: "bike", label: "Bike" },
  { value: "car", label: "Car" },
  { value: "commercial_vehicle", label: "Commercial Vehicle" },
] as const;

export type InsuranceApplyType = (typeof INSURANCE_APPLY_TYPES)[number]["value"] | "";

export const CAR_YEAR_START = 1990;
export const CAR_MODEL_MIN_YEAR = 2015;

export const PAN_PATTERN = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const NAME_PATTERN = /^[A-Za-z][A-Za-z .']{1,78}$/;
export const PLACE_PATTERN = /^[A-Za-z][A-Za-z .'-]{1,78}$/;

export type FieldKey =
  | "loanAmount"
  | "netSalary"
  | "transferMode"
  | "existingLoan"
  | "monthlyLoan"
  | "businessRegistration"
  | "yearlyTurnover"
  | "businessVintage"
  | "loanPurpose"
  | "btLoanType"
  | "btBank"
  | "btOtherBank"
  | "btBalance"
  | "btRate"
  | "btTopup"
  | "btEmiDuration"
  | "btEmiTrack"
  | "btEmployment"
  | "btIncome"
  | "btPropertyPincode"
  | "employmentType"
  | "vehicleType"
  | "carModel"
  | "carOwnership"
  | "carYear"
  | "existingCarLoan"
  | "pendingCarLoan"
  | "vehicleRcNumber"
  | "insuranceType"
  | "previousInsurance"
  | "creditCardKind"
  | "fdAmount"
  | "cibilBand"
  | "fullName"
  | "dob"
  | "phone"
  | "email"
  | "pan"
  | "homeAddress"
  | "city"
  | "pincode"
  | "state"
  | "houseType"
  | "companyName"
  | "businessType"
  | "companyAddress"
  | "businessPlace"
  | "workCity"
  | "workPincode"
  | "workState"
  | "panDoc"
  | "aadhaarDoc"
  | "photoDoc"
  | "salarySlips"
  | "itrs"
  | "gstCert"
  | "propertyPaper"
  | "vehicleRc"
  | "bankStatement"
  | "otherDoc";

export function applyProduct(rawSlug: string): ApplyProduct {
  const slug = rawSlug.trim().toLowerCase().replace(/_/g, "-");
  if (slug === "credit-card" || slug.endsWith("-credit-card")) return "credit-card";
  if (slug === "insurance" || slug.endsWith("-insurance")) return "insurance";
  if (slug === "loan-against-car" || slug.includes("against-car")) return "loan-against-car";
  if (slug === "vehicle-loan" || slug === "car-loan" || slug.includes("vehicle")) return "vehicle";
  if (slug.includes("balance-transfer")) return "home";
  if (slug === "home-loan" || slug.includes("home-loan")) return "home";
  if (slug === "business-loan" || slug.includes("business")) return "business";
  return "personal";
}

export function applyProductSlug(product: ApplyProduct): string {
  if (product === "personal") return "personal-loan";
  if (product === "home") return "home-loan";
  if (product === "business") return "business-loan";
  if (product === "loan-against-car") return "loan-against-car";
  if (product === "vehicle") return "vehicle-loan";
  return "";
}

/** Display title for apply pages (catalog title wins; slug fallback). */
export function applyProductTitle(
  pageSlug: string,
  catalogTitle?: string | null,
): string {
  const fromCatalog = String(catalogTitle ?? "").trim();
  if (fromCatalog) return fromCatalog;
  const slug = pageSlug.trim().toLowerCase().replace(/_/g, "-");
  if (slug.includes("balance-transfer")) return "Balance Transfer & Top-Up";
  if (!slug) return "Application";
  return slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function applySteps(product: ApplyProduct, useBusinessDetails: boolean, vehicleStepTitle: string): readonly string[] {
  if (product === "credit-card") return ["Card", "Basic detail"];
  if (product === "insurance") return ["Insurance", "Documents", "Review"];
  const loan = useBusinessDetails ? "Loan and business" : "Loan and salary";
  const work = useBusinessDetails ? "Business" : "Work";
  if (product === "vehicle" || product === "loan-against-car") {
    return [vehicleStepTitle, loan, "Customer", "Home", work, "Documents", "Review"];
  }
  if (product === "home") return ["Start", loan, "Customer", "Home", work, "Documents", "Review"];
  if (product === "business") return ["Loan and business", "Customer", "Home", "Business", "Documents", "Review"];
  return STEPS;
}

export function rupeeAmount(raw: string): number | null {
  if (!raw.trim()) return null;
  if (!/^\d+$/.test(raw)) return null;
  const n = Number(raw);
  if (!Number.isInteger(n)) return null;
  return n;
}

export function isoShiftYears(years: number): string {
  const today = new Date();
  const date = new Date(today.getFullYear() + years, today.getMonth(), today.getDate());
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function ageYears(iso: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const born = new Date(year, month - 1, day);
  if (born.getFullYear() !== year || born.getMonth() !== month - 1 || born.getDate() !== day) return null;
  const today = new Date();
  let age = today.getFullYear() - year;
  if (today.getMonth() + 1 < month || (today.getMonth() + 1 === month && today.getDate() < day)) age -= 1;
  return age;
}

export function dobError(value: string): string | undefined {
  if (!value) return "Select date of birth.";
  const age = ageYears(value);
  if (age == null) return "Enter a valid date of birth.";
  if (age < 18) return "Customer must be at least 18 years old.";
  if (age > 80) return "Customer must be 80 years or younger.";
  return undefined;
}

export function salaryError(raw: string, min: number, kind: "salary" | "income"): string | undefined {
  const noun = kind === "income" ? "income" : "salary";
  if (!/^\d+$/.test(raw.trim())) return `Enter net monthly ${noun} in whole rupees.`;
  const amount = Number(raw);
  if (amount < min) return MSG_NET_INCOME_MIN;
  if (amount > 1_00_00_000) return `Enter a realistic net monthly ${noun}.`;
  return undefined;
}

export function fileIssue(
  files: File[],
  opts: { min: number; max: number; imagesOnly?: boolean; label: string },
): string | undefined {
  if (files.length < opts.min) {
    return opts.min === 1 ? `Upload ${opts.label}.` : `Upload at least ${opts.min} ${opts.label}.`;
  }
  if (files.length > opts.max) return `You can upload up to ${opts.max} files.`;
  if (files.some((file) => !isAllowedApplyFile(file, opts.imagesOnly))) {
    return opts.imagesOnly ? "Use JPG or PNG only." : "Use PDF, JPG or PNG only.";
  }
  if (files.some((file) => file.size > APPLY_DOC_MAX_BYTES)) return "Each file must be 10 MB or smaller.";
  return undefined;
}
