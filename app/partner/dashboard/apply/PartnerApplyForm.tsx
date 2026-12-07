"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import {
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD,
  ADMIN_INPUT,
  ADMIN_LABEL,
} from "@/app/components/shared/crm/ui";
import { sanitizeMobileInput, validateMobileNumber } from "@/app/lib/validation";
import { validateLeadPincode } from "@/app/lib/leads/leadForm";
import { INDIA_STATES } from "@/app/lib/india/states";
import { usePincodeLookup } from "@/app/lib/india/usePincodeLookup";
import DocUploadCard, {
  APPLY_DOC_ACCEPT,
  APPLY_DOC_MAX_BYTES,
  APPLY_PHOTO_ACCEPT,
  isAllowedApplyFile,
} from "./DocUploadCard";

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

const PAN_PATTERN = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NAME_PATTERN = /^[A-Za-z][A-Za-z .']{1,78}$/;
const PLACE_PATTERN = /^[A-Za-z][A-Za-z .'-]{1,78}$/;

type FieldKey =
  | "loanAmount"
  | "netSalary"
  | "transferMode"
  | "businessRegistration"
  | "yearlyTurnover"
  | "businessVintage"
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
  | "salarySlip1"
  | "salarySlip2"
  | "salarySlip3"
  | "itr1"
  | "itr2"
  | "itr3"
  | "gstCert"
  | "bankStatement"
  | "otherDoc";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 text-xs text-red-600">{message}</p>;
}

function ReviewBlock({
  title,
  onChange,
  rows,
  children,
}: {
  title: string;
  onChange: () => void;
  rows?: { label: string; value: string }[];
  children?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-base font-semibold text-slate-900">{title}</p>
        <button type="button" onClick={onChange} className="text-sm font-semibold text-[#4236FB] hover:underline">
          Change
        </button>
      </div>
      {rows?.length ? (
        <dl className="divide-y divide-slate-100">
          {rows.map((row) => (
            <div key={row.label} className="flex justify-between gap-4 py-2.5 text-sm first:pt-0 last:pb-0">
              <dt className="text-slate-500">{row.label}</dt>
              <dd className="text-right font-semibold text-slate-900">{row.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {children}
    </div>
  );
}

function DocChip({ label, file }: { label: string; file?: File }) {
  if (!file) return null;
  return (
    <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800">
      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" className="shrink-0" aria-hidden>
        <path d="M20 6 9 17l-5-5" />
      </svg>
      <span className="truncate">
        {label}: {file.name}
      </span>
    </span>
  );
}

function rupeeAmount(raw: string): number | null {
  if (!raw.trim()) return null;
  if (!/^\d+$/.test(raw)) return null;
  const n = Number(raw);
  if (!Number.isInteger(n)) return null;
  return n;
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

function inputClass(hasError: boolean): string {
  return hasError
    ? `${ADMIN_INPUT} border-red-400 focus:border-red-500 focus:ring-red-500/20`
    : ADMIN_INPUT;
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
  const productSlug = decodeURIComponent(String(params?.slug ?? "")).trim().toLowerCase();
  const isBusinessLoan = productSlug === "business-loan" || productSlug.includes("business");
  const steps = isBusinessLoan
    ? (["Loan and business", "Customer", "Home", "Business", "Documents", "Review"] as const)
    : STEPS;
  const [step, setStep] = useState(0);
  const [maxReached, setMaxReached] = useState(0);
  const [loanAmount, setLoanAmount] = useState("");
  const [netSalary, setNetSalary] = useState("");
  const [transferMode, setTransferMode] = useState<TransferMode>("");
  const [businessRegistration, setBusinessRegistration] = useState<BusinessRegistration>("gst");
  const [yearlyTurnover, setYearlyTurnover] = useState("");
  const [businessVintage, setBusinessVintage] = useState("");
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
  const [salarySlip1, setSalarySlip1] = useState<File[]>([]);
  const [salarySlip2, setSalarySlip2] = useState<File[]>([]);
  const [salarySlip3, setSalarySlip3] = useState<File[]>([]);
  const [salaryPass1, setSalaryPass1] = useState("");
  const [salaryPass2, setSalaryPass2] = useState("");
  const [salaryPass3, setSalaryPass3] = useState("");
  const [itr1, setItr1] = useState<File[]>([]);
  const [itr2, setItr2] = useState<File[]>([]);
  const [itr3, setItr3] = useState<File[]>([]);
  const [itrPass1, setItrPass1] = useState("");
  const [itrPass2, setItrPass2] = useState("");
  const [itrPass3, setItrPass3] = useState("");
  const [gstCert, setGstCert] = useState<File[]>([]);
  const [gstPass, setGstPass] = useState("");
  const [bankStatement, setBankStatement] = useState<File[]>([]);
  const [otherDoc, setOtherDoc] = useState<File[]>([]);
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const homePin = usePincodeLookup(pincode);
  const workPin = usePincodeLookup(workPincode);
  const current = steps[step];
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
    if (index === 0) {
      const amount = rupeeAmount(loanAmount);
      if (amount == null) next.loanAmount = "Enter the required loan amount.";
      else if (amount < 50_000) next.loanAmount = "Loan amount must be at least ₹50,000.";
      else if (amount > 10_00_00_000) next.loanAmount = "Loan amount cannot be more than ₹10 crore.";
      if (isBusinessLoan) {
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
        const salary = rupeeAmount(netSalary);
        if (salary == null) next.netSalary = "Enter net monthly salary in whole rupees.";
        else if (salary < 1_000) next.netSalary = "Net monthly salary must be at least ₹1,000.";
        if (!transferMode) next.transferMode = "Select salary transfer mode.";
      }
    }
    if (index === 1) {
      const name = fullName.trim();
      if (!name) next.fullName = "Enter the customer's full name.";
      else if (!NAME_PATTERN.test(name)) next.fullName = "Use letters only (spaces and . ' allowed).";
      if (!dob) next.dob = "Select date of birth.";
      else {
        const age = ageYears(dob);
        if (age == null) next.dob = "Enter a valid date of birth.";
        else if (age < 18) next.dob = "Customer must be at least 18 years old.";
        else if (age > 80) next.dob = "Enter a valid date of birth.";
      }
      const mobile = validateMobileNumber(phone);
      if (!mobile.isValid) next.phone = mobile.error ?? "Enter a valid 10-digit mobile number.";
      if (!email.trim()) next.email = "Enter an email address.";
      else if (!EMAIL_PATTERN.test(email.trim().toLowerCase())) next.email = "Enter a valid email address.";
      if (!pan) next.pan = "Enter PAN card number.";
      else if (!PAN_PATTERN.test(pan)) next.pan = "Enter a valid PAN (e.g. ABCDE1234F).";
    }
    if (index === 2) {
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
    if (index === 3) {
      const name = companyName.trim();
      if (!name) next.companyName = isBusinessLoan ? "Enter business name." : "Enter company name.";
      else if (name.length < 2) next.companyName = isBusinessLoan ? "Enter a valid business name." : "Enter a valid company name.";
      if (isBusinessLoan && !businessType) next.businessType = "Select business type.";
      const address = companyAddress.trim();
      if (!address) next.companyAddress = isBusinessLoan ? "Enter business address." : "Enter company address.";
      else if (address.length < 8) next.companyAddress = isBusinessLoan ? "Enter a complete business address." : "Enter a complete company address.";
      if (isBusinessLoan && !businessPlace) next.businessPlace = "Select whether the business place is owned or rented.";
      const cityName = workCity.trim();
      if (!cityName) next.workCity = "Enter city.";
      else if (!PLACE_PATTERN.test(cityName)) next.workCity = "Enter a valid city name.";
      const pinErr = validateLeadPincode(workPincode);
      if (!workPincode.trim()) next.workPincode = "Enter pincode.";
      else if (pinErr) next.workPincode = pinErr;
      if (!workState) next.workState = "Select state.";
      else if (!(INDIA_STATES as readonly string[]).includes(workState)) next.workState = "Select a valid state.";
    }
    if (index === 4) {
      const panErr = fileIssue(panDoc, { min: 1, max: 1, label: "PAN card" });
      if (panErr) next.panDoc = panErr;
      const aadhaarErr = fileIssue(aadhaarDoc, { min: 1, max: 2, label: "Aadhaar images (front and back)" });
      if (aadhaarErr) next.aadhaarDoc = aadhaarErr;
      const photoErr = fileIssue(photoDoc, { min: 1, max: 1, imagesOnly: true, label: "photo" });
      if (photoErr) next.photoDoc = photoErr;
      if (isBusinessLoan) {
        const itr1Err = fileIssue(itr1, { min: 1, max: 1, label: "ITR 1" });
        if (itr1Err) next.itr1 = itr1Err;
        if (itr2.length) {
          const itr2Err = fileIssue(itr2, { min: 0, max: 1, label: "ITR 2" });
          if (itr2Err) next.itr2 = itr2Err;
        }
        if (itr3.length) {
          const itr3Err = fileIssue(itr3, { min: 0, max: 1, label: "ITR 3" });
          if (itr3Err) next.itr3 = itr3Err;
        }
        const gstErr = fileIssue(gstCert, { min: 1, max: 1, label: "GST/MSME certificate" });
        if (gstErr) next.gstCert = gstErr;
      } else {
        const slip1Err = fileIssue(salarySlip1, { min: 1, max: 1, label: "salary slip 1" });
        if (slip1Err) next.salarySlip1 = slip1Err;
        if (salarySlip2.length) {
          const slip2Err = fileIssue(salarySlip2, { min: 0, max: 1, label: "salary slip 2" });
          if (slip2Err) next.salarySlip2 = slip2Err;
        }
        if (salarySlip3.length) {
          const slip3Err = fileIssue(salarySlip3, { min: 0, max: 1, label: "salary slip 3" });
          if (slip3Err) next.salarySlip3 = slip3Err;
        }
      }
      const bankErr = fileIssue(bankStatement, { min: 1, max: 12, label: "bank statement for 1 year" });
      if (bankErr) next.bankStatement = bankErr;
      if (otherDoc.length) {
        const otherErr = fileIssue(otherDoc, { min: 0, max: 5, label: "other document" });
        if (otherErr) next.otherDoc = otherErr;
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
        {step === 0 && isBusinessLoan ? (
          <div className="grid gap-5">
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
                placeholder="e.g. 500000"
                onChange={(e) => {
                  setLoanAmount(e.target.value.replace(/\D/g, ""));
                  clearError("loanAmount");
                }}
              />
              <FieldError message={errors.loanAmount} />
              {!errors.loanAmount ? (
                <p className="mt-1.5 text-xs text-slate-500">The actual amount depends on your eligibility.</p>
              ) : null}
            </div>

            <div>
              <p className={ADMIN_LABEL}>Business registration</p>
              <div className="flex flex-wrap gap-2">
                {BUSINESS_REGISTRATION.map((option) => {
                  const selected = businessRegistration === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => {
                        setBusinessRegistration(option.value);
                        clearError("businessRegistration");
                      }}
                      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${
                        selected
                          ? "border-[#4236FB] bg-[#EEF0FF] text-[#4236FB]"
                          : errors.businessRegistration
                            ? "border-red-300 bg-white text-slate-700"
                            : "border-slate-200 bg-white text-slate-700 hover:border-[#4236FB]/40"
                      }`}
                    >
                      <span
                        className={`inline-flex h-3.5 w-3.5 items-center justify-center rounded-full border ${
                          selected ? "border-[#4236FB]" : "border-slate-300"
                        }`}
                      >
                        {selected ? <span className="h-2 w-2 rounded-full bg-[#4236FB]" /> : null}
                      </span>
                      {option.label}
                    </button>
                  );
                })}
              </div>
              {businessRegistration === "none" ? (
                <p className="mt-1.5 text-xs text-red-600">We can&apos;t process this loan without a business registration</p>
              ) : (
                <FieldError message={errors.businessRegistration} />
              )}
            </div>

            <div>
              <label htmlFor="az-apply-turnover" className={ADMIN_LABEL}>
                Yearly turnover
              </label>
              <select
                id="az-apply-turnover"
                className={inputClass(Boolean(errors.yearlyTurnover))}
                value={yearlyTurnover}
                onChange={(e) => {
                  setYearlyTurnover(e.target.value);
                  clearError("yearlyTurnover");
                }}
              >
                <option value="">Choose one</option>
                {YEARLY_TURNOVER.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <FieldError message={errors.yearlyTurnover} />
            </div>

            <div>
              <label htmlFor="az-apply-vintage" className={ADMIN_LABEL}>
                Business Vintage ( Business Age )
              </label>
              <select
                id="az-apply-vintage"
                className={inputClass(Boolean(errors.businessVintage))}
                value={businessVintage}
                onChange={(e) => {
                  setBusinessVintage(e.target.value);
                  clearError("businessVintage");
                }}
              >
                <option value="">Choose one</option>
                {BUSINESS_VINTAGE.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              {businessVintage === "Less than 1 year" ? (
                <p className="mt-1.5 text-xs text-red-600">We can&apos;t process this loan if the business is less than 1 year old</p>
              ) : (
                <FieldError message={errors.businessVintage} />
              )}
            </div>
          </div>
        ) : step === 0 ? (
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
                placeholder="e.g. 50000"
                onChange={(e) => {
                  setLoanAmount(e.target.value.replace(/\D/g, ""));
                  clearError("loanAmount");
                }}
              />
              <FieldError message={errors.loanAmount} />
              {!errors.loanAmount ? (
                <p className="mt-1.5 text-xs text-slate-500">The actual amount depends on your eligibility.</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="az-apply-net-salary" className={ADMIN_LABEL}>
                Net monthly salary
              </label>
              <input
                id="az-apply-net-salary"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                className={inputClass(Boolean(errors.netSalary))}
                value={netSalary}
                placeholder="e.g. 35000"
                onChange={(e) => {
                  setNetSalary(e.target.value.replace(/\D/g, ""));
                  clearError("netSalary");
                }}
              />
              <FieldError message={errors.netSalary} />
              {!errors.netSalary ? <p className="mt-1.5 text-xs text-slate-500">In whole rupees.</p> : null}
            </div>

            <div className="sm:col-span-2">
              <p className={ADMIN_LABEL}>Salary Transfer Mode</p>
              <div className="flex flex-wrap gap-2">
                {TRANSFER_OPTIONS.map((option) => {
                  const selected = transferMode === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => {
                        setTransferMode(option.value);
                        clearError("transferMode");
                      }}
                      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${
                        selected
                          ? "border-[#4236FB] bg-[#EEF0FF] text-[#4236FB]"
                          : errors.transferMode
                            ? "border-red-300 bg-white text-slate-700"
                            : "border-slate-200 bg-white text-slate-700 hover:border-[#4236FB]/40"
                      }`}
                    >
                      <span
                        className={`inline-flex h-3.5 w-3.5 items-center justify-center rounded-full border ${
                          selected ? "border-[#4236FB]" : "border-slate-300"
                        }`}
                      >
                        {selected ? <span className="h-2 w-2 rounded-full bg-[#4236FB]" /> : null}
                      </span>
                      {option.label}
                    </button>
                  );
                })}
              </div>
              <FieldError message={errors.transferMode} />
            </div>
          </div>
        ) : step === 1 ? (
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="az-apply-full-name" className={ADMIN_LABEL}>
                Full name
              </label>
              <input
                id="az-apply-full-name"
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
              <label htmlFor="az-apply-dob" className={ADMIN_LABEL}>
                Date of birth
              </label>
              <input
                id="az-apply-dob"
                type="date"
                className={inputClass(Boolean(errors.dob))}
                value={dob}
                onChange={(e) => {
                  setDob(e.target.value);
                  clearError("dob");
                }}
              />
              <FieldError message={errors.dob} />
            </div>
            <div>
              <label htmlFor="az-apply-phone" className={ADMIN_LABEL}>
                Phone number
              </label>
              <input
                id="az-apply-phone"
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
              <label htmlFor="az-apply-email" className={ADMIN_LABEL}>
                Email
              </label>
              <input
                id="az-apply-email"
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
              <label htmlFor="az-apply-pan" className={ADMIN_LABEL}>
                PAN card number
              </label>
              <input
                id="az-apply-pan"
                type="text"
                autoComplete="off"
                className={`${inputClass(Boolean(errors.pan))} uppercase`}
                value={pan}
                maxLength={10}
                placeholder="ABCDE1234F"
                onChange={(e) => {
                  setPan(e.target.value.replace(/[^a-zA-Z0-9]/g, "").slice(0, 10).toUpperCase());
                  clearError("pan");
                }}
              />
              <FieldError message={errors.pan} />
            </div>
          </div>
        ) : step === 2 ? (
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
              <FieldError message={errors.pincode} />
              {!errors.pincode && homePin.looking ? <p className="mt-1.5 text-xs text-slate-500">Looking up pincode…</p> : null}
              {!errors.pincode && !homePin.looking && homePin.hint ? (
                <p className="mt-1.5 text-xs text-slate-500">{homePin.hint}</p>
              ) : null}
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
            <div>
              <p className={ADMIN_LABEL}>House owned or rented</p>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { value: "owned", label: "Owned" },
                    { value: "rented", label: "Rented" },
                  ] as const
                ).map((option) => {
                  const selected = houseType === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => {
                        setHouseType(option.value);
                        clearError("houseType");
                      }}
                      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${
                        selected
                          ? "border-[#4236FB] bg-[#EEF0FF] text-[#4236FB]"
                          : errors.houseType
                            ? "border-red-300 bg-white text-slate-700"
                            : "border-slate-200 bg-white text-slate-700 hover:border-[#4236FB]/40"
                      }`}
                    >
                      <span
                        className={`inline-flex h-3.5 w-3.5 items-center justify-center rounded-full border ${
                          selected ? "border-[#4236FB]" : "border-slate-300"
                        }`}
                      >
                        {selected ? <span className="h-2 w-2 rounded-full bg-[#4236FB]" /> : null}
                      </span>
                      {option.label}
                    </button>
                  );
                })}
              </div>
              <FieldError message={errors.houseType} />
            </div>
          </div>
        ) : step === 3 && isBusinessLoan ? (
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
              <FieldError message={errors.workPincode} />
              {!errors.workPincode && workPin.looking ? (
                <p className="mt-1.5 text-xs text-slate-500">Looking up pincode…</p>
              ) : null}
              {!errors.workPincode && !workPin.looking && workPin.hint ? (
                <p className="mt-1.5 text-xs text-slate-500">{workPin.hint}</p>
              ) : null}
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
            <div className="sm:col-span-2">
              <p className={ADMIN_LABEL}>Business place owned or rented</p>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { value: "owned", label: "Owned" },
                    { value: "rented", label: "Rented" },
                  ] as const
                ).map((option) => {
                  const selected = businessPlace === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => {
                        setBusinessPlace(option.value);
                        clearError("businessPlace");
                      }}
                      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${
                        selected
                          ? "border-[#4236FB] bg-[#EEF0FF] text-[#4236FB]"
                          : errors.businessPlace
                            ? "border-red-300 bg-white text-slate-700"
                            : "border-slate-200 bg-white text-slate-700 hover:border-[#4236FB]/40"
                      }`}
                    >
                      <span
                        className={`inline-flex h-3.5 w-3.5 items-center justify-center rounded-full border ${
                          selected ? "border-[#4236FB]" : "border-slate-300"
                        }`}
                      >
                        {selected ? <span className="h-2 w-2 rounded-full bg-[#4236FB]" /> : null}
                      </span>
                      {option.label}
                    </button>
                  );
                })}
              </div>
              <FieldError message={errors.businessPlace} />
            </div>
          </div>
        ) : step === 3 ? (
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
              <FieldError message={errors.workPincode} />
              {!errors.workPincode && workPin.looking ? (
                <p className="mt-1.5 text-xs text-slate-500">Looking up pincode…</p>
              ) : null}
              {!errors.workPincode && !workPin.looking && workPin.hint ? (
                <p className="mt-1.5 text-xs text-slate-500">{workPin.hint}</p>
              ) : null}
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
        ) : step === 4 ? (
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
            {isBusinessLoan ? (
              <>
                <DocUploadCard
                  title="ITR 1"
                  hint="PDF, JPEG or PNG, up to 10 MB."
                  required
                  files={itr1}
                  accept={APPLY_DOC_ACCEPT}
                  error={errors.itr1}
                  password={itrPass1}
                  onPasswordChange={setItrPass1}
                  onChange={(files) => {
                    setItr1(files.slice(0, 1));
                    clearError("itr1");
                  }}
                />
                <DocUploadCard
                  title="ITR 2"
                  hint="PDF, JPEG or PNG, up to 10 MB."
                  optional
                  files={itr2}
                  accept={APPLY_DOC_ACCEPT}
                  error={errors.itr2}
                  password={itrPass2}
                  onPasswordChange={setItrPass2}
                  onChange={(files) => {
                    setItr2(files.slice(0, 1));
                    clearError("itr2");
                  }}
                />
                <DocUploadCard
                  title="ITR 3"
                  hint="PDF, JPEG or PNG, up to 10 MB."
                  optional
                  files={itr3}
                  accept={APPLY_DOC_ACCEPT}
                  error={errors.itr3}
                  password={itrPass3}
                  onPasswordChange={setItrPass3}
                  onChange={(files) => {
                    setItr3(files.slice(0, 1));
                    clearError("itr3");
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
                  title="Salary slip 1"
                  hint="PDF, JPEG or PNG, up to 10 MB."
                  required
                  files={salarySlip1}
                  accept={APPLY_DOC_ACCEPT}
                  error={errors.salarySlip1}
                  password={salaryPass1}
                  onPasswordChange={setSalaryPass1}
                  onChange={(files) => {
                    setSalarySlip1(files.slice(0, 1));
                    clearError("salarySlip1");
                  }}
                />
                <DocUploadCard
                  title="Salary slip 2"
                  hint="PDF, JPEG or PNG, up to 10 MB."
                  optional
                  files={salarySlip2}
                  accept={APPLY_DOC_ACCEPT}
                  error={errors.salarySlip2}
                  password={salaryPass2}
                  onPasswordChange={setSalaryPass2}
                  onChange={(files) => {
                    setSalarySlip2(files.slice(0, 1));
                    clearError("salarySlip2");
                  }}
                />
                <DocUploadCard
                  title="Salary slip 3"
                  hint="PDF, JPEG or PNG, up to 10 MB."
                  optional
                  files={salarySlip3}
                  accept={APPLY_DOC_ACCEPT}
                  error={errors.salarySlip3}
                  password={salaryPass3}
                  onPasswordChange={setSalaryPass3}
                  onChange={(files) => {
                    setSalarySlip3(files.slice(0, 1));
                    clearError("salarySlip3");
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
              <ReviewBlock
                title={isBusinessLoan ? "Loan and business" : "Loan and salary"}
                onChange={() => goTo(0)}
                rows={
                  isBusinessLoan
                    ? [
                        { label: "Required Loan Amount", value: loanAmount ? `₹${Number(loanAmount).toLocaleString("en-IN")}` : "—" },
                        {
                          label: "Business registration",
                          value: BUSINESS_REGISTRATION.find((option) => option.value === businessRegistration)?.label ?? "—",
                        },
                        { label: "Yearly turnover", value: yearlyTurnover || "—" },
                        { label: "Business Vintage ( Business Age )", value: businessVintage || "—" },
                      ]
                    : [
                        { label: "Required Loan Amount", value: loanAmount ? `₹${Number(loanAmount).toLocaleString("en-IN")}` : "—" },
                        { label: "Net monthly salary", value: netSalary ? `₹${Number(netSalary).toLocaleString("en-IN")}` : "—" },
                        { label: "Salary Transfer Mode", value: transferMode ? TRANSFER_LABEL[transferMode] : "—" },
                      ]
                }
              />
              <ReviewBlock
                title="Customer"
                onChange={() => goTo(1)}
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
                onChange={() => goTo(2)}
                rows={[
                  { label: "Current home address", value: homeAddress.trim() || "—" },
                  { label: "City", value: city.trim() || "—" },
                  { label: "Pincode", value: pincode || "—" },
                  { label: "State", value: state || "—" },
                  { label: "House", value: houseType === "owned" ? "Owned" : houseType === "rented" ? "Rented" : "—" },
                ]}
              />
              <ReviewBlock
                title={isBusinessLoan ? "Business" : "Work"}
                onChange={() => goTo(3)}
                rows={
                  isBusinessLoan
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
              <ReviewBlock title="Documents" onChange={() => goTo(4)}>
                <div className="flex flex-wrap gap-2">
                  <DocChip label="PAN card" file={panDoc[0]} />
                  <DocChip label="Aadhaar card (front)" file={aadhaarDoc[0]} />
                  <DocChip label="Aadhaar card (back)" file={aadhaarDoc[1]} />
                  <DocChip label="Photo" file={photoDoc[0]} />
                  {isBusinessLoan ? (
                    <>
                      <DocChip label="ITR 1" file={itr1[0]} />
                      <DocChip label="ITR 2" file={itr2[0]} />
                      <DocChip label="ITR 3" file={itr3[0]} />
                      <DocChip label="GST/MSME certificate" file={gstCert[0]} />
                    </>
                  ) : (
                    <>
                      <DocChip label="Salary slip 1" file={salarySlip1[0]} />
                      <DocChip label="Salary slip 2" file={salarySlip2[0]} />
                      <DocChip label="Salary slip 3" file={salarySlip3[0]} />
                    </>
                  )}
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

        {isLast ? null : (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
          <button type="button" className={ADMIN_BTN_SECONDARY} disabled={step === 0} onClick={() => goTo(step - 1)}>
            Back
          </button>
          <button type="button" className={ADMIN_BTN_PRIMARY} onClick={goNext}>
            Save and go on
            <span aria-hidden>→</span>
          </button>
        </div>
        )}
      </div>
    </div>
  );
}
