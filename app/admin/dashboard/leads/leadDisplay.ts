import type { AdminLeadRow } from "@/app/lib/admin/fetchLeads";
import { formatIpLocationDisplay } from "@/app/lib/admin/formatIpLocation";
import { balanceTransferDetailRows, balanceTransferDetailValue } from "@/app/lib/leads/balanceTransferDetails";
import {
  cibilBandLabel,
  creditCardKindLabel,
  employmentTypeLabel,
  vehicleCategoryLabel,
  insuranceTypeLabel,
  loanAmountLabel,
} from "@/app/lib/leads/leadForm";

export const DEFAULT_LOAN_AMOUNT = 1_00_000;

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
  "email",
  "pan",
  "dob",
  "category",
  "status",
  "lead_source",
  "partner_name",
  "otp_verified",
  "consent_accepted",
  "required_amount",
  "employment_type",
  "net_monthly_income",
  "transfer_mode",
  "cibil_band",
  "credit_card_kind",
  "fd_amount",
  "loan_purpose",
  "vehicle_category",
  "car_details",
  "car_ownership",
  "car_year",
  "vehicle_rc",
  "existing_car_loan",
  "pending_car_loan",
  "has_existing_emi",
  "total_monthly_emi",
  "business_registration",
  "yearly_turnover",
  "business_vintage",
  "business_type",
  "business_place",
  "home_address",
  "city",
  "state",
  "pincode",
  "house_type",
  "company_name",
  "company_address",
  "work_city",
  "work_pincode",
  "work_state",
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

/** True when the view modal should render this field (skip null / empty / "—"). */
export function hasLeadViewValue(
  key: string,
  row: AdminLeadRow | null | undefined,
): boolean {
  if (!row) return false;
  if (key === "notes") {
    return balanceTransferDetailRows(row).some((item) => {
      if (item.label === "Indicative savings") return false;
      const value = String(item.value ?? "").trim();
      return Boolean(value && value !== "—");
    });
  }
  if (key === "ip" || key === "ip_location") {
    const ip = String(row.ip ?? "").trim();
    const loc = String(row.ip_location ?? "").trim();
    return Boolean(ip || loc);
  }
  if (key === "lead_source") {
    return Boolean(String(row.lead_source ?? "").trim());
  }
  if (key === "otp_verified" || key === "consent_accepted" || key === "is_active") {
    const value = row[key];
    return value !== null && value !== undefined && value !== "";
  }
  const value = row[key];
  if (value === null || value === undefined) return false;
  if (typeof value === "string" && value.trim() === "") return false;
  if (typeof value === "number" && !Number.isFinite(value)) return false;
  // Defer to formatValue so masked empties / N/A stay hidden.
  const formatted = formatValue(key, value, row);
  return Boolean(formatted && formatted !== "—" && formatted !== "N/A");
}

/** Keys shown in the lead details modal for this product. */
export function viewFieldKeysForCategory(
  category: unknown,
  row?: AdminLeadRow | null,
): string[] {
  const cat = String(category ?? "")
    .trim()
    .toLowerCase()
    .replace(/-/g, "_");
  const isLoan = /_loan$/.test(cat) || cat === "loan_against_car";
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
  let next = keys;
  if (cat === "balance_transfer_topup") {
    const withoutPan = keys.filter((key) => key !== "pan" && key !== "pincode");
    if (!withoutPan.includes("email")) withoutPan.splice(1, 0, "email");
    if (!withoutPan.includes("notes")) withoutPan.push("notes");
    next = withoutPan;
  }
  if (!row) return next;
  return next.filter((key) => hasLeadViewValue(key, row));
}

export const FIELD_LABELS: Record<string, string> = {
  id: "ID",
  user_id: "User ID",
  pan: "PAN",
  mobile_number: "Phone",
  full_name: "Name",
  email: "Email",
  dob: "Date of birth",
  pincode: "Current Residence Pincode",
  required_amount: "Loan amount",
  employment_type: "Employment type",
  net_monthly_income: "Net monthly income",
  transfer_mode: "Salary transfer mode",
  cibil_band: "CIBIL score",
  credit_card_kind: "Card type",
  fd_amount: "FD amount",
  loan_purpose: "Purpose of the loan",
  vehicle_category: "Vehicle category",
  car_details: "Car model",
  car_ownership: "Car ownership",
  car_year: "Car manufacturing year",
  vehicle_rc: "Vehicle RC",
  existing_car_loan: "Existing car loan",
  pending_car_loan: "Pending car loan",
  has_existing_emi: "Existing loan EMI",
  total_monthly_emi: "Total monthly EMI",
  business_registration: "Business registration",
  yearly_turnover: "Yearly turnover",
  business_vintage: "Business vintage",
  business_type: "Business type",
  business_place: "Business place",
  home_address: "Home address",
  city: "City",
  state: "State",
  house_type: "House",
  company_name: "Company / business name",
  company_address: "Company / business address",
  work_city: "Work city",
  work_pincode: "Work pincode",
  work_state: "Work state",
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

export type LeadDocumentMeta = {
  field: string;
  index: number;
  label: string;
  name: string;
  size?: number;
  contentType?: string;
};

export function leadDocuments(row: AdminLeadRow | null | undefined): LeadDocumentMeta[] {
  const raw = row?.documents;
  if (!Array.isArray(raw)) return [];
  const out: LeadDocumentMeta[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const doc = item as Record<string, unknown>;
    const field = String(doc.field ?? "").trim();
    const name = String(doc.name ?? "").trim();
    const index = Number(doc.index);
    if (!field || !name || !Number.isInteger(index) || index < 0) continue;
    out.push({
      field,
      index,
      label: String(doc.label ?? field),
      name,
      size: Number(doc.size) || 0,
      contentType: String(doc.contentType ?? ""),
    });
  }
  return out;
}

export function leadDocumentDownloadUrl(leadId: string, doc: Pick<LeadDocumentMeta, "field" | "index">): string {
  const qs = new URLSearchParams({ field: doc.field, index: String(doc.index) });
  return `/api/admin/leads/${encodeURIComponent(leadId)}/documents?${qs}`;
}

export function categoryLabel(value: unknown): string {
  const v = String(value ?? "");
  if (v === "vehicle_loan" || v === "car_loan") return "Vehicle Loan";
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
  if (key === "pending_car_loan") {
    if (value == null || value === "") return "—";
    const n = Number(value);
    if (Number.isFinite(n)) return formatCurrencyInr(n);
    return String(value);
  }
  if (key === "transfer_mode") {
    const v = String(value ?? "").trim().toLowerCase();
    if (v === "account") return "Account";
    if (v === "cash") return "Cash";
    if (v === "cheque") return "Cheque";
    return value == null || value === "" ? "—" : String(value);
  }
  if (key === "house_type" || key === "business_place" || key === "car_ownership") {
    const v = String(value ?? "").trim().toLowerCase();
    if (!v) return "—";
    return v.charAt(0).toUpperCase() + v.slice(1);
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
