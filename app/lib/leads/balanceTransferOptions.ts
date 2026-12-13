import { validateLeadPincode } from "./leadForm.ts";

/** Dropdowns and reject rules for the public and partner Balance Transfer forms. */
export const BT_LOAN_TYPES = ["Home Loan", "Loan Against Property (LAP)"] as const;
export const BT_OTHER_BANK = "Other Bank / NBFC";
export const BT_BANKS = [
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
export const BT_BALANCES = [
  "Below ₹15 Lakh",
  "₹15–25 Lakh",
  "₹25–50 Lakh",
  "₹50 Lakh–₹1 Crore",
  "Above ₹1 Crore",
] as const;
export const BT_RATES = ["Below 9%", "9–9.75%", "9.75–10.50%", "10.50–12%", "Above 12%", "Not Sure"] as const;
export const BT_TOPUPS = ["No, Only Rate Reduction", "Yes, ₹5–10 Lakh", "Yes, ₹10–25 Lakh", "Yes, Above ₹25 Lakh"] as const;
export const BT_EMI_DURATIONS = ["Less than 12 Months", "12–24 Months", "2–5 Years", "More than 5 Years"] as const;
export const BT_EMI_TRACKS = [
  "All EMIs Paid on Time (0 Bounces)",
  "1 Late Payment / Bounce",
  "2 or More Late Payments / Bounces",
] as const;
export const BT_EMPLOYMENT = [
  "Salaried (Bank Account Transfer)",
  "Salaried (Cash / Cheque)",
  "Self-Employed / Business",
] as const;
export const BT_INCOMES = ["Below ₹35,000", "₹35,000–₹60,000", "₹60,000–₹1 Lakh", "Above ₹1 Lakh"] as const;

/** Same shape the Nest lead API accepts for a typed "other bank" name. */
export const BT_OTHER_BANK_NAME = /^[A-Za-z0-9][A-Za-z0-9 .&/'()-]{1,79}$/;

const MINIMUM_RULES = {
  balance: { value: "Below ₹15 Lakh", message: "Minimum remaining loan balance is ₹15 lakh." },
  emiDuration: { value: "Less than 12 Months", message: "At least 12 months of EMIs must already be paid." },
  emiTrack: {
    value: "2 or More Late Payments / Bounces",
    message: "2 or more late payments or bounces do not meet the minimum eligibility.",
  },
  income: { value: "Below ₹35,000", message: "Minimum monthly income is ₹35,000." },
} as const;

const QUALIFIED_BALANCES = new Set(["₹15–25 Lakh", "₹25–50 Lakh", "₹50 Lakh–₹1 Crore", "Above ₹1 Crore"]);
const QUALIFIED_EMI_DURATIONS = new Set(["12–24 Months", "2–5 Years", "More than 5 Years"]);
const QUALIFIED_INCOMES = new Set(["₹35,000–₹60,000", "₹60,000–₹1 Lakh", "Above ₹1 Lakh"]);

export type BtMinimumKey = keyof typeof MINIMUM_RULES;

export function balanceTransferMinimumError(key: BtMinimumKey, value: string): string | undefined {
  const rule = MINIMUM_RULES[key];
  if (value !== rule.value) return undefined;
  return rule.message;
}

function listed(options: readonly string[], value: string, emptyMessage: string): string | undefined {
  if (!options.some((option) => option === value)) return emptyMessage;
  return undefined;
}

export function balanceTransferOtherBankError(bank: string, otherBank: string): string | undefined {
  if (bank !== BT_OTHER_BANK) return undefined;
  const name = otherBank.trim();
  if (name === BT_OTHER_BANK || !BT_OTHER_BANK_NAME.test(name)) return "Enter the bank or NBFC name.";
  return undefined;
}

export function balanceTransferPincodeError(raw: string): string | undefined {
  if (!raw.trim()) return "Enter the 6-digit property pincode.";
  return validateLeadPincode(raw);
}

export type BtLoanInput = {
  loanType: string;
  bank: string;
  otherBank: string;
  balance: string;
  rate: string;
  topup: string;
};

export function balanceTransferLoanErrors(input: BtLoanInput): Partial<Record<keyof BtLoanInput, string>> {
  const next: Partial<Record<keyof BtLoanInput, string>> = {};
  const loanType = listed(BT_LOAN_TYPES, input.loanType, "Select your existing loan type.");
  if (loanType) next.loanType = loanType;
  const bank = listed(BT_BANKS, input.bank, "Select your current bank or NBFC.");
  if (bank) next.bank = bank;
  const otherBank = balanceTransferOtherBankError(input.bank, input.otherBank);
  if (otherBank) next.otherBank = otherBank;
  const balance = listed(BT_BALANCES, input.balance, "Select the outstanding loan amount.");
  if (balance) next.balance = balance;
  else {
    const blocked = balanceTransferMinimumError("balance", input.balance);
    if (blocked) next.balance = blocked;
  }
  const rate = listed(BT_RATES, input.rate, "Select the current interest rate.");
  if (rate) next.rate = rate;
  const topup = listed(BT_TOPUPS, input.topup, "Select your top-up requirement.");
  if (topup) next.topup = topup;
  return next;
}

export type BtEligibilityInput = {
  emiDuration: string;
  emiTrack: string;
  employment: string;
  income: string;
  pincode: string;
};

export function balanceTransferEligibilityErrors(
  input: BtEligibilityInput,
): Partial<Record<keyof BtEligibilityInput, string>> {
  const next: Partial<Record<keyof BtEligibilityInput, string>> = {};
  const emiDuration = listed(BT_EMI_DURATIONS, input.emiDuration, "Select how long you have been paying the EMI.");
  if (emiDuration) next.emiDuration = emiDuration;
  else {
    const blocked = balanceTransferMinimumError("emiDuration", input.emiDuration);
    if (blocked) next.emiDuration = blocked;
  }
  const emiTrack = listed(BT_EMI_TRACKS, input.emiTrack, "Select your EMI payment track.");
  if (emiTrack) next.emiTrack = emiTrack;
  else {
    const blocked = balanceTransferMinimumError("emiTrack", input.emiTrack);
    if (blocked) next.emiTrack = blocked;
  }
  const employment = listed(BT_EMPLOYMENT, input.employment, "Select your employment type.");
  if (employment) next.employment = employment;
  const income = listed(BT_INCOMES, input.income, "Select your monthly income.");
  if (income) next.income = income;
  else {
    const blocked = balanceTransferMinimumError("income", input.income);
    if (blocked) next.income = blocked;
  }
  const pincode = balanceTransferPincodeError(input.pincode);
  if (pincode) next.pincode = pincode;
  return next;
}

/** Meta Lead only when every qualified rule passes, including 0 bounces. */
export function isQualifiedBalanceTransfer(input: {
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

export function balanceTransferBankLabel(bank: string, otherBank: string): string {
  if (bank === BT_OTHER_BANK) return otherBank.trim();
  return bank;
}
