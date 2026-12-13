"use client";

import { useEffect, useState } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import { ADMIN_BTN_PRIMARY, ADMIN_BTN_SECONDARY, ADMIN_CARD, ADMIN_LABEL } from "@/app/components/shared/crm/ui";
import { sanitizeMobileInput, validateMobileNumber } from "@/app/lib/validation";
import {
  CREDIT_CARD_KIND_OPTIONS,
  MIN_NET_MONTHLY_INCOME,
  MIN_VEHICLE_NET_MONTHLY_INCOME,
  MSG_NET_INCOME_MIN,
  MSG_SALARY_CASH,
  MSG_VEHICLE_NET_INCOME_MIN,
  validateLeadPincode,
} from "@/app/lib/leads/leadForm";
import { loanNotEligibleMessage } from "@/app/lib/leads/loan-rules";
import { effectiveLoanAmountBounds } from "@/app/lib/leads/loanAmountLimits";
import { INDIA_STATES } from "@/app/lib/india/states";
import { usePincodeLookup } from "@/app/lib/india/usePincodeLookup";
import DocUploadCard, {
  APPLY_DOC_ACCEPT,
  APPLY_DOC_MAX_BYTES,
  APPLY_PHOTO_ACCEPT,
  isAllowedApplyFile,
} from "./DocUploadCard";
import VehicleCategorySelect from "@/app/components/leads/VehicleCategorySelect";
import { useVehicleCategoryOptions } from "@/app/lib/services/useVehicleCategoryOptions";
import { useServiceCards } from "@/app/components/providers/ServiceCardsProvider";
import { productHrefToSlug } from "@/app/lib/services/allowedProducts";
import {
  CibilScoreField,
  DocChip,
  FieldError,
  ReviewBlock,
  SelectField,
  TextField,
  cibilChoices,
  cibilRejectMessage,
  cibilScoreLabel,
  inputClass,
} from "./applyUi";

const STEPS = [
  "Loan and salary",
  "Customer",
  "Home",
  "Work",
  "Documents",
  "Review",
] as const;

type TransferMode = "cash" | "cheque" | "account" | "";
type HouseType = "owned" | "rented" | "";
type BusinessRegistration = "gst" | "msme" | "other_licence" | "none" | "";
type LoanPurpose = "home_purchase" | "land_purchase_construction" | "construction";
type EmploymentType = "salaried" | "self_employed";

const LOAN_PURPOSES: { value: LoanPurpose; label: string }[] = [
  { value: "home_purchase", label: "Home purchase" },
  { value: "land_purchase_construction", label: "Land purchase + construction" },
  { value: "construction", label: "Construction" },
];

const BT_LOAN_TYPES = ["Home Loan", "Loan Against Property (LAP)"] as const;
const BT_OTHER_BANK = "Other Bank / NBFC";
const BT_BANKS = [
  "HDFC Bank",
  "ICICI Bank",
  "SBI",
  "Axis Bank",
  "PNB / PNB Housing",
  "LIC Housing Finance",
  "Bajaj Housing Finance",
  "Tata Capital",
  "Piramal Finance",
  "Aavas Financiers",
  "AU Small Finance Bank",
  "Cholamandalam",
  BT_OTHER_BANK,
] as const;
const BT_BALANCES = [
  "Below ₹15 Lakh",
  "₹15–25 Lakh",
  "₹25–50 Lakh",
  "₹50 Lakh–₹1 Crore",
  "Above ₹1 Crore",
] as const;
const BT_RATES = ["Below 9%", "9–9.75%", "9.75–10.50%", "10.50–12%", "Above 12%", "Not Sure"] as const;
const BT_TOPUPS = ["No, Only Rate Reduction", "Yes, ₹5–10 Lakh", "Yes, ₹10–25 Lakh", "Yes, Above ₹25 Lakh"] as const;
const BT_EMI_DURATIONS = ["Less than 12 Months", "12–24 Months", "2–5 Years", "More than 5 Years"] as const;
const BT_EMI_TRACKS = [
  "All EMIs Paid on Time (0 Bounces)",
  "1 Late Payment / Bounce",
  "2 or More Late Payments / Bounces",
] as const;
const BT_EMPLOYMENT = [
  "Salaried (Bank Account Transfer)",
  "Salaried (Cash / Cheque)",
  "Self-Employed / Business",
] as const;
const BT_INCOMES = ["Below ₹35,000", "₹35,000–₹60,000", "₹60,000–₹1 Lakh", "Above ₹1 Lakh"] as const;

const EMPLOYMENT_TYPES: { value: EmploymentType; label: string }[] = [
  { value: "salaried", label: "Salaried (Job)" },
  { value: "self_employed", label: "Self-employed (Business)" },
];

const BUSINESS_REGISTRATION: { value: Exclude<BusinessRegistration, "">; label: string }[] = [
  { value: "gst", label: "GST" },
  { value: "msme", label: "MSME" },
  { value: "other_licence", label: "Any Other Licence" },
  { value: "none", label: "No Registration" },
];

const YEARLY_TURNOVER = [
  "Below 20 lakh",
  "20-30 lakh",
  "30-50 lakh",
  "50 lakh se 1 crore",
  "1 crore+",
] as const;

const BUSINESS_VINTAGE = [
  "Less than 1 year",
  "1 year+",
  "2 year+",
  "3 year+",
] as const;

type BusinessType = "proprietor" | "partnership" | "pvt_ltd" | "llp" | "";
type BusinessPlace = "owned" | "rented" | "";

const BUSINESS_TYPES: { value: Exclude<BusinessType, "">; label: string }[] = [
  { value: "proprietor", label: "Proprietor" },
  { value: "partnership", label: "Partnership" },
  { value: "pvt_ltd", label: "Pvt Ltd" },
  { value: "llp", label: "LLP" },
];

const TRANSFER_OPTIONS: { value: Exclude<TransferMode, "">; label: string }[] = [
  { value: "cash", label: "Cash" },
  { value: "cheque", label: "Cheque" },
  { value: "account", label: "Account Transfer" },
];

const TRANSFER_LABEL: Record<Exclude<TransferMode, "">, string> = {
  cash: "Cash",
  cheque: "Cheque",
  account: "Account Transfer",
};

const CAR_OWNERSHIP_OPTIONS = [
  { value: "self", label: "Self" },
  { value: "family", label: "Family" },
  { value: "company", label: "Company" },
  { value: "other", label: "Other" },
] as const;

const INSURANCE_APPLY_TYPES = [
  { value: "health", label: "Health" },
  { value: "bike", label: "Bike" },
  { value: "car", label: "Car" },
  { value: "commercial_vehicle", label: "Commercial Vehicle" },
] as const;

type InsuranceApplyType = (typeof INSURANCE_APPLY_TYPES)[number]["value"] | "";

const CAR_YEAR_START = 1990;
const CAR_MODEL_MIN_YEAR = 2015;

type ApplyProduct = "credit-card" | "insurance" | "loan-against-car" | "vehicle" | "home" | "business" | "personal";

function applyProduct(rawSlug: string): ApplyProduct {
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

function applyProductSlug(product: ApplyProduct): string {
  if (product === "personal") return "personal-loan";
  if (product === "home") return "home-loan";
  if (product === "business") return "business-loan";
  if (product === "loan-against-car") return "loan-against-car";
  if (product === "vehicle") return "vehicle-loan";
  return "";
}

function applySteps(product: ApplyProduct, useBusinessDetails: boolean, vehicleStepTitle: string): readonly string[] {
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

const PAN_PATTERN = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NAME_PATTERN = /^[A-Za-z][A-Za-z .']{1,78}$/;
const PLACE_PATTERN = /^[A-Za-z][A-Za-z .'-]{1,78}$/;

type FieldKey =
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

function rupeeAmount(raw: string): number | null {
  if (!raw.trim()) return null;
  if (!/^\d+$/.test(raw)) return null;
  const n = Number(raw);
  if (!Number.isInteger(n)) return null;
  return n;
}

function isoShiftYears(years: number): string {
  const today = new Date();
  const date = new Date(today.getFullYear() + years, today.getMonth(), today.getDate());
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function dobError(value: string): string | undefined {
  if (!value) return "Select date of birth.";
  const age = ageYears(value);
  if (age == null) return "Enter a valid date of birth.";
  if (age < 18) return "Customer must be at least 18 years old.";
  if (age > 80) return "Customer must be 80 years or younger.";
  return undefined;
}

function salaryError(raw: string, min: number, kind: "salary" | "income"): string | undefined {
  const noun = kind === "income" ? "income" : "salary";
  if (!/^\d+$/.test(raw.trim())) return `Enter net monthly ${noun} in whole rupees.`;
  const amount = Number(raw);
  if (amount < min) return min === MIN_VEHICLE_NET_MONTHLY_INCOME ? MSG_VEHICLE_NET_INCOME_MIN : MSG_NET_INCOME_MIN;
  if (amount > 1_00_00_000) return `Enter a realistic net monthly ${noun}.`;
  return undefined;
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

function fileIssue(files: File[], opts: { min: number; max: number; imagesOnly?: boolean; label: string }): string | undefined {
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

export default function PartnerApplyForm() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams<{ slug?: string }>();
  const pageSlug = decodeURIComponent(String(params?.slug ?? "")).trim().toLowerCase().replace(/_/g, "-");
  const product = applyProduct(pageSlug);
  const isCreditCard = product === "credit-card";
  const isInsurance = product === "insurance";
  const isPersonalLoan = product === "personal";
  const isBusinessLoan = product === "business";
  const isHomeLoan = product === "home";
  const isBalanceTransfer = pageSlug.includes("balance-transfer");
  const isLoanAgainstCar = product === "loan-against-car";
  const isVehicleLoan = product === "vehicle" || isLoanAgainstCar;
  const vehicleOptions = useVehicleCategoryOptions();
  const [step, setStep] = useState(0);
  const [maxReached, setMaxReached] = useState(0);
  const [loanAmount, setLoanAmount] = useState("");
  const serviceCards = useServiceCards();
  const catalogCard = serviceCards.find((card) => productHrefToSlug(card.href) === pageSlug)
    ?? serviceCards.find((card) => productHrefToSlug(card.href) === applyProductSlug(product));
  const loanLimits = effectiveLoanAmountBounds(
    pageSlug,
    catalogCard?.limitStart != null && catalogCard.limitEnd != null && catalogCard.limitEnd >= catalogCard.limitStart
      ? { min: catalogCard.limitStart, max: catalogCard.limitEnd }
      : null,
  );
  const loanMin = loanLimits.min;
  const loanAmountPlaceholder = `Minimum ₹${loanMin.toLocaleString("en-IN")} or more`;
  const [netSalary, setNetSalary] = useState("");
  const [transferMode, setTransferMode] = useState<TransferMode>("");
  const [existingLoan, setExistingLoan] = useState<"" | "yes" | "no">("");
  const [monthlyLoan, setMonthlyLoan] = useState("");
  const [businessRegistration, setBusinessRegistration] = useState<BusinessRegistration>("gst");
  const [yearlyTurnover, setYearlyTurnover] = useState("");
  const [businessVintage, setBusinessVintage] = useState("");
  const [loanPurpose, setLoanPurpose] = useState<LoanPurpose>("home_purchase");
  const [btLoanType, setBtLoanType] = useState("");
  const [btBank, setBtBank] = useState("");
  const [btOtherBank, setBtOtherBank] = useState("");
  const [btBalance, setBtBalance] = useState("");
  const [btRate, setBtRate] = useState("");
  const [btTopup, setBtTopup] = useState("");
  const [btEmiDuration, setBtEmiDuration] = useState("");
  const [btEmiTrack, setBtEmiTrack] = useState("");
  const [btEmployment, setBtEmployment] = useState("");
  const [btIncome, setBtIncome] = useState("");
  const [btPropertyPincode, setBtPropertyPincode] = useState("");
  const [employmentType, setEmploymentType] = useState<EmploymentType>("salaried");
  const [vehicleType, setVehicleType] = useState("");
  const [carModel, setCarModel] = useState("");
  const [carOwnership, setCarOwnership] = useState("");
  const [carYear, setCarYear] = useState("");
  const [existingCarLoan, setExistingCarLoan] = useState<"" | "yes" | "no">("");
  const [pendingCarLoan, setPendingCarLoan] = useState("");
  const [insuranceType, setInsuranceType] = useState<InsuranceApplyType>("");
  const [previousInsurance, setPreviousInsurance] = useState<File[]>([]);
  const [creditCardKind, setCreditCardKind] = useState<"" | "fd" | "normal">("");
  const [fdAmount, setFdAmount] = useState("");
  const [cibilBand, setCibilBand] = useState("");
  const [businessType, setBusinessType] = useState<BusinessType>("");
  const [businessPlace, setBusinessPlace] = useState<BusinessPlace>("");
  const [fullName, setFullName] = useState("");
  const [dob, setDob] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [pan, setPan] = useState("");
  const [homeAddress, setHomeAddress] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  const [state, setState] = useState("");
  const [houseType, setHouseType] = useState<HouseType>("");
  const [companyName, setCompanyName] = useState("");
  const [companyAddress, setCompanyAddress] = useState("");
  const [workCity, setWorkCity] = useState("");
  const [workPincode, setWorkPincode] = useState("");
  const [workState, setWorkState] = useState("");
  const [panDoc, setPanDoc] = useState<File[]>([]);
  const [aadhaarDoc, setAadhaarDoc] = useState<File[]>([]);
  const [aadhaarPass, setAadhaarPass] = useState("");
  const [photoDoc, setPhotoDoc] = useState<File[]>([]);
  const [salarySlips, setSalarySlips] = useState<File[]>([]);
  const [salaryPass, setSalaryPass] = useState("");
  const [itrs, setItrs] = useState<File[]>([]);
  const [itrPass, setItrPass] = useState("");
  const [gstCert, setGstCert] = useState<File[]>([]);
  const [gstPass, setGstPass] = useState("");
  const [propertyPaper, setPropertyPaper] = useState<File[]>([]);
  const [vehicleRc, setVehicleRc] = useState<File[]>([]);
  const [bankStatement, setBankStatement] = useState<File[]>([]);
  const [otherDoc, setOtherDoc] = useState<File[]>([]);
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const homePin = usePincodeLookup(pincode);
  const workPin = usePincodeLookup(workPincode);
  const hasIntro = isHomeLoan || isVehicleLoan;
  const useBusinessDetails = isBusinessLoan || (hasIntro && employmentType === "self_employed");
  const vehicleStepTitle = isLoanAgainstCar ? "Loan Against Car" : "New Vehicle Loan";
  const carYears = Array.from({ length: new Date().getFullYear() - CAR_YEAR_START + 1 }, (_, index) =>
    String(new Date().getFullYear() - index),
  );
  const insuranceNeedsRc = isInsurance && insuranceType !== "" && insuranceType !== "health";
  const steps = applySteps(product, useBusinessDetails, vehicleStepTitle);
  const loanStep = hasIntro ? 1 : 0;
  const customerStep = loanStep + 1;
  const addressStep = loanStep + 2;
  const workStep = loanStep + 3;
  const docsStep = loanStep + 4;
  const current = steps[step] ?? steps[0];
  const isLast = step === steps.length - 1;

  useEffect(() => {
    if (!homePin.fill) return;
    if (homePin.fill.city) setCity(homePin.fill.city);
    if (homePin.fill.state) setState(homePin.fill.state);
    setErrors((prev) => {
      if (!prev.city && !prev.state && !prev.pincode) return prev;
      const next = { ...prev };
      delete next.city;
      delete next.state;
      delete next.pincode;
      return next;
    });
  }, [homePin.fill]);

  useEffect(() => {
    if (!workPin.fill) return;
    if (workPin.fill.city) setWorkCity(workPin.fill.city);
    if (workPin.fill.state) setWorkState(workPin.fill.state);
    setErrors((prev) => {
      if (!prev.workCity && !prev.workState && !prev.workPincode) return prev;
      const next = { ...prev };
      delete next.workCity;
      delete next.workState;
      delete next.workPincode;
      return next;
    });
  }, [workPin.fill]);

  function clearError(key: FieldKey) {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function validateStep(index: number): boolean {
    const next: Partial<Record<FieldKey, string>> = {};
    if (isInsurance) {
    if (index === 0) {
        if (!INSURANCE_APPLY_TYPES.some((option) => option.value === insuranceType)) {
          next.insuranceType = "Select insurance type.";
        }
        const name = fullName.trim();
        if (!name) next.fullName = "Enter the customer's full name.";
        else if (!NAME_PATTERN.test(name)) next.fullName = "Use letters only (spaces and . ' allowed).";
        const mobile = validateMobileNumber(phone);
        if (!mobile.isValid) next.phone = mobile.error ?? "Enter a valid 10-digit mobile number.";
        if (!email.trim()) next.email = "Enter an email address.";
        else if (!EMAIL_PATTERN.test(email.trim().toLowerCase())) next.email = "Enter a valid email address.";
        const pinErr = validateLeadPincode(pincode);
        if (!pincode.trim()) next.pincode = "Enter pincode.";
        else if (pinErr) next.pincode = pinErr;
      }
      if (index === 1) {
        const panErr = fileIssue(panDoc, { min: 1, max: 1, label: "PAN card" });
        if (panErr) next.panDoc = panErr;
        const aadhaarErr = fileIssue(aadhaarDoc, { min: 1, max: 2, label: "Aadhaar images (front and back)" });
        if (aadhaarErr) next.aadhaarDoc = aadhaarErr;
        if (insuranceType !== "health") {
          const rcErr = fileIssue(vehicleRc, { min: 1, max: 1, label: "vehicle RC" });
          if (rcErr) next.vehicleRc = rcErr;
        }
        if (previousInsurance.length) {
          const prevErr = fileIssue(previousInsurance, { min: 0, max: 1, label: "previous insurance copy" });
          if (prevErr) next.previousInsurance = prevErr;
        }
        if (otherDoc.length) {
          const otherErr = fileIssue(otherDoc, { min: 0, max: 5, label: "other document" });
          if (otherErr) next.otherDoc = otherErr;
        }
      }
      setErrors(next);
      return Object.keys(next).length === 0;
    }
    if (isCreditCard) {
      if (index === 0) {
        const name = fullName.trim();
        if (!name) next.fullName = "Enter the customer's full name.";
        else if (!NAME_PATTERN.test(name)) next.fullName = "Use letters only (spaces and . ' allowed).";
        const mobile = validateMobileNumber(phone);
        if (!mobile.isValid) next.phone = mobile.error ?? "Enter a valid 10-digit mobile number.";
        if (creditCardKind !== "fd" && creditCardKind !== "normal") {
          next.creditCardKind = "Select card type.";
        } else if (creditCardKind === "fd") {
          const amount = rupeeAmount(fdAmount);
          if (amount == null) next.fdAmount = "Enter FD amount.";
          else if (amount < 5_000) next.fdAmount = "FD amount must be at least ₹5,000.";
        } else if (cibilBand) {
          const blocked = cibilRejectMessage(cibilBand, false);
          if (blocked) next.cibilBand = blocked;
        }
      }
      if (index === 1) {
        if (!email.trim()) next.email = "Enter an email address.";
        else if (!EMAIL_PATTERN.test(email.trim().toLowerCase())) next.email = "Enter a valid email address.";
        const pinErr = validateLeadPincode(pincode);
        if (!pincode.trim()) next.pincode = "Enter pincode.";
        else if (pinErr) next.pincode = pinErr;
        const birth = dobError(dob);
        if (birth) next.dob = birth;
        const income = salaryError(netSalary, MIN_VEHICLE_NET_MONTHLY_INCOME, "income");
        if (income) next.netSalary = income;
        if (!transferMode) next.transferMode = "Select how salary is paid.";
      }
      setErrors(next);
      return Object.keys(next).length === 0;
    }
    if (hasIntro && index === 0 && isBalanceTransfer) {
      if (!BT_LOAN_TYPES.some((option) => option === btLoanType)) next.btLoanType = "Select your existing loan type.";
      if (!BT_BANKS.some((option) => option === btBank)) next.btBank = "Select your current bank or NBFC.";
      if (btBank === BT_OTHER_BANK && btOtherBank.trim().length < 2) next.btOtherBank = "Enter the bank or NBFC name.";
      if (!BT_BALANCES.some((option) => option === btBalance)) next.btBalance = "Select the outstanding loan amount.";
      else if (btBalance === "Below ₹15 Lakh") next.btBalance = "Minimum remaining loan balance is ₹15 lakh.";
      if (!BT_RATES.some((option) => option === btRate)) next.btRate = "Select the current interest rate.";
      if (!BT_TOPUPS.some((option) => option === btTopup)) next.btTopup = "Select your top-up requirement.";
    } else if (hasIntro && index === 0) {
      if (isHomeLoan && !loanPurpose) next.loanPurpose = "Select the purpose of the loan.";
      if (isVehicleLoan && !isLoanAgainstCar && !vehicleType) next.vehicleType = "Select vehicle type.";
      if (isLoanAgainstCar) {
        const model = carModel.trim();
        if (model.length < 2) next.carModel = "Enter car detail / model.";
        if (!CAR_OWNERSHIP_OPTIONS.some((option) => option.value === carOwnership)) {
          next.carOwnership = "Select car ownership.";
        }
        const year = Number(carYear);
        const thisYear = new Date().getFullYear();
        if (!Number.isInteger(year) || year < CAR_YEAR_START || year > thisYear) {
          next.carYear = "Select car manufacturing year.";
        } else if (year < CAR_MODEL_MIN_YEAR) {
          next.carYear = "We can't process this loan if the car model is older than 2015.";
        }
        if (existingCarLoan !== "yes" && existingCarLoan !== "no") {
          next.existingCarLoan = "Select yes or no.";
        } else if (existingCarLoan === "yes") {
          const pending = rupeeAmount(pendingCarLoan);
          if (pending == null || pending < 1) next.pendingCarLoan = "Enter how much loan is pending.";
        }
      }
      if (!employmentType) next.employmentType = "Select employment type.";
      if (!cibilChoices(isVehicleLoan).some((option) => option.value === cibilBand)) {
        next.cibilBand = "Select CIBIL score.";
      } else {
        const blocked = cibilRejectMessage(cibilBand, isVehicleLoan);
        if (blocked) next.cibilBand = blocked;
      }
    }
    if (index === loanStep && isBalanceTransfer) {
      if (!BT_EMI_DURATIONS.some((option) => option === btEmiDuration)) next.btEmiDuration = "Select how long you have been paying the EMI.";
      else if (btEmiDuration === "Less than 12 Months") next.btEmiDuration = "At least 12 months of EMIs must already be paid.";
      if (!BT_EMI_TRACKS.some((option) => option === btEmiTrack)) next.btEmiTrack = "Select your EMI payment track.";
      else if (btEmiTrack === "2 or More Late Payments / Bounces") {
        next.btEmiTrack = "2 or more late payments or bounces do not meet the minimum eligibility.";
      }
      if (!BT_EMPLOYMENT.some((option) => option === btEmployment)) next.btEmployment = "Select your employment type.";
      if (!BT_INCOMES.some((option) => option === btIncome)) next.btIncome = "Select your monthly income.";
      else if (btIncome === "Below ₹35,000") next.btIncome = "Minimum monthly income is ₹35,000.";
      const pinErr = validateLeadPincode(btPropertyPincode);
      if (!btPropertyPincode.trim()) next.btPropertyPincode = "Enter the 6-digit property pincode.";
      else if (pinErr) next.btPropertyPincode = pinErr;
      if (existingLoan !== "yes" && existingLoan !== "no") {
        next.existingLoan = "Select yes or no.";
      } else if (existingLoan === "yes") {
        const monthly = rupeeAmount(monthlyLoan);
        if (monthly == null || monthly < 1) next.monthlyLoan = "Enter how much loan goes every month.";
      }
    } else if (index === loanStep) {
      if (!hasIntro && !cibilChoices(false).some((option) => option.value === cibilBand)) {
        next.cibilBand = "Select CIBIL score.";
      } else if (!hasIntro) {
        const blocked = cibilRejectMessage(cibilBand, false);
        if (blocked) next.cibilBand = blocked;
      }
      const amount = rupeeAmount(loanAmount);
      const minAmount = loanMin;
      const maxAmount = loanLimits.max;
      if (amount == null) next.loanAmount = "Enter the required loan amount.";
      else if (amount < minAmount) next.loanAmount = `Loan amount must be at least ₹${minAmount.toLocaleString("en-IN")}.`;
      else if (amount > maxAmount) {
        next.loanAmount = `Loan amount cannot be more than ₹${maxAmount.toLocaleString("en-IN")}.`;
      }
      if (useBusinessDetails) {
        if (!businessRegistration) next.businessRegistration = "Select business registration.";
        else if (businessRegistration === "none") {
          next.businessRegistration = "We can't process this loan without a business registration";
        }
        if (!yearlyTurnover) next.yearlyTurnover = "Select yearly turnover.";
        if (!businessVintage) next.businessVintage = "Select business vintage.";
        else if (businessVintage === "Less than 1 year") {
          next.businessVintage = "We can't process this loan if the business is less than 1 year old";
        }
      } else {
        const salary = salaryError(
          netSalary,
          isVehicleLoan ? MIN_VEHICLE_NET_MONTHLY_INCOME : MIN_NET_MONTHLY_INCOME,
          "salary",
        );
        if (salary) next.netSalary = salary;
      if (!transferMode) next.transferMode = "Select salary transfer mode.";
        else if (transferMode === "cash" || transferMode === "cheque") next.transferMode = MSG_SALARY_CASH;
      }
      if (existingLoan !== "yes" && existingLoan !== "no") {
        next.existingLoan = "Select yes or no.";
      } else if (existingLoan === "yes") {
        const monthly = rupeeAmount(monthlyLoan);
        if (monthly == null || monthly < 1) next.monthlyLoan = "Enter how much loan goes every month.";
      }
      if (!useBusinessDetails && !isVehicleLoan && !next.loanAmount && !next.netSalary && !next.existingLoan && !next.monthlyLoan) {
        const blocked = loanNotEligibleMessage({
          category: "personal_loan",
          netMonthlyIncome: Number(netSalary),
          employmentType: "salaried",
          cibilBand: "above_700",
          hasExistingEmi: existingLoan === "yes",
          totalMonthlyEmi: existingLoan === "yes" ? Number(monthlyLoan) : 0,
          requiredAmount: Number(loanAmount),
        });
        if (blocked) next.loanAmount = blocked;
      }
    }
    if (index === customerStep) {
      const name = fullName.trim();
      if (!name) next.fullName = "Enter the customer's full name.";
      else if (!NAME_PATTERN.test(name)) next.fullName = "Use letters only (spaces and . ' allowed).";
      const birth = dobError(dob);
      if (birth) next.dob = birth;
      const mobile = validateMobileNumber(phone);
      if (!mobile.isValid) next.phone = mobile.error ?? "Enter a valid 10-digit mobile number.";
      if (!email.trim()) next.email = "Enter an email address.";
      else if (!EMAIL_PATTERN.test(email.trim().toLowerCase())) next.email = "Enter a valid email address.";
      if (!pan) next.pan = "Enter PAN card number.";
      else if (!PAN_PATTERN.test(pan)) next.pan = "Enter a valid PAN (e.g. ABCDE1234F).";
    }
    if (index === addressStep) {
      const address = homeAddress.trim();
      if (!address) next.homeAddress = "Enter current home address.";
      else if (address.length < 8) next.homeAddress = "Enter a complete home address.";
      const cityName = city.trim();
      if (!cityName) next.city = "Enter city.";
      else if (!PLACE_PATTERN.test(cityName)) next.city = "Enter a valid city name.";
      const pinErr = validateLeadPincode(pincode);
      if (!pincode.trim()) next.pincode = "Enter pincode.";
      else if (pinErr) next.pincode = pinErr;
      if (!state) next.state = "Select state.";
      else if (!(INDIA_STATES as readonly string[]).includes(state)) next.state = "Select a valid state.";
      if (!houseType) next.houseType = "Select whether the house is owned or rented.";
    }
    if (index === workStep) {
      const name = companyName.trim();
      if (!name) next.companyName = useBusinessDetails ? "Enter business name." : "Enter company name.";
      else if (name.length < 2) next.companyName = useBusinessDetails ? "Enter a valid business name." : "Enter a valid company name.";
      if (useBusinessDetails && !businessType) next.businessType = "Select business type.";
      const address = companyAddress.trim();
      if (!address) next.companyAddress = useBusinessDetails ? "Enter business address." : "Enter company address.";
      else if (address.length < 8) next.companyAddress = useBusinessDetails ? "Enter a complete business address." : "Enter a complete company address.";
      if (useBusinessDetails && !businessPlace) next.businessPlace = "Select whether the business place is owned or rented.";
      const cityName = workCity.trim();
      if (!cityName) next.workCity = "Enter city.";
      else if (!PLACE_PATTERN.test(cityName)) next.workCity = "Enter a valid city name.";
      const pinErr = validateLeadPincode(workPincode);
      if (!workPincode.trim()) next.workPincode = "Enter pincode.";
      else if (pinErr) next.workPincode = pinErr;
      if (!workState) next.workState = "Select state.";
      else if (!(INDIA_STATES as readonly string[]).includes(workState)) next.workState = "Select a valid state.";
    }
    if (index === docsStep) {
      const panErr = fileIssue(panDoc, { min: 1, max: 1, label: "PAN card" });
      if (panErr) next.panDoc = panErr;
      const aadhaarErr = fileIssue(aadhaarDoc, { min: 1, max: 2, label: "Aadhaar images (front and back)" });
      if (aadhaarErr) next.aadhaarDoc = aadhaarErr;
      const photoErr = fileIssue(photoDoc, { min: 1, max: 1, imagesOnly: true, label: "photo" });
      if (photoErr) next.photoDoc = photoErr;
      if (useBusinessDetails) {
        if (itrs.length !== 3) next.itrs = "Upload all 3 ITR files in this card.";
        else {
          const itrErr = fileIssue(itrs, { min: 3, max: 3, label: "ITR files" });
          if (itrErr) next.itrs = itrErr;
        }
        const gstErr = fileIssue(gstCert, { min: 1, max: 1, label: "GST/MSME certificate" });
        if (gstErr) next.gstCert = gstErr;
      } else {
        if (salarySlips.length !== 3) next.salarySlips = "Upload all 3 salary slips in this card.";
        else {
          const slipErr = fileIssue(salarySlips, { min: 3, max: 3, label: "salary slips" });
          if (slipErr) next.salarySlips = slipErr;
        }
      }
      const bankErr = fileIssue(bankStatement, { min: 1, max: 12, label: "bank statement for 1 year" });
      if (bankErr) next.bankStatement = bankErr;
      if (otherDoc.length) {
        const otherErr = fileIssue(otherDoc, { min: 0, max: 5, label: "other document" });
        if (otherErr) next.otherDoc = otherErr;
      }
      if (isHomeLoan && propertyPaper.length) {
        const paperErr = fileIssue(propertyPaper, { min: 0, max: 1, label: "property paper" });
        if (paperErr) next.propertyPaper = paperErr;
      }
      if (isVehicleLoan) {
        const rcErr = fileIssue(vehicleRc, { min: 1, max: 1, label: "vehicle RC" });
        if (rcErr) next.vehicleRc = rcErr;
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function goTo(index: number) {
    if (index < 0 || index > maxReached) return;
    setErrors({});
    setStep(index);
  }

  function setExistingLoanChoice(value: string) {
    if (value !== "yes" && value !== "no") return;
    setExistingLoan(value);
    setMonthlyLoan(value === "no" ? "0" : monthlyLoan === "0" ? "" : monthlyLoan);
    clearError("existingLoan");
    clearError("monthlyLoan");
  }

  const existingLoanFields = (
    <>
      <SelectField
        id="az-apply-existing-loan"
        label="Existing loan"
        options={[
          { value: "yes", label: "Yes" },
          { value: "no", label: "No" },
        ]}
        value={existingLoan}
        placeholder="Select"
        error={errors.existingLoan}
        onValue={setExistingLoanChoice}
      />
      <TextField
        id="az-apply-monthly-loan"
        label="How much loan goes every month?"
        inputMode="numeric"
        autoComplete="off"
        digits
        disabled={existingLoan !== "yes"}
        value={existingLoan === "no" ? "0" : monthlyLoan}
        placeholder={existingLoan === "yes" ? "e.g. 8000" : "0"}
        error={errors.monthlyLoan}
        onValue={(value) => {
          setMonthlyLoan(value);
          clearError("monthlyLoan");
        }}
      />
    </>
  );

  const existingLoanRows = [
    { label: "Existing loan", value: existingLoan === "yes" ? "Yes" : existingLoan === "no" ? "No" : "—" },
    {
      label: "How much loan goes every month?",
      value:
        existingLoan === "no" ? "₹0" : monthlyLoan ? `₹${Number(monthlyLoan).toLocaleString("en-IN")}` : "—",
    },
  ];

  function goNext() {
    if (!validateStep(step)) return;
    if (isLast) {
      router.push(pathname.startsWith("/admin/") ? "/admin/dashboard/products" : "/partner/dashboard/products");
      return;
    }
    const next = step + 1;
    setStep(next);
    setMaxReached((n) => Math.max(n, next));
  }

  return (
    <div className="px-4 py-5 sm:px-6 lg:px-8">
      <p className="mb-2 text-sm text-slate-500">
        Step {step + 1} of {steps.length}:{" "}
        <span className="font-semibold text-slate-900">{current}</span>
      </p>

      <div className="mb-6 flex gap-2">
        {steps.map((label, index) => {
          const active = index === step;
          const done = index < step;
          const allowed = index <= maxReached;
          return (
            <button
              key={label}
              type="button"
              disabled={!allowed}
              onClick={() => goTo(index)}
              className="min-w-0 flex-1 bg-transparent p-0 text-left disabled:cursor-default"
            >
              <span
                className={`block h-1.5 rounded-full sm:mb-2 ${
                  active || done ? "bg-[#4236FB]" : "bg-slate-200"
                }`}
              />
              <span
                className={`hidden truncate text-[13px] sm:block ${
                  active ? "font-semibold text-slate-900" : "text-slate-400"
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>

      <div className={`${ADMIN_CARD} p-5 sm:p-7`}>
        {isCreditCard && step === 0 ? (
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField
              id="az-cc-full-name"
              label="Full name"
              autoComplete="name"
              value={fullName}
              placeholder="Customer full name"
              error={errors.fullName}
              onValue={(value) => {
                setFullName(value);
                clearError("fullName");
              }}
            />
            <TextField
              id="az-cc-phone"
              label="Mobile number"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              value={phone}
              placeholder="10-digit mobile"
              error={errors.phone}
              sanitize={sanitizeMobileInput}
              onValue={(value) => {
                setPhone(value);
                clearError("phone");
              }}
            />
            <div>
              <label htmlFor="az-cc-kind" className={ADMIN_LABEL}>
                Card type
              </label>
              <VehicleCategorySelect
                id="az-cc-kind"
                value={creditCardKind}
                options={[...CREDIT_CARD_KIND_OPTIONS]}
                placeholder="Select card type"
                requiredMessage="Select card type."
                className={inputClass(Boolean(errors.creditCardKind))}
                onChange={(value) => {
                  const next = value === "fd" || value === "normal" ? value : "";
                  setCreditCardKind(next);
                  clearError("creditCardKind");
                  if (next === "fd") {
                    setCibilBand("");
                    clearError("cibilBand");
                  }
                  if (next === "normal") {
                    setFdAmount("");
                    clearError("fdAmount");
                  }
                }}
              />
              <FieldError message={errors.creditCardKind} />
            </div>
            <div>
              {creditCardKind === "normal" ? (
                <CibilScoreField
                  id="az-cc-cibil"
                  value={cibilBand}
                  error={errors.cibilBand}
                  onChange={(value) => {
                    setCibilBand(value);
                    clearError("cibilBand");
                  }}
                />
              ) : (
                <>
                  <label htmlFor="az-cc-fd-amount" className={ADMIN_LABEL}>
                    {creditCardKind === "fd" ? "FD amount" : "FD amount / CIBIL"}
              </label>
              <input
                    id="az-cc-fd-amount"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                    disabled={!creditCardKind}
                    className={`${inputClass(Boolean(errors.fdAmount))} disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400`}
                    value={fdAmount}
                    placeholder={creditCardKind === "fd" ? "Minimum 5000" : "Select card type first"}
                onChange={(e) => {
                      setFdAmount(e.target.value.replace(/\D/g, "").slice(0, 10));
                      clearError("fdAmount");
                    }}
                  />
                  <FieldError message={errors.fdAmount} />
                </>
              )}
            </div>
          </div>
        ) : isCreditCard && step === 1 ? (
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="az-cc-email" className={ADMIN_LABEL}>
                Email
              </label>
              <input
                id="az-cc-email"
                type="email"
                autoComplete="email"
                className={inputClass(Boolean(errors.email))}
                value={email}
                placeholder="name@email.com"
                onChange={(e) => {
                  setEmail(e.target.value.trim());
                  clearError("email");
                }}
              />
              <FieldError message={errors.email} />
            </div>
            <div>
              <label htmlFor="az-cc-pincode" className={ADMIN_LABEL}>
                Pincode
              </label>
              <input
                id="az-cc-pincode"
                type="text"
                inputMode="numeric"
                autoComplete="postal-code"
                className={inputClass(Boolean(errors.pincode))}
                value={pincode}
                maxLength={6}
                placeholder="6-digit pincode"
                onChange={(e) => {
                  setPincode(e.target.value.replace(/\D/g, "").slice(0, 6));
                  clearError("pincode");
                }}
              />
              <FieldError message={errors.pincode} />
            </div>
            <TextField
              id="az-cc-dob"
              label="Date of birth"
              type="date"
              min={isoShiftYears(-80)}
              max={isoShiftYears(-18)}
              value={dob}
              error={errors.dob || (dob ? dobError(dob) : undefined)}
              onValue={(value) => {
                setDob(value);
                clearError("dob");
              }}
            />
            <TextField
              id="az-cc-income"
              label="Net monthly income"
                inputMode="numeric"
                autoComplete="off"
              digits
                value={netSalary}
                placeholder="e.g. 35000"
              error={errors.netSalary || (netSalary ? salaryError(netSalary, MIN_VEHICLE_NET_MONTHLY_INCOME, "income") : undefined)}
              onValue={(value) => {
                setNetSalary(value);
                  clearError("netSalary");
                }}
              />
            <SelectField
              id="az-cc-salary-paid-by"
              wrapperClassName="sm:col-span-2"
              label="Salary paid by"
              options={TRANSFER_OPTIONS}
              value={transferMode}
              placeholder="Select"
              error={errors.transferMode}
              onValue={(value) => {
                setTransferMode(value as typeof transferMode);
                        clearError("transferMode");
                      }}
            />
              </div>
        ) : isInsurance && step === 0 ? (
          <div className="grid gap-5 sm:grid-cols-2">
            <SelectField
              id="az-ins-type"
              wrapperClassName="sm:col-span-2"
              label="Insurance type"
              options={INSURANCE_APPLY_TYPES}
              value={insuranceType}
              placeholder="Select insurance type"
              error={errors.insuranceType}
              onValue={(value) => {
                const next = INSURANCE_APPLY_TYPES.some((option) => option.value === value) ? value : "";
                setInsuranceType(next as typeof insuranceType);
                clearError("insuranceType");
                if (next === "health") clearError("vehicleRc");
              }}
            />
            <div>
              <label htmlFor="az-ins-full-name" className={ADMIN_LABEL}>
                Full name
              </label>
              <input
                id="az-ins-full-name"
                type="text"
                autoComplete="name"
                className={inputClass(Boolean(errors.fullName))}
                value={fullName}
                placeholder="Customer full name"
                onChange={(e) => {
                  setFullName(e.target.value);
                  clearError("fullName");
                }}
              />
              <FieldError message={errors.fullName} />
            </div>
            <div>
              <label htmlFor="az-ins-phone" className={ADMIN_LABEL}>
                Mobile number
              </label>
              <input
                id="az-ins-phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                className={inputClass(Boolean(errors.phone))}
                value={phone}
                placeholder="10-digit mobile"
                onChange={(e) => {
                  setPhone(sanitizeMobileInput(e.target.value));
                  clearError("phone");
                }}
              />
              <FieldError message={errors.phone} />
            </div>
            <div>
              <label htmlFor="az-ins-email" className={ADMIN_LABEL}>
                Email
              </label>
              <input
                id="az-ins-email"
                type="email"
                autoComplete="email"
                className={inputClass(Boolean(errors.email))}
                value={email}
                placeholder="name@email.com"
                onChange={(e) => {
                  setEmail(e.target.value.trim());
                  clearError("email");
                }}
              />
              <FieldError message={errors.email} />
            </div>
            <div>
              <label htmlFor="az-ins-pincode" className={ADMIN_LABEL}>
                Pincode
              </label>
              <input
                id="az-ins-pincode"
                type="text"
                inputMode="numeric"
                autoComplete="postal-code"
                className={inputClass(Boolean(errors.pincode))}
                value={pincode}
                maxLength={6}
                placeholder="6-digit pincode"
                onChange={(e) => {
                  setPincode(e.target.value.replace(/\D/g, "").slice(0, 6));
                  clearError("pincode");
                }}
              />
              <FieldError message={errors.pincode || (!homePin.looking && !homePin.fill ? homePin.hint : undefined)} />
            </div>
          </div>
        ) : isInsurance && step === 1 ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <DocUploadCard
              title="PAN card"
              hint="PDF, JPEG or PNG, up to 10 MB. One image."
              required
              files={panDoc}
              accept={APPLY_DOC_ACCEPT}
              error={errors.panDoc}
              onChange={(files) => {
                setPanDoc(files.slice(0, 1));
                clearError("panDoc");
              }}
            />
            <DocUploadCard
              title="Aadhaar card (front & back)"
              hint="PDF, JPEG or PNG, up to 10 MB. Front and back (max 2)."
              required
              files={aadhaarDoc}
              multiple
              maxFiles={2}
              accept={APPLY_DOC_ACCEPT}
              error={errors.aadhaarDoc}
              onChange={(files) => {
                setAadhaarDoc(files.slice(0, 2));
                clearError("aadhaarDoc");
              }}
            />
            {insuranceNeedsRc ? (
              <DocUploadCard
                title="Vehicle RC"
                hint="PDF, JPEG or PNG, up to 10 MB."
                required
                files={vehicleRc}
                accept={APPLY_DOC_ACCEPT}
                error={errors.vehicleRc}
                onChange={(files) => {
                  setVehicleRc(files.slice(0, 1));
                  clearError("vehicleRc");
                }}
              />
            ) : null}
            <DocUploadCard
              title="Previous insurance copy"
              hint="PDF, JPEG or PNG, up to 10 MB. Optional."
              optional
              files={previousInsurance}
              accept={APPLY_DOC_ACCEPT}
              error={errors.previousInsurance}
              onChange={(files) => {
                setPreviousInsurance(files.slice(0, 1));
                clearError("previousInsurance");
              }}
            />
            <DocUploadCard
              title="Other document"
              hint="PDF, JPEG or PNG, up to 10 MB. Optional extra document."
              optional
              files={otherDoc}
              multiple
              maxFiles={5}
              accept={APPLY_DOC_ACCEPT}
              error={errors.otherDoc}
              onChange={(files) => {
                setOtherDoc(files.slice(0, 5));
                clearError("otherDoc");
              }}
            />
          </div>
        ) : isInsurance && step === 2 ? (
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="space-y-4">
              <ReviewBlock
                title="Insurance"
                onChange={() => goTo(0)}
                rows={[
                  {
                    label: "Insurance type",
                    value: INSURANCE_APPLY_TYPES.find((option) => option.value === insuranceType)?.label ?? "—",
                  },
                  { label: "Full name", value: fullName.trim() || "—" },
                  { label: "Mobile number", value: phone || "—" },
                  { label: "Email", value: email || "—" },
                  { label: "Pincode", value: pincode || "—" },
                  { label: "City", value: city && state ? `${city}, ${state}` : city || "—" },
                ]}
              />
              <ReviewBlock title="Documents" onChange={() => goTo(1)}>
                <div className="flex flex-wrap gap-2">
                  <DocChip label="PAN card" file={panDoc[0]} />
                  <DocChip label="Aadhaar card" files={aadhaarDoc} />
                  {insuranceNeedsRc ? <DocChip label="Vehicle RC" file={vehicleRc[0]} /> : null}
                  <DocChip label="Previous insurance copy" file={previousInsurance[0]} />
                  <DocChip label="Other document" files={otherDoc} />
                </div>
              </ReviewBlock>
            </div>
            <div className="space-y-4 lg:sticky lg:top-4">
              <div className="rounded-2xl bg-gradient-to-br from-[#4236FB] to-[#6D4CFF] p-6 text-white shadow-lg">
                <p className="text-xl font-bold">Ready to submit</p>
                <p className="mt-2 text-sm leading-6 text-indigo-100">
                  It gets a Lead ID and goes to our team, who choose the insurer. You follow every step in Leads.
                </p>
                <button
                  type="button"
                  onClick={goNext}
                  className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-xl bg-white px-4 text-sm font-semibold text-[#4236FB] shadow-sm transition hover:bg-indigo-50"
                >
                  Submit application
                </button>
              </div>
            </div>
          </div>
        ) : hasIntro && step === 0 && isBalanceTransfer ? (
          <div className="grid gap-5">
            <SelectField
              id="az-apply-bt-loan-type"
              label="Existing Loan Type"
              options={BT_LOAN_TYPES}
              value={btLoanType}
              placeholder="Select Loan Type"
              error={errors.btLoanType}
              onValue={(value) => {
                setBtLoanType(value);
                clearError("btLoanType");
              }}
            />
            <div className={btBank === BT_OTHER_BANK ? "grid gap-5 sm:grid-cols-2" : undefined}>
              <SelectField
                id="az-apply-bt-bank"
                label="Current Bank / NBFC"
                options={BT_BANKS}
                value={btBank}
                placeholder="Select Your Current Bank / NBFC"
                error={errors.btBank}
                onValue={(value) => {
                  setBtBank(value);
                  if (value !== BT_OTHER_BANK) setBtOtherBank("");
                  clearError("btBank");
                  clearError("btOtherBank");
                }}
              />
              {btBank === BT_OTHER_BANK ? (
                <div>
                  <label htmlFor="az-apply-bt-other-bank" className={ADMIN_LABEL}>
                    Enter Bank / NBFC Name
                  </label>
                  <input
                    id="az-apply-bt-other-bank"
                    type="text"
                    autoComplete="off"
                    className={inputClass(Boolean(errors.btOtherBank))}
                    value={btOtherBank}
                    maxLength={80}
                    placeholder="Enter Bank / NBFC Name"
                    onChange={(e) => {
                      setBtOtherBank(e.target.value.slice(0, 80));
                      clearError("btOtherBank");
                    }}
                  />
                  <FieldError message={errors.btOtherBank} />
                </div>
              ) : null}
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <SelectField
                id="az-apply-bt-balance"
                label="Remaining Loan Balance"
                options={BT_BALANCES}
                value={btBalance}
                placeholder="Select Outstanding Loan Amount"
                error={errors.btBalance}
                onValue={(value) => {
                  setBtBalance(value);
                  clearError("btBalance");
                }}
              />
              <SelectField
                id="az-apply-bt-rate"
                label="Current Interest Rate"
                options={BT_RATES}
                value={btRate}
                placeholder="Select Current Interest Rate"
                error={errors.btRate}
                onValue={(value) => {
                  setBtRate(value);
                  clearError("btRate");
                }}
              />
            </div>
            <SelectField
              id="az-apply-bt-topup"
              label="Do You Also Need a Top-Up Loan?"
              options={BT_TOPUPS}
              value={btTopup}
              placeholder="Select Your Requirement"
              error={errors.btTopup}
              onValue={(value) => {
                setBtTopup(value);
                clearError("btTopup");
              }}
            />
          </div>
        ) : hasIntro && step === 0 ? (
          <div className="grid gap-5">
            {isVehicleLoan && !isLoanAgainstCar ? (
              <div>
                <label htmlFor="az-apply-vehicle-type" className={ADMIN_LABEL}>
                  Vehicle type
                </label>
                <VehicleCategorySelect
                  id="az-apply-vehicle-type"
                  value={vehicleType}
                  options={vehicleOptions}
                  placeholder="Choose one"
                  requiredMessage="Select vehicle type."
                  className={inputClass(Boolean(errors.vehicleType))}
                  onChange={(value) => {
                    setVehicleType(value);
                    clearError("vehicleType");
                  }}
                />
                <FieldError message={errors.vehicleType} />
              </div>
            ) : null}
            {isLoanAgainstCar ? (
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="az-apply-car-model" className={ADMIN_LABEL}>
                    Car detail / model
                  </label>
                  <input
                    id="az-apply-car-model"
                type="text"
                autoComplete="off"
                    className={inputClass(Boolean(errors.carModel))}
                    value={carModel}
                    maxLength={120}
                    placeholder="e.g. Swift VXI"
                    onChange={(e) => {
                      setCarModel(e.target.value);
                      clearError("carModel");
                    }}
                  />
                  <FieldError message={errors.carModel} />
                </div>
                <div>
                  <label htmlFor="az-apply-car-ownership" className={ADMIN_LABEL}>
                    Car ownership
                  </label>
                  <select
                    id="az-apply-car-ownership"
                    className={inputClass(Boolean(errors.carOwnership))}
                    value={carOwnership}
                    onChange={(e) => {
                      setCarOwnership(e.target.value);
                      clearError("carOwnership");
                    }}
                  >
                    <option value="">Select ownership</option>
                    {CAR_OWNERSHIP_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <FieldError message={errors.carOwnership} />
                </div>
                <div>
                  <label htmlFor="az-apply-car-year" className={ADMIN_LABEL}>
                    Car manufacturing year
                  </label>
                  <select
                    id="az-apply-car-year"
                    className={inputClass(Boolean(errors.carYear))}
                    value={carYear}
                    onChange={(e) => {
                      setCarYear(e.target.value);
                      clearError("carYear");
                    }}
                  >
                    <option value="">Select year</option>
                    {carYears.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                  {carYear && Number(carYear) < CAR_MODEL_MIN_YEAR ? (
                    <p className="mt-1.5 text-xs text-red-600">
                      We can&apos;t process this loan if the car model is older than 2015.
                    </p>
                  ) : (
                    <FieldError message={errors.carYear} />
                  )}
                </div>
                <div>
                  <label htmlFor="az-apply-existing-car-loan" className={ADMIN_LABEL}>
                    Is there any loan running on your car?
                  </label>
                  <select
                    id="az-apply-existing-car-loan"
                    className={inputClass(Boolean(errors.existingCarLoan))}
                    value={existingCarLoan}
                    onChange={(e) => {
                      const next = e.target.value === "yes" || e.target.value === "no" ? e.target.value : "";
                      setExistingCarLoan(next);
                      setPendingCarLoan(next === "no" ? "0" : pendingCarLoan === "0" ? "" : pendingCarLoan);
                      clearError("existingCarLoan");
                      clearError("pendingCarLoan");
                    }}
                  >
                    <option value="">Select</option>
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                  <FieldError message={errors.existingCarLoan} />
                </div>
                <div>
                  <label htmlFor="az-apply-pending-car-loan" className={ADMIN_LABEL}>
                    If Yes, How Much Loan is Pending?
                  </label>
                  <input
                    id="az-apply-pending-car-loan"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    disabled={existingCarLoan !== "yes"}
                    className={`${inputClass(Boolean(errors.pendingCarLoan))} disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400`}
                    value={existingCarLoan === "no" ? "0" : pendingCarLoan}
                    placeholder={existingCarLoan === "yes" ? "e.g. 150000" : "0"}
                    onChange={(e) => {
                      setPendingCarLoan(e.target.value.replace(/\D/g, "").slice(0, 10));
                      clearError("pendingCarLoan");
                    }}
                  />
                  <FieldError message={errors.pendingCarLoan} />
                </div>
              </div>
            ) : null}
            <div className="grid gap-5 sm:grid-cols-2">
              {isHomeLoan ? (
                <SelectField
                  id="az-apply-loan-purpose"
                  wrapperClassName="sm:col-span-2"
                  label="Purpose of the loan"
                  options={LOAN_PURPOSES}
                  value={loanPurpose}
                  placeholder="Select purpose"
                  error={errors.loanPurpose}
                  onValue={(value) => {
                    if (LOAN_PURPOSES.some((option) => option.value === value)) setLoanPurpose(value as typeof loanPurpose);
                    clearError("loanPurpose");
                  }}
                />
              ) : null}
              <SelectField
                id="az-apply-employment"
                label="Employment type"
                options={EMPLOYMENT_TYPES}
                value={employmentType}
                placeholder="Select employment type"
                error={errors.employmentType}
                onValue={(value) => {
                  if (value !== "salaried" && value !== "self_employed") return;
                  if (value !== employmentType) {
                    setStep(0);
                    setMaxReached(0);
                    setErrors({});
                  }
                  setEmploymentType(value);
                }}
              />
              <CibilScoreField
                id="az-apply-intro-cibil"
                value={cibilBand}
                error={errors.cibilBand}
                vehicle={isVehicleLoan}
                onChange={(value) => {
                  setCibilBand(value);
                  clearError("cibilBand");
                }}
              />
            </div>
          </div>
        ) : step === loanStep && isBalanceTransfer ? (
          <div className="grid gap-5">
            <SelectField
              id="az-apply-bt-emi-duration"
              label="How Many EMIs Have You Paid So Far?"
              options={BT_EMI_DURATIONS}
              value={btEmiDuration}
              placeholder="Select EMIs Paid"
              error={errors.btEmiDuration}
              onValue={(value) => {
                setBtEmiDuration(value);
                clearError("btEmiDuration");
              }}
            />
            <SelectField
              id="az-apply-bt-emi-track"
              label="EMI Payment Track (Last 12 Months)"
              options={BT_EMI_TRACKS}
              value={btEmiTrack}
              placeholder="Select EMI Payment Track"
              error={errors.btEmiTrack}
              onValue={(value) => {
                setBtEmiTrack(value);
                clearError("btEmiTrack");
              }}
            />
            <div className="grid gap-5 sm:grid-cols-2">
              <SelectField
                id="az-apply-bt-employment"
                label="Employment type"
                options={BT_EMPLOYMENT}
                value={btEmployment}
                placeholder="Select employment type"
                error={errors.btEmployment}
                onValue={(value) => {
                  setBtEmployment(value);
                  clearError("btEmployment");
                }}
              />
              <SelectField
                id="az-apply-bt-income"
                label="Monthly Net Income / Business Profit"
                options={BT_INCOMES}
                value={btIncome}
                placeholder="Select Monthly Income"
                error={errors.btIncome}
                onValue={(value) => {
                  setBtIncome(value);
                  clearError("btIncome");
                }}
              />
            </div>
            <TextField
              id="az-apply-bt-property-pincode"
              label="Property Location Pincode"
              inputMode="numeric"
              autoComplete="postal-code"
              digits
              maxLength={6}
              value={btPropertyPincode}
              placeholder="Enter 6-digit Property Pincode"
              error={errors.btPropertyPincode}
              onValue={(value) => {
                setBtPropertyPincode(value);
                clearError("btPropertyPincode");
              }}
            />
            <div className="grid gap-5 sm:grid-cols-2">{existingLoanFields}</div>
          </div>
        ) : step === loanStep && useBusinessDetails ? (
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="az-apply-loan-amount" className={ADMIN_LABEL}>
                Required Loan Amount
              </label>
              <input
                id="az-apply-loan-amount"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                className={inputClass(Boolean(errors.loanAmount))}
                value={loanAmount}
                placeholder={loanAmountPlaceholder}
                onChange={(e) => {
                  setLoanAmount(e.target.value.replace(/\D/g, ""));
                  clearError("loanAmount");
                }}
              />
              <FieldError message={errors.loanAmount} />
            </div>

            <SelectField
              id="az-apply-business-registration"
              label="Business registration"
              options={BUSINESS_REGISTRATION}
              value={businessRegistration}
              placeholder="Select registration"
              error={errors.businessRegistration}
              notice={businessRegistration === "none" ? "We can't process this loan without a business registration" : undefined}
              onValue={(value) => {
                if (BUSINESS_REGISTRATION.some((option) => option.value === value)) {
                  setBusinessRegistration(value as typeof businessRegistration);
                }
                clearError("businessRegistration");
              }}
            />
            <SelectField
              id="az-apply-turnover"
              label="Yearly turnover"
              value={yearlyTurnover}
              placeholder="Choose one"
              options={YEARLY_TURNOVER}
              error={errors.yearlyTurnover}
              onValue={(value) => {
                setYearlyTurnover(value);
                clearError("yearlyTurnover");
              }}
            />

            <SelectField
              id="az-apply-vintage"
              label="Business Vintage ( Business Age )"
              value={businessVintage}
              placeholder="Choose one"
              options={BUSINESS_VINTAGE}
              error={errors.businessVintage}
              notice={
                businessVintage === "Less than 1 year"
                  ? "We can't process this loan if the business is less than 1 year old"
                  : undefined
              }
              onValue={(value) => {
                setBusinessVintage(value);
                clearError("businessVintage");
              }}
            />
            {hasIntro ? null : (
              <CibilScoreField
                id="az-apply-business-cibil"
                value={cibilBand}
                error={errors.cibilBand}
                onChange={(value) => {
                  setCibilBand(value);
                  clearError("cibilBand");
                }}
              />
            )}
            {existingLoanFields}
          </div>
        ) : step === loanStep ? (
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="az-apply-loan-amount" className={ADMIN_LABEL}>
                Required Loan Amount
              </label>
              <input
                id="az-apply-loan-amount"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                className={inputClass(Boolean(errors.loanAmount))}
                value={loanAmount}
                placeholder={loanAmountPlaceholder}
                onChange={(e) => {
                  setLoanAmount(e.target.value.replace(/\D/g, ""));
                  clearError("loanAmount");
                }}
              />
              <FieldError message={errors.loanAmount} />
            </div>

            <TextField
              id="az-apply-net-salary"
              label="Net monthly salary"
              inputMode="numeric"
              autoComplete="off"
              digits
              value={netSalary}
              placeholder="e.g. 35000"
              error={
                errors.netSalary ||
                (netSalary
                  ? salaryError(netSalary, isVehicleLoan ? MIN_VEHICLE_NET_MONTHLY_INCOME : MIN_NET_MONTHLY_INCOME, "salary")
                  : undefined)
              }
              onValue={(value) => {
                setNetSalary(value);
                clearError("netSalary");
              }}
            />
            <SelectField
              id="az-apply-transfer-mode"
              label="Salary Transfer Mode"
              options={TRANSFER_OPTIONS}
              value={transferMode}
              placeholder="Select"
              error={errors.transferMode}
              notice={transferMode === "cash" || transferMode === "cheque" ? MSG_SALARY_CASH : undefined}
              onValue={(value) => {
                setTransferMode(value as typeof transferMode);
                clearError("transferMode");
              }}
            />
            {hasIntro ? null : (
              <CibilScoreField
                id="az-apply-salary-cibil"
                value={cibilBand}
                error={errors.cibilBand}
                onChange={(value) => {
                  setCibilBand(value);
                  clearError("cibilBand");
                }}
              />
            )}
            {existingLoanFields}
          </div>
        ) : step === customerStep ? (
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField
              id="az-apply-full-name"
              label="Full name"
              autoComplete="name"
              value={fullName}
              placeholder="Customer full name"
              error={errors.fullName}
              onValue={(value) => {
                setFullName(value);
                clearError("fullName");
              }}
            />
            <TextField
              id="az-apply-dob"
              label="Date of birth"
              type="date"
              min={isoShiftYears(-80)}
              max={isoShiftYears(-18)}
              value={dob}
              error={errors.dob || (dob ? dobError(dob) : undefined)}
              onValue={(value) => {
                setDob(value);
                clearError("dob");
              }}
            />
            <TextField
              id="az-apply-phone"
              label="Phone number"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              value={phone}
              placeholder="10-digit mobile"
              error={errors.phone}
              sanitize={sanitizeMobileInput}
              onValue={(value) => {
                setPhone(value);
                clearError("phone");
              }}
            />
            <TextField
              id="az-apply-email"
              label="Email"
              type="email"
              autoComplete="email"
              value={email}
              placeholder="name@email.com"
              error={errors.email}
              sanitize={(value) => value.trim()}
              onValue={(value) => {
                setEmail(value);
                clearError("email");
              }}
            />
            <TextField
              id="az-apply-pan"
              label="PAN card number"
              autoComplete="off"
                value={pan}
                maxLength={10}
                placeholder="ABCDE1234F"
              error={errors.pan}
              inputClassName="uppercase"
              sanitize={(value) => value.replace(/[^a-zA-Z0-9]/g, "").slice(0, 10).toUpperCase()}
              onValue={(value) => {
                setPan(value);
                  clearError("pan");
                }}
              />
            </div>
        ) : step === addressStep ? (
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="az-apply-home-address" className={ADMIN_LABEL}>
                Current home address
              </label>
              <input
                id="az-apply-home-address"
                type="text"
                autoComplete="street-address"
                className={inputClass(Boolean(errors.homeAddress))}
                value={homeAddress}
                placeholder="House / street / area"
                onChange={(e) => {
                  setHomeAddress(e.target.value);
                  clearError("homeAddress");
                }}
              />
              <FieldError message={errors.homeAddress} />
            </div>
            <div>
              <label htmlFor="az-apply-city" className={ADMIN_LABEL}>
                City
              </label>
              <input
                id="az-apply-city"
                type="text"
                autoComplete="address-level2"
                className={inputClass(Boolean(errors.city))}
                value={city}
                placeholder="City"
                onChange={(e) => {
                  setCity(e.target.value);
                  clearError("city");
                }}
              />
              <FieldError message={errors.city} />
            </div>
            <div>
              <label htmlFor="az-apply-pincode" className={ADMIN_LABEL}>
                Pincode
              </label>
              <input
                id="az-apply-pincode"
                type="text"
                inputMode="numeric"
                autoComplete="postal-code"
                className={inputClass(Boolean(errors.pincode))}
                value={pincode}
                maxLength={6}
                placeholder="6-digit pincode"
                onChange={(e) => {
                  setPincode(e.target.value.replace(/\D/g, "").slice(0, 6));
                  clearError("pincode");
                }}
              />
              <FieldError message={errors.pincode || (!homePin.looking && !homePin.fill ? homePin.hint : undefined)} />
            </div>
            <div>
              <label htmlFor="az-apply-state" className={ADMIN_LABEL}>
                State
              </label>
              <select
                id="az-apply-state"
                className={inputClass(Boolean(errors.state))}
                value={state}
                onChange={(e) => {
                  setState(e.target.value);
                  clearError("state");
                }}
              >
                <option value="">Select state</option>
                {INDIA_STATES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              <FieldError message={errors.state} />
            </div>
            <SelectField
              id="az-apply-house-type"
              label="House owned or rented"
              options={[
                    { value: "owned", label: "Owned" },
                    { value: "rented", label: "Rented" },
              ]}
              value={houseType}
              placeholder="Select"
              error={errors.houseType}
              onValue={(value) => {
                if (value === "owned" || value === "rented") setHouseType(value);
                        clearError("houseType");
                      }}
            />
          </div>
        ) : step === workStep && useBusinessDetails ? (
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="az-apply-business-name" className={ADMIN_LABEL}>
                Business name
              </label>
              <input
                id="az-apply-business-name"
                type="text"
                autoComplete="organization"
                className={inputClass(Boolean(errors.companyName))}
                value={companyName}
                placeholder="Business name"
                onChange={(e) => {
                  setCompanyName(e.target.value);
                  clearError("companyName");
                }}
              />
              <FieldError message={errors.companyName} />
            </div>
            <div>
              <label htmlFor="az-apply-business-type" className={ADMIN_LABEL}>
                Business type
              </label>
              <select
                id="az-apply-business-type"
                className={inputClass(Boolean(errors.businessType))}
                value={businessType}
                onChange={(e) => {
                  setBusinessType(e.target.value as BusinessType);
                  clearError("businessType");
                }}
              >
                <option value="">Choose one</option>
                {BUSINESS_TYPES.map((option) => (
                  <option key={option.value} value={option.value}>
                      {option.label}
                  </option>
                ))}
              </select>
              <FieldError message={errors.businessType} />
              </div>
            <div className="sm:col-span-2">
              <label htmlFor="az-apply-business-address" className={ADMIN_LABEL}>
                Address
              </label>
              <input
                id="az-apply-business-address"
                type="text"
                autoComplete="street-address"
                className={inputClass(Boolean(errors.companyAddress))}
                value={companyAddress}
                placeholder="Shop / street / area"
                onChange={(e) => {
                  setCompanyAddress(e.target.value);
                  clearError("companyAddress");
                }}
              />
              <FieldError message={errors.companyAddress} />
            </div>
            <div>
              <label htmlFor="az-apply-work-city" className={ADMIN_LABEL}>
                City
              </label>
              <input
                id="az-apply-work-city"
                type="text"
                className={inputClass(Boolean(errors.workCity))}
                value={workCity}
                placeholder="City"
                onChange={(e) => {
                  setWorkCity(e.target.value);
                  clearError("workCity");
                }}
              />
              <FieldError message={errors.workCity} />
          </div>
            <div>
              <label htmlFor="az-apply-work-pincode" className={ADMIN_LABEL}>
                Pincode
              </label>
              <input
                id="az-apply-work-pincode"
                type="text"
                inputMode="numeric"
                className={inputClass(Boolean(errors.workPincode))}
                value={workPincode}
                maxLength={6}
                placeholder="6-digit pincode"
                onChange={(e) => {
                  setWorkPincode(e.target.value.replace(/\D/g, "").slice(0, 6));
                  clearError("workPincode");
                }}
              />
              <FieldError message={errors.workPincode || (!workPin.looking && !workPin.fill ? workPin.hint : undefined)} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="az-apply-work-state" className={ADMIN_LABEL}>
                State
              </label>
              <select
                id="az-apply-work-state"
                className={inputClass(Boolean(errors.workState))}
                value={workState}
                onChange={(e) => {
                  setWorkState(e.target.value);
                  clearError("workState");
                }}
              >
                <option value="">Filled from the pincode</option>
                {INDIA_STATES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              <FieldError message={errors.workState} />
            </div>
            <SelectField
              id="az-apply-business-place"
              wrapperClassName="sm:col-span-2"
              label="Business place owned or rented"
              options={[
                { value: "owned", label: "Owned" },
                { value: "rented", label: "Rented" },
              ]}
              value={businessPlace}
              placeholder="Select"
              error={errors.businessPlace}
              onValue={(value) => {
                if (value === "owned" || value === "rented") setBusinessPlace(value);
                clearError("businessPlace");
              }}
            />
          </div>
        ) : step === workStep ? (
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="az-apply-company-name" className={ADMIN_LABEL}>
                Company name
              </label>
              <input
                id="az-apply-company-name"
                type="text"
                autoComplete="organization"
                className={inputClass(Boolean(errors.companyName))}
                value={companyName}
                placeholder="Company name"
                onChange={(e) => {
                  setCompanyName(e.target.value);
                  clearError("companyName");
                }}
              />
              <FieldError message={errors.companyName} />
            </div>
            <div>
              <label htmlFor="az-apply-company-address" className={ADMIN_LABEL}>
                Company address
              </label>
              <input
                id="az-apply-company-address"
                type="text"
                autoComplete="off"
                className={inputClass(Boolean(errors.companyAddress))}
                value={companyAddress}
                placeholder="Office / street / area"
                onChange={(e) => {
                  setCompanyAddress(e.target.value);
                  clearError("companyAddress");
                }}
              />
              <FieldError message={errors.companyAddress} />
            </div>
            <div>
              <label htmlFor="az-apply-work-city" className={ADMIN_LABEL}>
                City
              </label>
              <input
                id="az-apply-work-city"
                type="text"
                className={inputClass(Boolean(errors.workCity))}
                value={workCity}
                placeholder="City"
                onChange={(e) => {
                  setWorkCity(e.target.value);
                  clearError("workCity");
                }}
              />
              <FieldError message={errors.workCity} />
            </div>
            <div>
              <label htmlFor="az-apply-work-pincode" className={ADMIN_LABEL}>
                Pincode
              </label>
              <input
                id="az-apply-work-pincode"
                type="text"
                inputMode="numeric"
                className={inputClass(Boolean(errors.workPincode))}
                value={workPincode}
                maxLength={6}
                placeholder="6-digit pincode"
                onChange={(e) => {
                  setWorkPincode(e.target.value.replace(/\D/g, "").slice(0, 6));
                  clearError("workPincode");
                }}
              />
              <FieldError message={errors.workPincode || (!workPin.looking && !workPin.fill ? workPin.hint : undefined)} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="az-apply-work-state" className={ADMIN_LABEL}>
                State
              </label>
              <select
                id="az-apply-work-state"
                className={inputClass(Boolean(errors.workState))}
                value={workState}
                onChange={(e) => {
                  setWorkState(e.target.value);
                  clearError("workState");
                }}
              >
                <option value="">Select state</option>
                {INDIA_STATES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              <FieldError message={errors.workState} />
            </div>
          </div>
        ) : step === docsStep ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <DocUploadCard
              title="PAN card"
              hint="PDF, JPEG or PNG, up to 10 MB. One image."
              required
              files={panDoc}
              accept={APPLY_DOC_ACCEPT}
              error={errors.panDoc}
              onChange={(files) => {
                setPanDoc(files.slice(0, 1));
                clearError("panDoc");
              }}
            />
            <DocUploadCard
              title="Aadhaar card (front & back)"
              hint="PDF, JPEG or PNG, up to 10 MB. Front and back (max 2)."
              required
              files={aadhaarDoc}
              multiple
              maxFiles={2}
              accept={APPLY_DOC_ACCEPT}
              error={errors.aadhaarDoc}
              password={aadhaarPass}
              onPasswordChange={setAadhaarPass}
              onChange={(files) => {
                setAadhaarDoc(files.slice(0, 2));
                clearError("aadhaarDoc");
              }}
            />
            <DocUploadCard
              title="Photo"
              hint="JPEG or PNG, up to 10 MB. Face clearly visible."
              required
              files={photoDoc}
              accept={APPLY_PHOTO_ACCEPT}
              error={errors.photoDoc}
              onChange={(files) => {
                setPhotoDoc(files.slice(0, 1));
                clearError("photoDoc");
              }}
            />
            {useBusinessDetails ? (
              <>
            <DocUploadCard
                  title="ITR"
              hint="PDF, JPEG or PNG, up to 10 MB."
                  note="Upload latest 3 year ITR here. You can pick multiple files here."
              required
                  files={itrs}
                  multiple
                  maxFiles={3}
              accept={APPLY_DOC_ACCEPT}
                  error={errors.itrs}
                  password={itrPass}
                  onPasswordChange={setItrPass}
              onChange={(files) => {
                    setItrs(files.slice(0, 3));
                    clearError("itrs");
              }}
            />
            <DocUploadCard
                  title="GST/MSME certificate"
              hint="PDF, JPEG or PNG, up to 10 MB."
                  required
                  files={gstCert}
              accept={APPLY_DOC_ACCEPT}
                  error={errors.gstCert}
                  password={gstPass}
                  onPasswordChange={setGstPass}
              onChange={(files) => {
                    setGstCert(files.slice(0, 1));
                    clearError("gstCert");
              }}
            />
              </>
            ) : (
              <>
            <DocUploadCard
                  title="Salary slips"
              hint="PDF, JPEG or PNG, up to 10 MB."
                  note="Upload latest 3 month salary slip here. You can pick multiple files here."
                  required
                  files={salarySlips}
                  multiple
                  maxFiles={3}
              accept={APPLY_DOC_ACCEPT}
                  error={errors.salarySlips}
                  password={salaryPass}
                  onPasswordChange={setSalaryPass}
              onChange={(files) => {
                    setSalarySlips(files.slice(0, 3));
                    clearError("salarySlips");
              }}
            />
              </>
            )}
            <DocUploadCard
              title="Bank statement (1 year)"
              hint="PDF, JPEG or PNG, up to 10 MB. Last 12 months."
              required
              files={bankStatement}
              multiple
              maxFiles={12}
              accept={APPLY_DOC_ACCEPT}
              error={errors.bankStatement}
              onChange={(files) => {
                setBankStatement(files.slice(0, 12));
                clearError("bankStatement");
              }}
            />
            {isHomeLoan ? (
              <DocUploadCard
                title="Property paper"
                hint="PDF, JPEG or PNG, up to 10 MB."
                optional
                files={propertyPaper}
                accept={APPLY_DOC_ACCEPT}
                error={errors.propertyPaper}
                onChange={(files) => {
                  setPropertyPaper(files.slice(0, 1));
                  clearError("propertyPaper");
                }}
              />
            ) : null}
            {isVehicleLoan ? (
              <DocUploadCard
                title="Vehicle RC"
                hint="PDF, JPEG or PNG, up to 10 MB."
                required
                files={vehicleRc}
                accept={APPLY_DOC_ACCEPT}
                error={errors.vehicleRc}
                onChange={(files) => {
                  setVehicleRc(files.slice(0, 1));
                  clearError("vehicleRc");
                }}
              />
            ) : null}
            <DocUploadCard
              title="Other document"
              hint="PDF, JPEG or PNG, up to 10 MB. Optional extra document."
              optional
              files={otherDoc}
              multiple
              maxFiles={5}
              accept={APPLY_DOC_ACCEPT}
              error={errors.otherDoc}
              onChange={(files) => {
                setOtherDoc(files.slice(0, 5));
                clearError("otherDoc");
              }}
            />
          </div>
        ) : isLast ? (
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="space-y-4">
              {hasIntro ? (
              <ReviewBlock
                  title={isLoanAgainstCar ? "Loan Against Car" : isVehicleLoan ? "New Vehicle Loan" : "Start"}
                onChange={() => goTo(0)}
                rows={[
                    ...(isBalanceTransfer
                      ? [
                          { label: "Existing Loan Type", value: btLoanType || "—" },
                          { label: "Current Bank / NBFC", value: btBank === BT_OTHER_BANK ? btOtherBank.trim() || BT_OTHER_BANK : btBank || "—" },
                          { label: "Remaining Loan Balance", value: btBalance || "—" },
                          { label: "Current Interest Rate", value: btRate || "—" },
                          { label: "Do You Also Need a Top-Up Loan?", value: btTopup || "—" },
                        ]
                      : isHomeLoan
                        ? [{ label: "Purpose of the loan", value: LOAN_PURPOSES.find((option) => option.value === loanPurpose)?.label ?? "—" }]
                        : []),
                    ...(isVehicleLoan && !isLoanAgainstCar
                      ? [{ label: "Vehicle type", value: vehicleOptions.find((option) => option.value === vehicleType)?.label ?? "—" }]
                      : []),
                    ...(isLoanAgainstCar
                      ? [
                          { label: "Car detail / model", value: carModel.trim() || "—" },
                          {
                            label: "Car ownership",
                            value: CAR_OWNERSHIP_OPTIONS.find((option) => option.value === carOwnership)?.label ?? "—",
                          },
                          { label: "Car manufacturing year", value: carYear || "—" },
                          {
                            label: "Is there any loan running on your car?",
                            value: existingCarLoan === "yes" ? "Yes" : existingCarLoan === "no" ? "No" : "—",
                          },
                          {
                            label: "How much loan is pending?",
                            value:
                              existingCarLoan === "no"
                                ? "₹0"
                                : pendingCarLoan
                                  ? `₹${Number(pendingCarLoan).toLocaleString("en-IN")}`
                                  : "—",
                          },
                        ]
                      : []),
                    ...(isBalanceTransfer
                      ? []
                      : [
                          { label: "Employment type", value: EMPLOYMENT_TYPES.find((option) => option.value === employmentType)?.label ?? "—" },
                          { label: "CIBIL score", value: cibilScoreLabel(cibilBand, isVehicleLoan) },
                        ]),
                  ]}
                />
              ) : null}
              <ReviewBlock
                title={useBusinessDetails ? "Loan and business" : "Loan and salary"}
                onChange={() => goTo(loanStep)}
                rows={
                  isBalanceTransfer
                    ? [
                        { label: "How Many EMIs Have You Paid So Far?", value: btEmiDuration || "—" },
                        { label: "EMI Payment Track (Last 12 Months)", value: btEmiTrack || "—" },
                        { label: "Employment type", value: btEmployment || "—" },
                        { label: "Monthly Net Income / Business Profit", value: btIncome || "—" },
                        { label: "Property Location Pincode", value: btPropertyPincode || "—" },
                        ...existingLoanRows,
                      ]
                    : useBusinessDetails
                    ? [
                        { label: "Required Loan Amount", value: loanAmount ? `₹${Number(loanAmount).toLocaleString("en-IN")}` : "—" },
                        {
                          label: "Business registration",
                          value: BUSINESS_REGISTRATION.find((option) => option.value === businessRegistration)?.label ?? "—",
                        },
                        { label: "Yearly turnover", value: yearlyTurnover || "—" },
                        { label: "Business Vintage ( Business Age )", value: businessVintage || "—" },
                        ...(hasIntro ? [] : [{ label: "CIBIL score", value: cibilScoreLabel(cibilBand, false) }]),
                        ...existingLoanRows,
                      ]
                    : [
                  { label: "Required Loan Amount", value: loanAmount ? `₹${Number(loanAmount).toLocaleString("en-IN")}` : "—" },
                  { label: "Net monthly salary", value: netSalary ? `₹${Number(netSalary).toLocaleString("en-IN")}` : "—" },
                  { label: "Salary Transfer Mode", value: transferMode ? TRANSFER_LABEL[transferMode] : "—" },
                        ...(hasIntro ? [] : [{ label: "CIBIL score", value: cibilScoreLabel(cibilBand, false) }]),
                        ...existingLoanRows,
                      ]
                }
              />
              <ReviewBlock
                title="Customer"
                onChange={() => goTo(customerStep)}
                rows={[
                  { label: "Full name", value: fullName.trim() || "—" },
                  { label: "Date of birth", value: dob || "—" },
                  { label: "Mobile number", value: phone || "—" },
                  { label: "Email", value: email || "—" },
                  { label: "PAN card number", value: pan || "—" },
                ]}
              />
              <ReviewBlock
                title="Home"
                onChange={() => goTo(addressStep)}
                rows={[
                  { label: "Current home address", value: homeAddress.trim() || "—" },
                  { label: "City", value: city.trim() || "—" },
                  { label: "Pincode", value: pincode || "—" },
                  { label: "State", value: state || "—" },
                  { label: "House", value: houseType === "owned" ? "Owned" : houseType === "rented" ? "Rented" : "—" },
                ]}
              />
              <ReviewBlock
                title={useBusinessDetails ? "Business" : "Work"}
                onChange={() => goTo(workStep)}
                rows={
                  useBusinessDetails
                    ? [
                        { label: "Business name", value: companyName.trim() || "—" },
                        { label: "Business type", value: BUSINESS_TYPES.find((option) => option.value === businessType)?.label ?? "—" },
                        { label: "Address", value: companyAddress.trim() || "—" },
                        { label: "City", value: workCity.trim() || "—" },
                        { label: "Pincode", value: workPincode || "—" },
                        { label: "State", value: workState || "—" },
                        { label: "Business place", value: businessPlace === "owned" ? "Owned" : businessPlace === "rented" ? "Rented" : "—" },
                      ]
                    : [
                  { label: "Company name", value: companyName.trim() || "—" },
                  { label: "Company address", value: companyAddress.trim() || "—" },
                  { label: "City", value: workCity.trim() || "—" },
                  { label: "Pincode", value: workPincode || "—" },
                  { label: "State", value: workState || "—" },
                      ]
                }
              />
              <ReviewBlock title="Documents" onChange={() => goTo(docsStep)}>
                <div className="flex flex-wrap gap-2">
                  <DocChip label="PAN card" file={panDoc[0]} />
                  <DocChip label="Aadhaar card (front)" file={aadhaarDoc[0]} />
                  <DocChip label="Aadhaar card (back)" file={aadhaarDoc[1]} />
                  <DocChip label="Photo" file={photoDoc[0]} />
                  {useBusinessDetails ? (
                    <>
                      <DocChip label="ITR" files={itrs} />
                      <DocChip label="GST/MSME certificate" file={gstCert[0]} />
                    </>
                  ) : (
                    <DocChip label="Salary slips" files={salarySlips} />
                  )}
                  {isHomeLoan ? <DocChip label="Property paper" file={propertyPaper[0]} /> : null}
                  {isVehicleLoan ? <DocChip label="Vehicle RC" file={vehicleRc[0]} /> : null}
                  {bankStatement.map((file, i) => (
                    <DocChip key={`bank-${file.name}-${i}`} label={i === 0 ? "Bank statement" : `Bank statement ${i + 1}`} file={file} />
                  ))}
                  {otherDoc.map((file, i) => (
                    <DocChip key={`other-${file.name}-${i}`} label={i === 0 ? "Other document" : `Other document ${i + 1}`} file={file} />
                  ))}
                </div>
              </ReviewBlock>
              <button type="button" className={ADMIN_BTN_SECONDARY} onClick={() => goTo(step - 1)}>
                Back
              </button>
            </div>

            <div className="space-y-4 lg:sticky lg:top-4">
              <div className="rounded-2xl bg-gradient-to-br from-[#4236FB] to-[#6D4CFF] p-6 text-white shadow-lg">
                <p className="text-xl font-bold">Ready to submit</p>
                <p className="mt-2 text-sm leading-6 text-indigo-100">
                  It gets a Lead ID and goes to our team, who choose the lender. You follow every step in Leads.
                </p>
                <button
                  type="button"
                  onClick={goNext}
                  className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-xl bg-white px-4 text-sm font-semibold text-[#4236FB] shadow-sm transition hover:bg-indigo-50"
                >
                  Submit application
                </button>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="font-semibold text-slate-900">After you submit</p>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  You see the next update date and any documents our team asks for. You can still add documents from Leads.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-500">Fields for this step will be added next.</p>
        )}

        {isLast && !isCreditCard ? null : (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
          <button type="button" className={ADMIN_BTN_SECONDARY} disabled={step === 0} onClick={() => goTo(step - 1)}>
            Back
          </button>
          <button type="button" className={ADMIN_BTN_PRIMARY} onClick={goNext}>
            {isCreditCard && isLast ? "Submit application" : "Save and go on"}
            {isCreditCard && isLast ? null : <span aria-hidden>→</span>}
          </button>
        </div>
        )}
      </div>
    </div>
  );
}
