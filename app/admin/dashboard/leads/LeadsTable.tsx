"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { AdminLeadRow } from "@/app/lib/admin/fetchLeads";
import CrmDataTable, { type CrmColumn } from "@/app/components/shared/crm/DataTable";
import AdminModal from "@/app/components/shared/crm/AppModal";
import SuccessPopup from "@/app/components/shared/SuccessPopup";
import { toPublicClientError } from "@/app/lib/publicClientError";
import { useServiceCards } from "@/app/components/providers/ServiceCardsProvider";
import { mapServiceToCategory } from "@/app/lib/leads/leadApi";
import { effectiveLoanAmountBounds } from "@/app/lib/leads/loanAmountLimits";
import { balanceTransferDetailRows } from "@/app/lib/leads/balanceTransferDetails";
import { productHrefToSlug } from "@/app/lib/services/allowedProducts";
import {
  ADMIN_BTN_DANGER,
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_ERROR,
  ADMIN_INPUT,
} from "@/app/components/shared/crm/ui";
import { LeadCreditDisclaimer } from "@/app/components/shared/TermsAgreementCheckbox";
import LeadFormFields from "./LeadFormFields";
import AddLeadProductPicker, { type AddLeadProduct } from "./AddLeadProductPicker";
import { buildLeadColumns } from "./leadColumns";
import { downloadLeadsWorkbook } from "./leadsWorkbook";
import {
  leadDocumentDownloadUrl,
  leadDocuments,
  viewFieldKeysForCategory,
  FIELD_LABELS,
  categoryLabel,
  cellText,
  formatValue,
  isConsentAccepted,
  isOtpVerified,
  STATUSES,
  statusCapsuleClass,
  statusLabel,
  type LeadDocumentMeta,
} from "./leadDisplay";
import {
  type EditForm,
  type FieldErrors,
  emptyCreateForm,
  leadToEditForm,
  validateLeadForm,
  buildLeadPayload,
  leadIneligibleMessage,
} from "./leadEditForm";
import LeadEditDocuments, {
  buildEditDocumentsForm,
  emptyEditDocFiles,
  emptyEditDocPasswords,
  hasPendingDocUploads,
  validateEditDocFiles,
  type EditDocField,
  type EditDocFiles,
  type EditDocPasswords,
} from "./LeadEditDocuments";
import { isVehicleLoanCategory } from "@/app/lib/leads/leadForm";

export default function LeadsTable({
  initialLeads,
  readOnly = false,
  canEdit = false,
  showWhatsapp = false,
  canApprove = false,
  canDelete = false,
}: {
  initialLeads: AdminLeadRow[];
  /** Locks status dropdown (partners) and admin-only toolbar actions like export/PAN reveal. */
  readOnly?: boolean;
  canEdit?: boolean;
  showWhatsapp?: boolean;
  canApprove?: boolean;
  canDelete?: boolean;
}) {
  const router = useRouter();
  const serviceCards = useServiceCards();
  const [leads, setLeads] = useState(initialLeads);
  const [viewLead, setViewLead] = useState<AdminLeadRow | null>(null);
  const [editLead, setEditLead] = useState<AdminLeadRow | null>(null);
  const [deleteLead, setDeleteLead] = useState<AdminLeadRow | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [createStep, setCreateStep] = useState<"pick" | "form">("pick");
  const [editForm, setEditForm] = useState<EditForm | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [ineligibleMessage, setIneligibleMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [revealingPan, setRevealingPan] = useState(false);
  const [viewPanFull, setViewPanFull] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [exportStatus, setExportStatus] = useState<string>("all");
  const [statusSavingId, setStatusSavingId] = useState<string | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [editDocs, setEditDocs] = useState<LeadDocumentMeta[]>([]);
  const [editDocFiles, setEditDocFiles] = useState<EditDocFiles>(emptyEditDocFiles);
  const [editDocPasswords, setEditDocPasswords] = useState<EditDocPasswords>(emptyEditDocPasswords);

  useEffect(() => {
    setLeads(initialLeads);
  }, [initialLeads]);

  const closeModals = useCallback(() => {
    setViewLead(null);
    setEditLead(null);
    setDeleteLead(null);
    setCreateOpen(false);
    setCreateStep("pick");
    setEditForm(null);
    setEditDocs([]);
    setEditDocFiles(emptyEditDocFiles());
    setEditDocPasswords(emptyEditDocPasswords());
    setError(null);
    setFieldErrors({});
    setViewPanFull(null);
    setRevealingPan(false);
  }, []);

  const clearFieldError = useCallback((key: keyof FieldErrors) => {
    setFieldErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  }, []);

  const amountBounds = useCallback(
    (category: string) => {
      const card = serviceCards.find(
        (item) => mapServiceToCategory(productHrefToSlug(item.href)) === category,
      );
      if (card?.limitStart == null || card.limitEnd == null || card.limitEnd < card.limitStart) {
        const limits = effectiveLoanAmountBounds(category);
        return { amountMin: limits.min, amountMax: limits.max };
      }
      const limits = effectiveLoanAmountBounds(category, { min: card.limitStart, max: card.limitEnd });
      return { amountMin: limits.min, amountMax: limits.max };
    },
    [serviceCards],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModals();
    };
    if (viewLead || editLead || deleteLead || createOpen) {
      document.addEventListener("keydown", onKey);
      return () => document.removeEventListener("keydown", onKey);
    }
  }, [viewLead, editLead, deleteLead, createOpen, closeModals]);

  function openCreate() {
    router.push(readOnly ? "/partner/dashboard/products" : "/admin/dashboard/products");
  }

  function chooseCreateProduct(product: AddLeadProduct) {
    const base = emptyCreateForm();
    setEditForm({
      ...base,
      category: product,
      insType: product === "insurance" ? "" : base.insType,
    });
    setCreateStep("form");
    setError(null);
    setFieldErrors({});
  }

  function backToProductPick() {
    setCreateStep("pick");
    setEditForm(null);
    setError(null);
    setFieldErrors({});
  }

  function openEdit(lead: AdminLeadRow) {
    setEditLead(lead);
    setEditForm(leadToEditForm(lead));
    setEditDocs(leadDocuments(lead));
    setEditDocFiles(emptyEditDocFiles());
    setEditDocPasswords(emptyEditDocPasswords());
    setError(null);
    setFieldErrors({});
    setViewPanFull(null);
  }

  function setEditDocFieldFiles(field: EditDocField, next: File[]) {
    setEditDocFiles((prev) => ({ ...prev, [field]: next }));
  }

  function setEditDocFieldPassword(field: EditDocField, value: string) {
    setEditDocPasswords((prev) => ({ ...prev, [field]: value }));
  }

  const changeStatus = useCallback(async (row: AdminLeadRow, status: string) => {
    const id = String(row.id ?? "");
    if (!id || statusSavingId) return;
    const previous = row.status;
    setStatusSavingId(id);
    setError(null);
    setLeads((prev) => prev.map((item) => (item.id === row.id ? { ...item, status } : item)));
    setViewLead((current) => (current?.id === row.id ? { ...current, status } : current));
    try {
      const res = await fetch(`/api/admin/leads/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = (await res.json()) as { success?: boolean; data?: AdminLeadRow; error?: string; message?: string };
      if (!res.ok || !data.data) {
        setLeads((prev) => prev.map((item) => (item.id === row.id ? { ...item, status: previous } : item)));
        setViewLead((current) => (current?.id === row.id ? { ...current, status: previous } : current));
        setError(toPublicClientError(data.error ?? data.message, "Could not update status."));
        return;
      }
      setLeads((prev) => prev.map((item) => (item.id === data.data!.id ? { ...item, ...data.data! } : item)));
      setViewLead((current) => (current?.id === data.data!.id ? { ...current, ...data.data! } : current));
    } catch {
      setLeads((prev) => prev.map((item) => (item.id === row.id ? { ...item, status: previous } : item)));
      setViewLead((current) => (current?.id === row.id ? { ...current, status: previous } : current));
      setError("Could not update status.");
    } finally {
      setStatusSavingId(null);
    }
  }, [statusSavingId]);

  async function revealPan(leadId: string): Promise<string | null> {
    setRevealingPan(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/leads/${encodeURIComponent(leadId)}/pan/reveal`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: "admin_panel_reveal" }),
      });
      const data = (await res.json()) as { pan?: string; error?: string };
      if (!res.ok || !data.pan) {
        setError(toPublicClientError(data.error, "Could not reveal PAN."));
        return null;
      }
      return data.pan;
    } catch {
      setError("Network error. Try again.");
      return null;
    } finally {
      setRevealingPan(false);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!editForm) return;

    const validationErrors = validateLeadForm(editForm, {
      requireConsent: readOnly,
      requirePincode: true,
      requireLoanProfile: true,
      ...amountBounds(editForm.category),
    });
    if (Object.values(validationErrors).some(Boolean)) {
      setFieldErrors(validationErrors);
      return;
    }
    const blocked = leadIneligibleMessage(editForm);
    if (blocked) {
      setIneligibleMessage(blocked);
      return;
    }

    setSaving(true);
    setError(null);
    setFieldErrors({});

    const payload = buildLeadPayload(editForm, { includeConsent: true });

    try {
      const res = await fetch("/api/admin/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        success?: boolean;
        data?: AdminLeadRow;
        error?: string;
        message?: string;
        field?: string;
        code?: string;
      };
      if (!res.ok) {
        const message = toPublicClientError(data.error ?? data.message, "Could not add lead.");
        if (data.code === "LOAN_NOT_ELIGIBLE") {
          setIneligibleMessage(message);
          return;
        }
        if (
          data.field === "mobileNumber" ||
          data.field === "pan" ||
          data.field === "pincode" ||
          data.field === "fullName" ||
          data.field === "netMonthlyIncome" ||
          data.field === "employmentType" ||
          data.field === "requiredAmount" ||
          data.field === "cibilBand" ||
          data.field === "vehicleCategory" ||
          data.field === "hasExistingEmi" ||
          data.field === "totalMonthlyEmi"
        ) {
          setFieldErrors({ [data.field]: message });
        } else {
          setError(message);
        }
        return;
      }

      if (data.data) {
        setLeads((prev) => [data.data!, ...prev]);
      }
      closeModals();
      setSuccessMsg("Lead added successfully.");
      router.refresh();
    } catch {
      setError("Network error. Try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editLead?.id || !editForm) return;

    const validationErrors = validateLeadForm(editForm, {
      allowMaskedPan: true,
      ...amountBounds(editForm.category),
    });
    if (Object.values(validationErrors).some(Boolean)) {
      setFieldErrors(validationErrors);
      return;
    }
    if (isVehicleLoanCategory(editForm.category)) {
      const blocked = leadIneligibleMessage(editForm);
      if (blocked) {
        setIneligibleMessage(blocked);
        return;
      }
    }
    const docError = validateEditDocFiles(editDocFiles);
    if (docError) {
      setError(docError);
      return;
    }

    setSaving(true);
    setError(null);
    setFieldErrors({});

    const leadId = String(editLead.id);
    let nextDocuments = editDocs;

    try {
      const docsForm = buildEditDocumentsForm(editDocFiles, editDocPasswords);
      if (docsForm && hasPendingDocUploads(editDocFiles)) {
        const docsRes = await fetch(`/api/admin/leads/${encodeURIComponent(leadId)}/documents`, {
          method: "POST",
          body: docsForm,
        });
        const docsData = (await docsRes.json()) as {
          success?: boolean;
          documents?: LeadDocumentMeta[];
          error?: string;
          message?: string;
        };
        if (!docsRes.ok || docsData.success === false) {
          setError(toPublicClientError(docsData.error ?? docsData.message, "Could not update documents."));
          return;
        }
        if (Array.isArray(docsData.documents)) {
          nextDocuments = docsData.documents;
          setEditDocs(docsData.documents);
        }
      }

      const payload = buildLeadPayload(editForm, { omitMaskedPan: true, canApprove });
      const res = await fetch(`/api/admin/leads/${encodeURIComponent(leadId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        success?: boolean;
        data?: AdminLeadRow;
        error?: string;
        message?: string;
        code?: string;
        field?: string;
        leadStatusSaved?: boolean;
      };
      if (!res.ok) {
        const message = toPublicClientError(data.error ?? data.message, "Could not update lead.");
        if (data.code === "LOAN_NOT_ELIGIBLE") {
          setIneligibleMessage(message);
          return;
        }
        if (
          data.field === "mobileNumber" ||
          data.field === "pan" ||
          data.field === "pincode" ||
          data.field === "fullName" ||
          data.field === "netMonthlyIncome" ||
          data.field === "employmentType" ||
          data.field === "requiredAmount" ||
          data.field === "cibilBand" ||
          data.field === "vehicleCategory" ||
          data.field === "hasExistingEmi" ||
          data.field === "totalMonthlyEmi"
        ) {
          setFieldErrors({ [data.field]: message });
          return;
        }
        setError(message);
        if (data.leadStatusSaved && data.data) {
          setLeads((prev) =>
            prev.map((l) =>
              l.id === data.data!.id
                ? { ...l, ...data.data!, documents: nextDocuments }
                : l,
            ),
          );
        }
        return;
      }
      if (data.data) {
        setLeads((prev) =>
          prev.map((l) =>
            l.id === data.data!.id
              ? {
                  ...l,
                  ...data.data!,
                  otp_verified: data.data!.otp_verified ?? l.otp_verified,
                  documents: nextDocuments,
                }
              : l,
          ),
        );
      } else if (nextDocuments !== editDocs) {
        setLeads((prev) =>
          prev.map((l) => (String(l.id) === leadId ? { ...l, documents: nextDocuments } : l)),
        );
      }
      closeModals();
      setSuccessMsg("Lead updated successfully.");
      router.refresh();
    } catch {
      setError("Network error. Try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteLead?.id) return;
    setDeleting(true);
    setError(null);

    try {
      const res = await fetch(`/api/admin/leads/${encodeURIComponent(String(deleteLead.id))}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { success?: boolean; error?: string; message?: string };
      if (!res.ok) {
        setError(toPublicClientError(data.error ?? data.message, "Could not delete lead."));
        return;
      }
      setLeads((prev) => prev.filter((l) => l.id !== deleteLead.id));
      closeModals();
      setSuccessMsg("Lead deleted successfully.");
      router.refresh();
    } catch {
      setError("Network error. Try again.");
    } finally {
      setDeleting(false);
    }
  }

  async function exportLeads() {
    setExporting(true);
    setExportError(null);
    try {
      const res = await fetch("/api/admin/leads/export", { cache: "no-store" });
      const data = (await res.json()) as { data?: AdminLeadRow[]; error?: string };
      if (!res.ok || !Array.isArray(data.data)) {
        setExportError(toPublicClientError(data.error, "Export failed"));
        return;
      }
      const picked = exportStatus === "all"
        ? data.data
        : data.data.filter((row) => {
            const status = String(row.status ?? "").trim().toLowerCase();
            if (exportStatus === "pending") return status === "pending" || status === "action_required";
            return status === exportStatus;
          });
      if (picked.length === 0) {
        setExportError("No leads found for this status.");
        return;
      }
      const filePrefix = exportStatus === "all" ? "leads" : `leads-${exportStatus.replace(/_/g, "-")}`;
      downloadLeadsWorkbook(picked, filePrefix);
      setExportOpen(false);
    } catch {
      setExportError("Export failed");
    } finally {
      setExporting(false);
    }
  }

  const inputClass = ADMIN_INPUT;

  const columns = useMemo<CrmColumn<AdminLeadRow>[]>(
    () =>
      buildLeadColumns({
        readOnly,
        canEdit,
        showWhatsapp,
        canDelete,
        canApprove,
        statusSavingId,
        onStatus: (row, status) => {
          void changeStatus(row, status);
        },
        onView: (row) => {
          setViewPanFull(null);
          setError(null);
          setViewLead(row);
        },
        onWhatsapp: (row) => {
          const digits = String(row.mobile_number ?? "").replace(/\D/g, "");
          const ten =
            digits.length === 12 && digits.startsWith("91")
              ? digits.slice(2)
              : digits.length >= 10
                ? digits.slice(-10)
                : "";
          if (ten.length !== 10) {
            setError("This lead has no valid mobile number for WhatsApp.");
            return;
          }
          const name = cellText(row, "full_name");
          const qs = new URLSearchParams({ phone: ten });
          if (name && name !== "—") qs.set("name", name);
          router.push(`/admin/dashboard/whatsapp?${qs.toString()}`);
        },
        onEdit: openEdit,
        onDelete: (row) => {
          setDeleteLead(row);
          setError(null);
        },
      }),
    [readOnly, canEdit, showWhatsapp, canDelete, canApprove, statusSavingId, router, changeStatus],
  );

  return (
    <>
      {successMsg && (
        <SuccessPopup message={successMsg} onClose={() => setSuccessMsg(null)} />
      )}
      {ineligibleMessage ? (
        <SuccessPopup
          message={ineligibleMessage}
          title="You are not eligible"
          variant="danger"
          onClose={() => setIneligibleMessage("")}
          footer={
            <button
              type="button"
              onClick={() => setIneligibleMessage("")}
              className="inline-flex min-h-10 items-center justify-center rounded-full bg-midnight_text px-5 text-sm font-semibold text-white"
            >
              Okay
            </button>
          }
        />
      ) : null}
      {exportError ? <p className={`mb-3 ${ADMIN_ERROR}`}>{exportError}</p> : null}
      <CrmDataTable
        rows={leads}
        columns={columns}
        getRowId={(row, i) => String(row.id ?? i)}
        searchPlaceholder="Search name, phone, product…"
        emptyMessage="No leads to display."
        comfortable
        toolbarRight={
          <div className="flex flex-wrap items-center gap-2">
            {!readOnly ? (
              <button
                type="button"
                onClick={() => {
                  setExportStatus("all");
                  setExportError(null);
                  setExportOpen(true);
                }}
                disabled={exporting}
                className={ADMIN_BTN_SECONDARY}
              >
                {exporting ? "Exporting…" : "Export data"}
              </button>
            ) : null}
            <button type="button" onClick={openCreate} className={ADMIN_BTN_PRIMARY}>
              Add lead
            </button>
          </div>
        }
      />

      {exportOpen ? (
        <AdminModal
          title="Export leads"
          onClose={() => {
            if (exporting) return;
            setExportOpen(false);
          }}
          footer={
            <div className="flex justify-end gap-2">
              <button
                type="button"
                className={ADMIN_BTN_SECONDARY}
                disabled={exporting}
                onClick={() => setExportOpen(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className={ADMIN_BTN_PRIMARY}
                disabled={exporting}
                onClick={() => void exportLeads()}
              >
                {exporting ? "Exporting…" : "Download"}
              </button>
            </div>
          }
        >
          <div className="space-y-3 p-6">
            <p className="text-sm text-slate-600">Choose which leads to download. All is selected.</p>
            {exportError ? <p className={ADMIN_ERROR}>{exportError}</p> : null}
            <div className="space-y-2">
              {[{ value: "all", label: "All" }, ...STATUSES].map((option) => {
                const selected = exportStatus === option.value;
                return (
                  <label
                    key={option.value}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 ${
                      selected ? "border-[#4236FB] bg-[#4236FB]/5" : "border-slate-200"
                    }`}
                  >
                    <input
                      type="radio"
                      name="lead-export-status"
                      className="h-4 w-4 accent-[#4236FB]"
                      checked={selected}
                      onChange={() => {
                        setExportStatus(option.value);
                        setExportError(null);
                      }}
                    />
                    {option.value === "all" ? (
                      <span className="text-sm font-medium text-slate-800">All</span>
                    ) : (
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${statusCapsuleClass(option.value)}`}>
                        {option.label}
                      </span>
                    )}
                  </label>
                );
              })}
            </div>
          </div>
        </AdminModal>
      ) : null}

      {viewLead && (
        <AdminModal title="Lead details" wide onClose={closeModals}>
          <ul className="grid grid-cols-1 gap-x-8 gap-y-5 p-6 sm:grid-cols-2 sm:p-8">
            {viewFieldKeysForCategory(viewLead.category, viewLead).map((key) => {
              return (
              <li
                key={key}
                className={`flex flex-wrap items-baseline gap-1 text-sm ${key === "notes" ? "sm:col-span-2" : ""}`}
              >
                {key === "notes" ? (
                  <div className="grid w-full grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
                    {balanceTransferDetailRows(viewLead)
                      .filter((row) => {
                        if (row.label === "Indicative savings") return false;
                        const value = String(row.value ?? "").trim();
                        return Boolean(value && value !== "—");
                      })
                      .map((row) => (
                      <div key={row.label} className="flex min-w-0 items-baseline justify-between gap-3 border-b border-slate-100 pb-2">
                        <span className="shrink-0 font-semibold text-midnight_text dark:text-white">{row.label}</span>
                        <span className="min-w-0 text-right text-midnight_text dark:text-gray-200">{row.value}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                <>
                <span className="shrink-0 font-semibold text-midnight_text dark:text-white">
                  {FIELD_LABELS[key] ?? key}:
                </span>
                {key === "otp_verified" || key === "consent_accepted" ? (
                  <span
                    className={
                      (key === "otp_verified" ? isOtpVerified(viewLead) : isConsentAccepted(viewLead))
                        ? "inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700"
                        : "inline-flex rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-600"
                    }
                  >
                    {formatValue(key, viewLead[key], viewLead)}
                  </span>
                ) : key === "status" ? (
                  <span className={statusCapsuleClass(viewLead.status)}>
                    {statusLabel(viewLead.status)}
                  </span>
                ) : key === "pan" ? (
                  <span className="inline-flex flex-wrap items-center gap-2">
                    <span className="font-mono tracking-wide text-midnight_text dark:text-gray-200">
                      {viewPanFull ?? formatValue(key, viewLead[key], viewLead)}
                    </span>
                    {!readOnly && !viewPanFull && viewLead.id ? (
                      <button
                        type="button"
                        disabled={revealingPan}
                        onClick={() => {
                          void (async () => {
                            const full = await revealPan(String(viewLead.id));
                            if (full) setViewPanFull(full);
                          })();
                        }}
                        className="text-xs font-semibold text-[#4236FB] hover:underline disabled:opacity-60"
                      >
                        {revealingPan ? "Revealing…" : "Reveal"}
                      </button>
                    ) : null}
                  </span>
                ) : key === "lead_source" ? (
                  <span
                    className={
                      String(viewLead.lead_source ?? "").toLowerCase() === "direct"
                        ? "inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:bg-white/10 dark:text-slate-200"
                        : "inline-flex rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-semibold text-violet-700 dark:bg-violet-500/20 dark:text-violet-200"
                    }
                  >
                    {formatValue(key, viewLead.lead_source ?? "Direct", viewLead)}
                  </span>
                ) : key === "ip" ? (
                  <span className="text-sm text-midnight_text dark:text-gray-200">
                    {formatValue(key, viewLead[key], viewLead)}
                  </span>
                ) : (
                  <span className="min-w-0 break-words text-midnight_text dark:text-gray-200">
                    {formatValue(key, viewLead[key], viewLead)}
                  </span>
                )}
                </>
                )}
              </li>
              );
            })}
          </ul>
          {leadDocuments(viewLead).length > 0 && viewLead.id ? (
            <div className="border-t border-slate-100 px-6 pb-6 sm:px-8 sm:pb-8">
              <p className="mb-3 text-sm font-semibold text-midnight_text dark:text-white">Documents</p>
              <ul className="space-y-2">
                {leadDocuments(viewLead).map((doc) => (
                  <li
                    key={`${doc.field}-${doc.index}-${doc.name}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm dark:border-dark_border dark:bg-darklight"
                  >
                    <span className="min-w-0">
                      <span className="font-medium text-slate-800 dark:text-white">{doc.label}</span>
                      <span className="mt-0.5 block truncate text-xs text-slate-500 dark:text-gray-400">
                        {doc.name}
                      </span>
                    </span>
                    <a
                      href={leadDocumentDownloadUrl(String(viewLead.id), doc)}
                      className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg bg-[#4236FB] px-3 text-xs font-semibold text-white shadow-sm transition hover:bg-[#3528E8]"
                    >
                      Download
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          {error && <p className={`px-6 pb-4 sm:px-8 ${ADMIN_ERROR}`}>{error}</p>}
        </AdminModal>
      )}

      {createOpen && createStep === "pick" && (
        <AdminModal title="Add lead" wide onClose={closeModals}>
          <AddLeadProductPicker onSelect={chooseCreateProduct} />
        </AdminModal>
      )}

      {createOpen && createStep === "form" && editForm && (
        <AdminModal
          title={`Add ${categoryLabel(editForm.category)} lead`}
          fit
          onClose={closeModals}
        >
          <form onSubmit={handleCreate} className="space-y-6 p-6 sm:p-8" noValidate>
            {error && <p className={ADMIN_ERROR}>{error}</p>}
            <LeadFormFields
              form={editForm}
              setForm={setEditForm}
              inputClass={inputClass}
              fieldErrors={fieldErrors}
              clearFieldError={clearFieldError}
              panMode="create"
              canApprove={canApprove}
              partnerConsent={readOnly}
            />
            <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-5 dark:border-dark_border">
              <button type="button" onClick={backToProductPick} className={ADMIN_BTN_SECONDARY}>
                Back
              </button>
              <button type="button" onClick={closeModals} className={ADMIN_BTN_SECONDARY}>
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || (readOnly && !editForm.consentAccepted)}
                className={ADMIN_BTN_PRIMARY}
              >
                {saving ? "Saving…" : "Add lead"}
              </button>
            </div>
            <LeadCreditDisclaimer />
          </form>
        </AdminModal>
      )}

      {editLead && editForm && (
        <AdminModal title="Edit lead" fit onClose={closeModals}>
          <form onSubmit={handleSaveEdit} className="space-y-6 p-6 sm:p-8" noValidate>
            {error && <p className={ADMIN_ERROR}>{error}</p>}
            <LeadFormFields
              form={editForm}
              setForm={setEditForm}
              inputClass={inputClass}
              fieldErrors={fieldErrors}
              clearFieldError={clearFieldError}
              panMode="edit"
              canApprove={canApprove}
              statusReadOnly={readOnly}
              revealingPan={revealingPan}
              onRevealPan={
                !readOnly
                  ? () => {
                      if (!editLead.id) return;
                      void (async () => {
                        const full = await revealPan(String(editLead.id));
                        if (full && editForm) setEditForm({ ...editForm, pan: full });
                      })();
                    }
                  : undefined
              }
            />
            {editLead.id ? (
              <LeadEditDocuments
                leadId={String(editLead.id)}
                existing={editDocs}
                files={editDocFiles}
                passwords={editDocPasswords}
                onFilesChange={setEditDocFieldFiles}
                onPasswordChange={setEditDocFieldPassword}
              />
            ) : null}
            <div className="flex justify-end gap-3 border-t border-slate-200 pt-5 dark:border-dark_border">
              <button type="button" onClick={closeModals} className={ADMIN_BTN_SECONDARY}>
                Cancel
              </button>
              <button type="submit" disabled={saving} className={ADMIN_BTN_PRIMARY}>
                {saving ? "Saving…" : "Save changes"}
              </button>
            </div>
          </form>
        </AdminModal>
      )}

      {deleteLead && (
        <AdminModal title="Delete lead" onClose={closeModals}>
          <div className="p-6 sm:p-8">
            <p className="text-sm text-midnight_text dark:text-gray-200">
              Delete lead for <strong>{cellText(deleteLead, "full_name")}</strong> ({cellText(deleteLead, "mobile_number")})?
              OTP sessions and related CRM data for this number will also be removed. WhatsApp chat is kept unless you delete it from the WhatsApp inbox. This cannot be undone.
            </p>
            {error && <p className={`mt-3 ${ADMIN_ERROR}`}>{error}</p>}
            <div className="mt-8 flex justify-end gap-3">
              <button type="button" onClick={closeModals} className={ADMIN_BTN_SECONDARY}>
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className={ADMIN_BTN_DANGER}
              >
                {deleting ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </AdminModal>
      )}
    </>
  );
}

