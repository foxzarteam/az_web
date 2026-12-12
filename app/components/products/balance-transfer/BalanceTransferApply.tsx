"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import SuccessPopup from "@/app/components/shared/SuccessPopup";
import TermsAgreementCheckbox, { LeadCreditDisclaimer } from "@/app/components/shared/TermsAgreementCheckbox";
import CheckApplicationStatusLink from "@/app/components/leads/CheckApplicationStatusLink";
import { customerLogin } from "@/app/lib/customer/authApi";
import { stashApplyThanks } from "@/app/lib/customer/applyThanks";
import { applyLead, isExistingApplicationError, leadIdFromResponse } from "@/app/lib/leads/leadApi";
import { SERVICE_INPUT_CLASS } from "@/app/components/services/servicePageChrome";

const STEPS = ["Loan Details", "Quick Eligibility", "View Savings"] as const;
const STEP_TITLES = ["Loan Details", "Quick Eligibility", "View Savings"] as const;

const LOAN_TYPES = ["Home Loan", "Loan Against Property (LAP)"] as const;

const BANKS = [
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
  "Other Bank / NBFC",
] as const;

const BALANCES = [
  "Below ₹15 Lakh",
  "₹15–25 Lakh",
  "₹25–50 Lakh",
  "₹50 Lakh–₹1 Crore",
  "Above ₹1 Crore",
] as const;

const RATES = ["Below 9%", "9–9.75%", "9.75–10.50%", "10.50–12%", "Above 12%", "Not Sure"] as const;

function savingsLine(amount: string, extra: string): string {
  return `Congratulations! 🎉 You get an estimated Interest Savings Potential: ${amount} ${extra}`;
}

const SAVINGS_BY_BALANCE: Record<string, { headline: string; detail: string }> = {
  "₹15–25 Lakh": {
    headline: savingsLine("Up to ₹2.5 Lakh – ₹4.5 Lakh*", "+ Top-Up Eligibility"),
    detail: "",
  },
  "₹25–50 Lakh": {
    headline: savingsLine("Up to ₹4.5 Lakh – ₹9.0 Lakh*", "+ Top-Up Eligibility"),
    detail: "",
  },
  "₹50 Lakh–₹1 Crore": {
    headline: savingsLine("Up to ₹9.0 Lakh – ₹16.0 Lakh*", "+ Top-Up Eligibility"),
    detail: "",
  },
  "Above ₹1 Crore": {
    headline: savingsLine("₹16.0 Lakh+*", "+ Priority Bank RM Desk"),
    detail: "",
  },
};

const SPECIAL_RATE_CHECK = {
  headline: "Special Rate Check",
  detail: "Verify your mobile to check available Balance Transfer & Top-Up options.",
};

function savingsPreview(balance: string, rate: string): { headline: string; detail: string } {
  if (balance === "Below ₹15 Lakh" || rate === "Below 9%") return SPECIAL_RATE_CHECK;
  return SAVINGS_BY_BALANCE[balance] ?? SPECIAL_RATE_CHECK;
}

const TOPUPS = ["No, Only Rate Reduction", "Yes, ₹5–10 Lakh", "Yes, ₹10–25 Lakh", "Yes, Above ₹25 Lakh"] as const;

const EMI_DURATIONS = ["Less than 12 Months", "12–24 Months", "2–5 Years", "More than 5 Years"] as const;

const EMI_TRACKS = [
  "All EMIs Paid on Time (0 Bounces)",
  "1 Late Payment / Bounce",
  "2 or More Late Payments / Bounces",
] as const;

const EMPLOYMENT = [
  "Salaried (Bank Account Transfer)",
  "Salaried (Cash / Cheque)",
  "Self-Employed / Business",
] as const;

const INCOMES = ["Below ₹35,000", "₹35,000–₹60,000", "₹60,000–₹1 Lakh", "Above ₹1 Lakh"] as const;

const MINIMUM_RULES: Partial<Record<"balance" | "emiDuration" | "emiTrack" | "income", { value: string; message: string }>> = {
  balance: {
    value: "Below ₹15 Lakh",
    message: "Minimum remaining loan balance is ₹15 lakh.",
  },
  emiDuration: {
    value: "Less than 12 Months",
    message: "At least 12 months of EMIs must already be paid.",
  },
  emiTrack: {
    value: "2 or More Late Payments / Bounces",
    message: "2 or more late payments or bounces do not meet the minimum eligibility.",
  },
  income: {
    value: "Below ₹35,000",
    message: "Minimum monthly income is ₹35,000.",
  },
};

function minimumError(key: keyof typeof MINIMUM_RULES, value: string): string | undefined {
  const rule = MINIMUM_RULES[key];
  if (!rule || value !== rule.value) return undefined;
  return rule.message;
}

const QUALIFIED_BALANCES = new Set(["₹15–25 Lakh", "₹25–50 Lakh", "₹50 Lakh–₹1 Crore", "Above ₹1 Crore"]);
const QUALIFIED_EMI_DURATIONS = new Set(["12–24 Months", "2–5 Years", "More than 5 Years"]);
const QUALIFIED_INCOMES = new Set(["₹35,000–₹60,000", "₹60,000–₹1 Lakh", "Above ₹1 Lakh"]);

/** Meta Lead only when every qualified rule passes, including 0 bounces. */
function isQualifiedBalanceTransfer(input: {
  balance: string;
  emiDuration: string;
  emiTrack: string;
  income: string;
}): boolean {
  return (
    QUALIFIED_BALANCES.has(input.balance) &&
    QUALIFIED_EMI_DURATIONS.has(input.emiDuration) &&
    input.emiTrack === "All EMIs Paid on Time (0 Bounces)" &&
    QUALIFIED_INCOMES.has(input.income)
  );
}

const OTHER_BANK = "Other Bank / NBFC";
const PIN_PATTERN = /^\d{6}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NAME_PATTERN = /^[A-Za-z]+(?: [A-Za-z]+)*$/;

const inputClass = SERVICE_INPUT_CLASS;

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-xs text-red-600">{message}</p>;
}

function SelectField({
  id,
  label,
  value,
  placeholder,
  options,
  error,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  options: readonly string[];
  error?: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-midnight_text dark:text-gray-300">
        {label} <span className="text-red-500">*</span>
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`${inputClass} appearance-none pr-10 ${error ? "border-red-500 focus:ring-red-400" : ""} ${value ? "" : "text-gray-400"}`}
        >
          <option value="">{placeholder}</option>
          {options.map((option) => (
            <option key={option} value={option} className="text-midnight_text">
              {option}
            </option>
          ))}
        </select>
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-400" aria-hidden>
          <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none">
            <path d="M5 7.5 10 12.5 15 7.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
      <FieldError message={error} />
    </div>
  );
}

function BankSelect({
  id,
  value,
  error,
  onChange,
}: {
  id: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const filtered = BANKS.filter((bank) => bank.toLowerCase().includes(query.trim().toLowerCase()));

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-midnight_text dark:text-gray-300">
        Current Bank / NBFC <span className="text-red-500">*</span>
      </label>
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => {
          setOpen((current) => !current);
          setQuery("");
        }}
        className={`${inputClass} flex items-center justify-between gap-3 text-left ${error ? "border-red-500" : ""} ${value ? "" : "text-gray-400"}`}
      >
        <span className="min-w-0 truncate">{value || "Select Your Current Bank / NBFC"}</span>
        <svg viewBox="0 0 20 20" className="h-4 w-4 shrink-0 text-gray-400" fill="none" aria-hidden>
          <path d="M5 7.5 10 12.5 15 7.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open ? (
        <div className="absolute left-0 right-0 top-full z-30 mt-1 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl dark:border-dark_border dark:bg-darklight">
          <div className="border-b border-gray-100 p-2 dark:border-dark_border">
            <input
              type="text"
              value={query}
              autoFocus
              placeholder="Search bank or NBFC"
              onChange={(e) => setQuery(e.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-midnight_text focus:outline-none focus:ring-2 focus:ring-primary/70 dark:border-dark_border dark:bg-darkmode dark:text-white"
            />
          </div>
          <ul id={listId} role="listbox" className="max-h-56 overflow-auto py-1">
            {filtered.length === 0 ? (
              <li className="px-3 py-2 text-sm text-gray-500">No matching bank</li>
            ) : (
              filtered.map((bank) => (
                <li key={bank} role="option" aria-selected={bank === value}>
                  <button
                    type="button"
                    className={`w-full px-3 py-2 text-left text-sm hover:bg-primary/10 ${bank === value ? "bg-primary/10 font-semibold text-primary" : "text-midnight_text dark:text-white"}`}
                    onClick={() => {
                      onChange(bank);
                      setOpen(false);
                      setQuery("");
                    }}
                  >
                    {bank}
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      ) : null}
      <FieldError message={error} />
    </div>
  );
}

function cleanName(raw: string): string {
  return raw.replace(/[^A-Za-z\s]/g, "").replace(/\s+/g, " ").trim();
}

type FormState = {
  loanType: string;
  bank: string;
  otherBank: string;
  balance: string;
  rate: string;
  topup: string;
  emiDuration: string;
  emiTrack: string;
  employment: string;
  income: string;
  pincode: string;
  fullName: string;
  mobile: string;
  email: string;
};

const EMPTY: FormState = {
  loanType: "",
  bank: "",
  otherBank: "",
  balance: "",
  rate: "",
  topup: "",
  emiDuration: "",
  emiTrack: "",
  employment: "",
  income: "",
  pincode: "",
  fullName: "",
  mobile: "",
  email: "",
};

export default function BalanceTransferApply({ aboveForm }: { aboveForm?: ReactNode }) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [values, setValues] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState | "terms", string>>>({});
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [existingAppMessage, setExistingAppMessage] = useState("");

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      const next = { ...current };
      delete next[key];
      if (key === "balance" || key === "emiDuration" || key === "emiTrack" || key === "income") {
        const blocked = minimumError(key, value);
        if (blocked) next[key] = blocked;
      }
      return next;
    });
  }

  function step1Errors(): Partial<Record<keyof FormState, string>> {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (!values.loanType) next.loanType = "Select your existing loan type.";
    if (!values.bank) next.bank = "Select your current bank or NBFC.";
    if (values.bank === OTHER_BANK && values.otherBank.trim().length < 2) {
      next.otherBank = "Enter the bank or NBFC name.";
    }
    if (!values.balance) next.balance = "Select the outstanding loan amount.";
    else {
      const blocked = minimumError("balance", values.balance);
      if (blocked) next.balance = blocked;
    }
    if (!values.rate) next.rate = "Select the current interest rate.";
    if (!values.topup) next.topup = "Select your top-up requirement.";
    return next;
  }

  function step2Errors(): Partial<Record<keyof FormState, string>> {
    const next: Partial<Record<keyof FormState, string>> = {};
    if (!values.emiDuration) next.emiDuration = "Select how long you have been paying the EMI.";
    else {
      const blocked = minimumError("emiDuration", values.emiDuration);
      if (blocked) next.emiDuration = blocked;
    }
    if (!values.emiTrack) next.emiTrack = "Select your EMI payment track.";
    else {
      const blocked = minimumError("emiTrack", values.emiTrack);
      if (blocked) next.emiTrack = blocked;
    }
    if (!values.employment) next.employment = "Select your employment type.";
    if (!values.income) next.income = "Select your monthly income.";
    else {
      const blocked = minimumError("income", values.income);
      if (blocked) next.income = blocked;
    }
    if (!values.pincode) next.pincode = "Enter the 6-digit property pincode.";
    else if (!PIN_PATTERN.test(values.pincode)) next.pincode = "Enter a 6-digit pincode.";
    return next;
  }

  function contactErrors(): Partial<Record<keyof FormState | "terms", string>> {
    const next: Partial<Record<keyof FormState | "terms", string>> = {};
    const name = cleanName(values.fullName);
    if (!name) next.fullName = "Enter your full name.";
    else if (name.length < 3 || !NAME_PATTERN.test(name)) next.fullName = "Enter a name with letters and spaces only (at least 3 characters).";
    if (!values.mobile) next.mobile = "Enter your 10-digit mobile number.";
    else if (!/^[6-9]\d{9}$/.test(values.mobile)) next.mobile = "Enter a 10-digit mobile number starting with 6, 7, 8, or 9. Do not include the country code.";
    const email = values.email.trim();
    if (email && (email.length > 255 || !EMAIL_PATTERN.test(email))) next.email = "Enter a valid email address.";
    if (!termsAccepted) next.terms = "Please agree to the terms and conditions to continue.";
    return next;
  }

  function goNext() {
    const next: Partial<Record<keyof FormState | "terms", string>> =
      step === 1 ? step1Errors() : step === 2 ? step2Errors() : {};
    if (!termsAccepted) next.terms = "Please agree to the terms and conditions to continue.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setFormError("");
    setStep((current) => Math.min(3, current + 1));
  }

  function goBack(target = step - 1) {
    setFormError("");
    setErrors({});
    setStep(Math.max(1, target));
  }

  const bankLabel = values.bank === OTHER_BANK ? values.otherBank.trim() || OTHER_BANK : values.bank;

  async function submit() {
    const next = contactErrors();
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setSubmitting(true);
    setFormError("");
    const name = cleanName(values.fullName);
    const preview = savingsPreview(values.balance, values.rate);
    const qualifiedLead = isQualifiedBalanceTransfer(values);
    const notes = [
      `Existing loan type: ${values.loanType}`,
      `Current bank / NBFC: ${bankLabel}`,
      `Outstanding loan amount: ${values.balance}`,
      `Current interest rate: ${values.rate}`,
      `Top-up requirement: ${values.topup}`,
      `EMI duration: ${values.emiDuration}`,
      `EMI payment track: ${values.emiTrack}`,
      `Employment type: ${values.employment}`,
      `Monthly income: ${values.income}`,
      `Property pincode: ${values.pincode}`,
      `Lead quality: ${qualifiedLead ? "Qualified Lead" : "Manual Review"}`,
      `Indicative savings: ${[preview.headline, preview.detail].filter(Boolean).join(" ")}`,
    ]
      .filter(Boolean)
      .join("\n");
    try {
      const res = await applyLead({
        fullName: name,
        mobileNumber: values.mobile,
        email: values.email.trim() || undefined,
        pincode: values.pincode,
        category: "balance_transfer_topup",
        consentAccepted: true,
        notes,
      });
      if (!res.success) {
        if (isExistingApplicationError(res)) {
          setExistingAppMessage(res.message || "Your application is already in progress.");
        } else {
          setFormError(res.message || "Could not submit application.");
        }
        return;
      }
      const savedId = leadIdFromResponse(res.data);
      if (!savedId) {
        setFormError("Could not submit application.");
        return;
      }
      stashApplyThanks({
        name,
        product: "Balance Transfer & Top-Up",
        leadId: savedId,
        fireMeta: qualifiedLead,
      });
      const login = await customerLogin(values.mobile);
      if (!login.ok) {
        setFormError(login.message || "Application saved. Open Check Status to continue.");
        return;
      }
      router.replace("/customer/dashboard");
    } catch {
      setFormError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const savings = savingsPreview(values.balance, values.rate);

  return (
    <section id="apply" className="scroll-mt-24 bg-white pb-0 pt-16 dark:bg-darkmode md:pt-20">
      <div className="container mx-auto max-w-full px-4 pt-10 sm:px-6 lg:max-w-screen-xl lg:px-8 xl:pt-0">
        <div className="grid grid-cols-1 items-stretch gap-6 sm:gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="order-1 flex min-w-0 w-full flex-col lg:col-span-7 lg:justify-center">
            <div id="apply-form" className="theme-gradient-bg flex w-full min-w-0 scroll-mt-24 flex-col rounded-2xl p-[1px] shadow-xl sm:rounded-3xl">
              <div className="flex min-h-0 min-w-0 flex-1 flex-col rounded-2xl bg-white px-4 py-4 dark:bg-darklight sm:rounded-3xl sm:px-6 sm:py-6 md:px-7 lg:py-7">
                <div className="flex items-center justify-between gap-2">
                  <h1 className="min-w-0 flex-1 text-xl font-semibold leading-snug text-midnight_text dark:text-white sm:text-2xl">
                    Check{" "}
                    <span className="theme-gradient-text font-extrabold">Balance Transfer</span>{" "}
                    &amp; Top-Up Eligibility
                  </h1>
                  {step === 3 ? (
                    <button
                      type="button"
                      onClick={() => goBack()}
                      className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-midnight_text px-3.5 py-1.5 text-xs font-semibold text-white transition hover:opacity-90 sm:px-4 sm:text-sm"
                    >
                      <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" aria-hidden>
                        <path d="M16 10H4M9 5l-5 5 5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      Back
                    </button>
                  ) : null}
                </div>

                <form
                  className="mt-4 flex flex-col gap-4"
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (step < 3) goNext();
                    else void submit();
                  }}
                >
                  <div aria-label={`Step ${step} of 3`}>
                    <div className="flex items-center justify-between gap-3 text-xs font-medium text-gray-600 dark:text-gray-300 sm:text-sm">
                      <span>
                        Step {step} of 3 — {STEP_TITLES[step - 1]}
                      </span>
                      <span className="tabular-nums">{step}/3</span>
                    </div>
                    <div className="mt-2 grid w-full grid-cols-3 gap-1.5" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
                      {STEPS.map((label, index) => {
                        const number = index + 1;
                        const reached = number <= step;
                        return (
                          <button
                            key={label}
                            type="button"
                            disabled={number > step}
                            onClick={() => {
                              if (number < step) goBack(number);
                            }}
                            className={`h-1.5 w-full rounded-full ${reached ? "theme-gradient-bg" : "bg-gray-200 dark:bg-dark_border"}`}
                            aria-label={label}
                          />
                        );
                      })}
                    </div>
                    <div className="mt-2 grid w-full grid-cols-3 gap-2 text-center text-[11px] leading-snug sm:text-xs" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
                      {STEPS.map((label, index) => {
                        const number = index + 1;
                        const className =
                          number === step ? "font-semibold text-primary" : "text-gray-500 dark:text-gray-400";
                        return (
                          <div key={label} className={`min-w-0 ${className}`}>
                            {number < step ? (
                              <button type="button" className={className} onClick={() => goBack(number)}>
                                {label}
                              </button>
                            ) : (
                              label
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {formError ? (
                    <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">{formError}</div>
                  ) : null}

                  {step === 1 ? (
                    <>
                      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                        <SelectField
                          id="bt-loan-type"
                          label="Existing Loan Type"
                          value={values.loanType}
                          placeholder="Select Loan Type"
                          options={LOAN_TYPES}
                          error={errors.loanType}
                          onChange={(value) => setField("loanType", value)}
                        />
                        <BankSelect
                          id="bt-bank"
                          value={values.bank}
                          error={errors.bank}
                          onChange={(value) => {
                            setField("bank", value);
                            if (value !== OTHER_BANK) setField("otherBank", "");
                          }}
                        />
                      </div>
                      {values.bank === OTHER_BANK ? (
                        <div className="flex flex-col gap-1.5">
                          <label htmlFor="bt-other-bank" className="text-sm font-medium text-midnight_text dark:text-gray-300">
                            Enter Bank / NBFC Name <span className="text-red-500">*</span>
                          </label>
                          <input
                            id="bt-other-bank"
                            type="text"
                            value={values.otherBank}
                            placeholder="Enter Bank / NBFC Name"
                            onChange={(e) => setField("otherBank", e.target.value.slice(0, 80))}
                            className={`${inputClass} ${errors.otherBank ? "border-red-500" : ""}`}
                          />
                          <FieldError message={errors.otherBank} />
                        </div>
                      ) : null}
                      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                        <SelectField
                          id="bt-balance"
                          label="Remaining Loan Balance"
                          value={values.balance}
                          placeholder="Select Outstanding Loan Amount"
                          options={BALANCES}
                          error={errors.balance}
                          onChange={(value) => setField("balance", value)}
                        />
                        <SelectField
                          id="bt-rate"
                          label="Current Interest Rate"
                          value={values.rate}
                          placeholder="Select Current Interest Rate"
                          options={RATES}
                          error={errors.rate}
                          onChange={(value) => setField("rate", value)}
                        />
                      </div>
                      <SelectField
                        id="bt-topup"
                        label="Do You Also Need a Top-Up Loan?"
                        value={values.topup}
                        placeholder="Select Your Requirement"
                        options={TOPUPS}
                        error={errors.topup}
                        onChange={(value) => setField("topup", value)}
                      />
                    </>
                  ) : null}

                  {step === 2 ? (
                    <>
                      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                        <SelectField
                          id="bt-emi-duration"
                          label="How Many EMIs Have You Paid So Far?"
                          value={values.emiDuration}
                          placeholder="Select EMIs Paid"
                          options={EMI_DURATIONS}
                          error={errors.emiDuration}
                          onChange={(value) => setField("emiDuration", value)}
                        />
                        <SelectField
                          id="bt-emi-track"
                          label="EMI Payment Track (Last 12 Months)"
                          value={values.emiTrack}
                          placeholder="Select EMI Payment Track"
                          options={EMI_TRACKS}
                          error={errors.emiTrack}
                          onChange={(value) => setField("emiTrack", value)}
                        />
                      </div>
                      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                        <SelectField
                          id="bt-employment"
                          label="Employment type"
                          value={values.employment}
                          placeholder="Select employment type"
                          options={EMPLOYMENT}
                          error={errors.employment}
                          onChange={(value) => setField("employment", value)}
                        />
                        <SelectField
                          id="bt-income"
                          label="Monthly Net Income / Business Profit"
                          value={values.income}
                          placeholder="Select Monthly Income"
                          options={INCOMES}
                          error={errors.income}
                          onChange={(value) => setField("income", value)}
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="bt-pincode" className="text-sm font-medium text-midnight_text dark:text-gray-300">
                          Property Location Pincode <span className="text-red-500">*</span>
                        </label>
                        <input
                          id="bt-pincode"
                          type="text"
                          inputMode="numeric"
                          autoComplete="postal-code"
                          maxLength={6}
                          pattern="[0-9]{6}"
                          value={values.pincode}
                          placeholder="Enter 6-digit Property Pincode"
                          onChange={(e) => setField("pincode", e.target.value.replace(/\D/g, "").slice(0, 6))}
                          className={`${inputClass} ${errors.pincode ? "border-red-500" : ""}`}
                        />
                        <FieldError message={errors.pincode} />
                      </div>
                    </>
                  ) : null}

                  {step === 3 ? (
                    <>
                    <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-4">
                      {savings.headline === SPECIAL_RATE_CHECK.headline ? null : (
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-100">
                          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-white shadow-sm">
                            <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden>
                              <path d="M5 10.4 8.2 13.6 15 6.6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </span>
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-semibold leading-relaxed text-emerald-950 sm:text-base">{savings.headline}</p>
                        {savings.detail ? (
                          <p className="mt-1.5 text-sm font-semibold leading-relaxed text-emerald-950 sm:text-base">{savings.detail}</p>
                        ) : null}
                      </div>
                    </div>
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="bt-name" className="text-sm font-medium text-midnight_text dark:text-gray-300">
                          Full Name <span className="text-red-500">*</span>
                        </label>
                        <input
                          id="bt-name"
                          type="text"
                          autoComplete="name"
                          value={values.fullName}
                          placeholder="Enter Your Full Name"
                          onChange={(e) => setField("fullName", e.target.value.replace(/[^A-Za-z\s]/g, ""))}
                          onBlur={() => setField("fullName", cleanName(values.fullName))}
                          className={`${inputClass} ${errors.fullName ? "border-red-500" : ""}`}
                        />
                        <FieldError message={errors.fullName} />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="bt-mobile" className="text-sm font-medium text-midnight_text dark:text-gray-300">
                          Mobile Number <span className="text-red-500">*</span>
                        </label>
                        <input
                          id="bt-mobile"
                          type="tel"
                          inputMode="numeric"
                          autoComplete="tel"
                          maxLength={10}
                          value={values.mobile}
                          placeholder="Enter 10-digit Mobile Number"
                          onChange={(e) => {
                            const raw = e.target.value;
                            const digits = raw.replace(/\D/g, "");
                            if (raw.includes("+") || digits.length > 10) {
                              setErrors((current) => ({
                                ...current,
                                mobile: "Enter a 10-digit mobile number. Do not include the country code.",
                              }));
                              return;
                            }
                            setField("mobile", digits);
                          }}
                          className={`${inputClass} ${errors.mobile ? "border-red-500" : ""}`}
                        />
                        <FieldError message={errors.mobile} />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="bt-email" className="text-sm font-medium text-midnight_text dark:text-gray-300">
                          Email Address
                        </label>
                        <input
                          id="bt-email"
                          type="email"
                          autoComplete="email"
                          value={values.email}
                          placeholder="Enter Your Email Address (Optional)"
                          onChange={(e) => setField("email", e.target.value)}
                          className={`${inputClass} ${errors.email ? "border-red-500" : ""}`}
                        />
                        <FieldError message={errors.email} />
                      </div>
                    </>
                  ) : null}

                  <TermsAgreementCheckbox
                    id="bt-terms"
                    variant="lead"
                    checked={termsAccepted}
                    onChange={(checked) => {
                      setTermsAccepted(checked);
                      setErrors((current) => {
                        if (!current.terms) return current;
                        const next = { ...current };
                        delete next.terms;
                        return next;
                      });
                    }}
                    textClassName="text-xs leading-snug text-gray-600 dark:text-gray-400 sm:text-sm"
                  />
                  <FieldError message={errors.terms} />

                  {step === 2 ? (
                    <div className="grid w-full grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => goBack()}
                        className="inline-flex min-h-12 w-full items-center justify-center gap-1.5 rounded-full bg-midnight_text px-4 text-sm font-semibold text-white sm:text-base"
                      >
                        <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden>
                          <path d="M16 10H4M9 5l-5 5 5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        Back
                      </button>
                      <button
                        type="submit"
                        className="btn-gradient inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold text-white shadow-md sm:text-base"
                      >
                        Next
                        <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden>
                          <path d="M4 10h12M11 5l5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </button>
                    </div>
                  ) : (
                    <div className="w-full">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="btn-gradient inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold text-white shadow-md disabled:cursor-not-allowed disabled:opacity-70 sm:text-base"
                      >
                        {submitting ? "Submitting…" : step === 1 ? "Continue" : "Check Eligibility"}
                        {!submitting && step < 3 ? (
                          <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden>
                            <path d="M4 10h12M11 5l5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        ) : null}
                      </button>
                    </div>
                  )}
                  <LeadCreditDisclaimer className="text-center text-xs" />
                </form>
              </div>
            </div>
            {aboveForm ? <div className="mt-8 w-full min-w-0 sm:mt-10 lg:hidden">{aboveForm}</div> : null}
          </div>

          <div className="order-2 flex w-full min-w-0 items-center justify-center lg:col-span-5">
            <Image
              src="/images/service/bt.webp?v=2"
              alt="Home loan balance transfer and top-up"
              width={1200}
              height={1500}
              className="block h-auto w-full max-w-[560px] object-contain lg:max-w-none"
              sizes="(max-width: 1024px) 100vw, 560px"
              priority
              unoptimized
            />
          </div>
        </div>
      </div>

      {existingAppMessage ? (
        <SuccessPopup
          message={existingAppMessage}
          variant="warning"
          onClose={() => setExistingAppMessage("")}
          footer={<CheckApplicationStatusLink />}
        />
      ) : null}
    </section>
  );
}
