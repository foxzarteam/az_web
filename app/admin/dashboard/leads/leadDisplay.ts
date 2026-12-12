import type { AdminLeadRow } from "@/app/lib/admin/fetchLeads";
import { formatIpLocationDisplay } from "@/app/lib/admin/formatIpLocation";
import { balanceTransferDetailValue } from "@/app/lib/leads/balanceTransferDetails";
import {
  cibilBandLabel,
  creditCardKindLabel,
  employmentTypeLabel,
  vehicleCategoryLabel,
  insuranceTypeLabel,
  loanAmountLabel,
} from "@/app/lib/leads/leadForm";

export const DEFAULT_LOAN_AMOUNT = 5_00_000;

export const CATEGORIES = [
  { value: "personal_loan", label: "Personal Loan" },
  { value: "home_loan", label: "Home Loan" },
  { value: "vehicle_loan", label: "Vehicle Loan" },
  { value: "business_loan", label: "Business Loan" },
  { value: "insurance", label: "Insurance" },
  { value: "credit_card", label: "Credit Card" },
  { value: "balance_transfer_topup", label: "Balance Transfer & Top-Up" },
] as const;

export const STATUSES = [
  { value: "pending", label: "KYC pending" },
  { value: "kyc_progress", label: "KYC progress" },
  { value: "in_process", label: "Under Review" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
] as const;

export const VIEW_FIELDS = [
  "full_name",
  "mobile_number",
  "pan",
  "category",
  "status",
  "lead_source",
  "otp_verified",
  "consent_accepted",
  "required_amount",
  "employment_type",
  "net_monthly_income",
  "cibil_band",
  "credit_card_kind",
  "fd_amount",
  "vehicle_category",
  "car_details",
  "vehicle_rc",
  "existing_car_loan",
  "has_existing_emi",
  "total_monthly_emi",
  "pincode",
  "ip",
  "is_active",
  "created_at",
  "updated_at",
] as const;

/** Loan-only fields collected on the public loan form — hide for insurance / credit card. */
const LOAN_ONLY_VIEW_FIELDS = new Set([
  "required_amount",
  "employment_type",
  "net_monthly_income",
  "cibil_band",
  "vehicle_category",
  "car_details",
  "vehicle_rc",
  "existing_car_loan",
  "has_existing_emi",
  "total_monthly_emi",
]);

const CREDIT_CARD_ONLY_VIEW_FIELDS = new Set(["credit_card_kind", "fd_amount"]);

/** Keys shown in the lead details modal for this product. */
export function viewFieldKeysForCategory(category: unknown): string[] {
  const cat = String(category ?? "")
    .trim()
    .toLowerCase()
    .replace(/-/g, "_");
  const isLoan = /_loan$/.test(cat);
  const keys: string[] = [];
  for (const raw of VIEW_FIELDS) {
    if (CREDIT_CARD_ONLY_VIEW_FIELDS.has(raw) && cat !== "credit_card") continue;
    if (!isLoan && LOAN_ONLY_VIEW_FIELDS.has(raw)) {
      if (raw === "required_amount" && cat === "insurance") keys.push("ins_type");
      if (
        cat === "credit_card" &&
        (raw === "cibil_band" ||
          raw === "employment_type" ||
          raw === "net_monthly_income" ||
          raw === "has_existing_emi" ||
          raw === "total_monthly_emi")
      ) {
        keys.push(raw);
      }
      continue;
    }
    keys.push(raw);
  }
  if (cat === "balance_transfer_topup") {
    const withoutPan = keys.filter((key) => key !== "pan" && key !== "pincode");
    if (!withoutPan.includes("email")) withoutPan.splice(1, 0, "email");
    if (!withoutPan.includes("notes")) withoutPan.push("notes");
    return withoutPan;
  }
  return keys;
}

export const FIELD_LABELS: Record<string, string> = {
  id: "ID",
  user_id: "User ID",
  pan: "PAN",
  mobile_number: "Phone",
  full_name: "Name",
  email: "Email",
  pincode: "Current Residence Pincode",
  required_amount: "Loan amount",
  employment_type: "Employment type",
  net_monthly_income: "Net monthly income",
  cibil_band: "CIBIL score",
  credit_card_kind: "Card type",
  fd_amount: "FD amount",
  vehicle_category: "Vehicle category",
  car_details: "Car model",
  vehicle_rc: "Vehicle RC",
  existing_car_loan: "Existing car loan",
  has_existing_emi: "Existing loan EMI",
  total_monthly_emi: "Total monthly EMI",
  ip: "Location",
  ip_location: "Location",
  loan_amt: "Loan amount range (legacy)",
  ins_type: "Insurance type",
  category: "Product",
  status: "Status",
  lead_source: "Source",
  partner_name: "Partner",
  otp_verified: "Verified",
  consent_accepted: "Consent",
  notes: "Notes",
  is_active: "Active",
  created_at: "Created",
  updated_at: "Updated",
};

export function categoryLabel(value: unknown): string {
  const v = String(value ?? "");
  if (v === "car_loan" || v === "vehicle_loan") return "Vehicle Loan";
  const found = CATEGORIES.find((c) => c.value === v)?.label;
  if (found) return found;
  return v ? v.replace(/_/g, " ") : "—";
}

export function formatCurrencyInr(value: unknown): string {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return "—";
  return `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
}

/** Admin: City, Region, Country (x.x.x.x) — location first, IP in brackets. */
export function formatIpLocationCell(row: Pick<AdminLeadRow, "ip" | "ip_location"> | AdminLeadRow): string {
  return formatIpLocationDisplay(
    row.ip as string | null | undefined,
    row.ip_location as string | null | undefined,
  );
}

export function formatValue(key: string, value: unknown, row?: AdminLeadRow): string {
  if (key === "ip" || key === "ip_location") {
    if (row) return formatIpLocationCell(row);
    if (value == null || value === "") return "—";
    return String(value);
  }
  if (key === "otp_verified" || key === "consent_accepted") {
    return value === true || value === 1 || value === "true" ? "Yes" : "No";
  }
  if (key === "required_amount") {
    if (value == null || value === "") return "—";
    return formatCurrencyInr(value);
  }
  if (key === "net_monthly_income" || key === "total_monthly_emi") {
    if (value == null || value === "") return "N/A";
    return formatCurrencyInr(value);
  }
  if (key === "employment_type") {
    if (value == null || String(value).trim() === "") return "N/A";
    const label = employmentTypeLabel(value, row?.category);
    return label === "—" ? "N/A" : label;
  }
  if (key === "cibil_band") {
    if (value == null || String(value).trim() === "") return "N/A";
    const label = cibilBandLabel(value);
    return label === "—" ? "N/A" : label;
  }
  if (key === "credit_card_kind") {
    const label = creditCardKindLabel(value);
    return label === "—" ? "N/A" : label;
  }
  if (key === "fd_amount") {
    if (value == null || value === "") return "N/A";
    return formatCurrencyInr(value);
  }
  if (key === "vehicle_category") {
    if (value == null || String(value).trim() === "") return "N/A";
    const label = vehicleCategoryLabel(value);
    return label === "—" ? "N/A" : label;
  }
  if (key === "existing_car_loan" || key === "has_existing_emi") {
    if (value === true || value === "true" || value === 1) return "Yes";
    if (value === false || value === "false" || value === 0) return "No";
    return "N/A";
  }
  if (value == null || value === "") return "—";
  if (key === "category") return categoryLabel(value);
  if (key === "loan_amt") return loanAmountLabel(String(value));
  if (key === "ins_type") return insuranceTypeLabel(String(value));
  if (key === "status") return statusLabel(value);
  if (typeof value === "boolean") return value ? "Yes" : "No";
  const s = String(value);
  if (/^\d{4}-\d{2}-\d{2}T/.test(s)) {
    const d = new Date(s);
    if (!Number.isNaN(d.getTime())) {
      return d.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
    }
  }
  return s;
}

export function isOtpVerified(row: AdminLeadRow): boolean {
  return row.otp_verified === true || row.otp_verified === 1 || row.otp_verified === "true";
}

export function isConsentAccepted(row: AdminLeadRow): boolean {
  return (
    row.consent_accepted === true ||
    row.consent_accepted === 1 ||
    row.consent_accepted === "true"
  );
}

/** Capsule colors for lead status (view modal / badges). */
export function statusCapsuleClass(status: unknown): string {
  const s = String(status ?? "")
    .trim()
    .toLowerCase();
  const base = "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize";
  if (s === "approved") {
    return `${base} bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300`;
  }
  if (s === "rejected") {
    return `${base} bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-300`;
  }
  if (s === "in_process") {
    return `${base} bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300`;
  }
  if (s === "kyc_progress") {
    return `${base} bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300`;
  }
  // pending + unknown
  return `${base} bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300`;
}

export function statusLabel(status: unknown): string {
  const s = String(status ?? "").trim().toLowerCase();
  if (!s) return "—";
  if (s === "action_required") return "KYC pending";
  const found = STATUSES.find((x) => x.value === s)?.label;
  return found ?? s.replace(/_/g, " ");
}

export function cellText(row: AdminLeadRow, key: "full_name" | "mobile_number" | "category"): string {
  if (key === "category") return categoryLabel(row[key]);
  const v = row[key];
  if (v == null || v === "") return "—";
  return String(v);
}

export function amountOrInsuranceText(row: AdminLeadRow): string {
  const category = String(row.category ?? "")
    .trim()
    .toLowerCase()
    .replace(/-/g, "_");
  if (category === "insurance") {
    return row.ins_type ? insuranceTypeLabel(String(row.ins_type)) : "—";
  }
  if (category === "balance_transfer_topup") {
    return balanceTransferDetailValue(row, "Existing loan type") || "—";
  }
  if (category === "credit_card") {
    const kind = String(row.credit_card_kind ?? row.creditCardKind ?? "").trim().toLowerCase();
    if (kind === "fd") return "FD";
    if (kind === "normal") return "Normal";
    if (row.fd_amount != null && row.fd_amount !== "") return "FD";
    return "—";
  }
  if (category.endsWith("_loan")) {
    if (row.required_amount != null && row.required_amount !== "") {
      return formatCurrencyInr(row.required_amount);
    }
    if (row.loan_amt) return loanAmountLabel(String(row.loan_amt));
    return "—";
  }
  if (row.required_amount != null && row.required_amount !== "") {
    return formatCurrencyInr(row.required_amount);
  }
  if (row.loan_amt) return loanAmountLabel(String(row.loan_amt));
  if (row.ins_type) return insuranceTypeLabel(String(row.ins_type));
  return "—";
}
