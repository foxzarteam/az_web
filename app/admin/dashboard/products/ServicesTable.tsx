"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { AdminServiceRow } from "@/app/lib/admin/fetchServices";
import CrmDataTable, { CrmActionButton, type CrmColumn } from "@/app/components/shared/crm/DataTable";
import AdminModal from "@/app/components/shared/crm/AppModal";
import SuccessPopup from "@/app/components/shared/SuccessPopup";
import { toPublicClientError } from "@/app/lib/publicClientError";
import {
  ADMIN_BTN_DANGER,
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_ERROR,
  ADMIN_INPUT,
  ADMIN_LABEL,
} from "@/app/components/shared/crm/ui";

const VIEW_FIELDS = [
  "title",
  "slug",
  "description",
  "sort_order",
  "is_active",
  "limit_start",
  "limit_end",
  "created_at",
  "updated_at",
] as const;

const FIELD_LABELS: Record<string, string> = {
  title: "Title",
  slug: "Slug",
  description: "Description",
  sort_order: "Sort order",
  is_active: "Active",
  limit_start: "Limit start",
  limit_end: "Limit end",
  created_at: "Created",
  updated_at: "Updated",
};

function rupeeText(value: unknown): string {
  if (value == null || value === "") return "—";
  const n = Number(value);
  if (!Number.isFinite(n)) return "—";
  return `₹${n.toLocaleString("en-IN")}`;
}

function formatValue(key: string, value: unknown): string {
  if (key === "limit_start" || key === "limit_end") return rupeeText(value);
  if (value == null || value === "") return "—";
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

function shownProductValue(row: AdminServiceRow, key: string): string {
  const slug = String(row.slug ?? "");
  const title = String(row.title ?? "");
  const renamed = slug === "car-loan" || slug === "vehicle-loan" || /^car loan$/i.test(title.trim());
  if (renamed && key === "title") return "Vehicle Loan";
  if (renamed && key === "slug") return "vehicle-loan";
  if (renamed && key === "description") {
    return String(row.description ?? "").replace(/car loan/gi, "vehicle loan");
  }
  const value = row[key as keyof AdminServiceRow];
  return value == null ? "" : String(value);
}

function cellText(row: AdminServiceRow, key: "title"): string {
  const v = shownProductValue(row, key);
  return v.trim() ? v : "—";
}

function activeText(row: AdminServiceRow): string {
  return row.is_active === false ? "No" : "Yes";
}

function createdDateText(row: AdminServiceRow): string {
  return formatValue("created_at", row.created_at);
}

type EditForm = {
  title: string;
  slug: string;
  description: string;
  sortOrder: string;
  isActive: boolean;
  limitStart: string;
  limitEnd: string;
};

function serviceToEditForm(row: AdminServiceRow): EditForm {
  return {
    title: String(row.title ?? ""),
    slug: String(row.slug ?? ""),
    description: String(row.description ?? ""),
    sortOrder: row.sort_order != null ? String(row.sort_order) : "0",
    isActive: row.is_active !== false,
    limitStart: row.limit_start != null && row.limit_start !== "" ? String(row.limit_start) : "",
    limitEnd: row.limit_end != null && row.limit_end !== "" ? String(row.limit_end) : "",
  };
}

function parseLimitField(raw: string): number | null | "invalid" {
  const text = raw.trim();
  if (!text) return null;
  if (!/^\d+$/.test(text)) return "invalid";
  const n = Number(text);
  if (!Number.isInteger(n) || n > 100_00_00_000) return "invalid";
  return n;
}

export default function ServicesTable({
  initialServices,
  canDelete = false,
}: {
  initialServices: AdminServiceRow[];
  canDelete?: boolean;
}) {
  const router = useRouter();
  const [services, setServices] = useState(initialServices);
  const [viewRow, setViewRow] = useState<AdminServiceRow | null>(null);
  const [editRow, setEditRow] = useState<AdminServiceRow | null>(null);
  const [deleteRow, setDeleteRow] = useState<AdminServiceRow | null>(null);
  const [editForm, setEditForm] = useState<EditForm | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    setServices(initialServices);
  }, [initialServices]);

  const closeModals = useCallback(() => {
    setViewRow(null);
    setEditRow(null);
    setDeleteRow(null);
    setEditForm(null);
    setError(null);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModals();
    };
    if (viewRow || editRow || deleteRow) {
      document.addEventListener("keydown", onKey);
      return () => document.removeEventListener("keydown", onKey);
    }
  }, [viewRow, editRow, deleteRow, closeModals]);

  function openEdit(row: AdminServiceRow) {
    setEditRow(row);
    setEditForm(serviceToEditForm(row));
    setError(null);
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editRow?.id || !editForm) return;

    setSaving(true);
    setError(null);

    const limitStart = parseLimitField(editForm.limitStart);
    const limitEnd = parseLimitField(editForm.limitEnd);
    if (limitStart === "invalid" || limitEnd === "invalid") {
      setError("Limit start and end must be whole rupee amounts.");
      setSaving(false);
      return;
    }
    if ((limitStart == null) !== (limitEnd == null) || (limitStart != null && limitEnd != null && limitEnd < limitStart)) {
      setError("Set both limit start and limit end, and keep end at or above start.");
      setSaving(false);
      return;
    }

    const payload = {
      title: editForm.title.trim(),
      slug: editForm.slug.trim(),
      description: editForm.description.trim(),
      sortOrder: Number(editForm.sortOrder) || 0,
      isActive: editForm.isActive,
      limitStart,
      limitEnd,
    };

    try {
      const res = await fetch(`/api/admin/services/${encodeURIComponent(String(editRow.id))}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { success?: boolean; data?: AdminServiceRow; error?: string; message?: string };
      if (!res.ok) {
        setError(toPublicClientError(data.error ?? data.message, "Could not update category."));
        return;
      }
      if (data.data) {
        setServices((prev) => prev.map((s) => (s.id === data.data!.id ? data.data! : s)));
      }
      closeModals();
      setSuccessMsg("Category updated successfully.");
      router.refresh();
    } catch {
      setError("Network error. Try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteRow?.id) return;
    setDeleting(true);
    setError(null);

    try {
      const res = await fetch(`/api/admin/services/${encodeURIComponent(String(deleteRow.id))}`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { success?: boolean; error?: string; message?: string };
      if (!res.ok) {
        setError(toPublicClientError(data.error ?? data.message, "Could not delete category."));
        return;
      }
      setServices((prev) => prev.filter((s) => s.id !== deleteRow.id));
      closeModals();
      setSuccessMsg("Category deleted successfully.");
      router.refresh();
    } catch {
      setError("Network error. Try again.");
    } finally {
      setDeleting(false);
    }
  }

  const inputClass = ADMIN_INPUT;

  const deleteIcon = (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 6h18" />
      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
      <line x1="10" y1="11" x2="10" y2="17" />
      <line x1="14" y1="11" x2="14" y2="17" />
    </svg>
  );

  const columns = useMemo<CrmColumn<AdminServiceRow>[]>(
    () => [
      {
        id: "title",
        header: "Title",
        sortable: true,
        sortValue: (row) => String(row.title ?? ""),
        searchValue: (row) => cellText(row, "title"),
        className: "max-w-[240px] truncate whitespace-nowrap",
        cell: (row) => cellText(row, "title"),
      },
      {
        id: "is_active",
        header: "Active",
        sortable: true,
        sortValue: (row) => (row.is_active === false ? 0 : 1),
        searchValue: (row) => activeText(row),
        cell: (row) => (
          <span
            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
              row.is_active === false
                ? "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-gray-300"
                : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
            }`}
          >
            {activeText(row)}
          </span>
        ),
      },
      {
        id: "limit",
        header: "Limit",
        sortable: true,
        sortValue: (row) => Number(row.limit_start ?? 0),
        searchValue: (row) => `${rupeeText(row.limit_start)} ${rupeeText(row.limit_end)}`,
        cell: (row) =>
          row.limit_start == null || row.limit_end == null
            ? "—"
            : `${rupeeText(row.limit_start)} – ${rupeeText(row.limit_end)}`,
      },
      {
        id: "created_at",
        header: "Created date",
        sortable: true,
        sortValue: (row) => String(row.created_at ?? ""),
        searchValue: (row) => createdDateText(row),
        cell: (row) => createdDateText(row),
      },
      {
        id: "actions",
        header: "Action",
        searchable: false,
        cell: (row) => (
          <div className="flex items-center gap-1.5">
            <CrmActionButton label="View" variant="view" onClick={() => setViewRow(row)}>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </CrmActionButton>
            <CrmActionButton label="Edit" onClick={() => openEdit(row)}>
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
              </svg>
            </CrmActionButton>
            {canDelete ? (
            <CrmActionButton
              label="Delete"
              variant="danger"
              onClick={() => {
                setDeleteRow(row);
                setError(null);
              }}
            >
              {deleteIcon}
            </CrmActionButton>
            ) : null}
          </div>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps -- action handlers use stable setters
    [canDelete],
  );

  return (
    <>
      {successMsg && (
        <SuccessPopup message={successMsg} onClose={() => setSuccessMsg(null)} />
      )}
      <CrmDataTable
        rows={services}
        columns={columns}
        getRowId={(row, i) => String(row.id ?? i)}
        searchPlaceholder="Search categories…"
        emptyMessage="No categories to display."
      />

      {viewRow && (
        <AdminModal title="Category details" wide onClose={() => setViewRow(null)}>
          <ul className="grid grid-cols-1 gap-x-8 gap-y-5 p-6 sm:grid-cols-2 sm:p-8">
            {VIEW_FIELDS.map((key) => (
              <li key={key} className={`flex flex-wrap items-baseline gap-1 text-sm ${key === "description" ? "sm:col-span-2" : ""}`}>
                <span className="shrink-0 font-semibold text-midnight_text dark:text-white">
                  {FIELD_LABELS[key] ?? key}:
                </span>
                <span className="text-midnight_text dark:text-gray-200 break-all">
                  {key === "title" || key === "slug" || key === "description"
                    ? shownProductValue(viewRow, key) || "—"
                    : formatValue(key, viewRow[key])}
                </span>
              </li>
            ))}
          </ul>
        </AdminModal>
      )}

      {editRow && editForm && (
        <AdminModal title="Edit category" wide onClose={closeModals}>
          <form onSubmit={handleSaveEdit} className="space-y-6 p-6 sm:p-8">
            {error && <p className={ADMIN_ERROR}>{error}</p>}
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className={ADMIN_LABEL}>Title</span>
                <input className={inputClass} value={editForm.title} onChange={(e) => setEditForm({ ...editForm, title: e.target.value })} required />
              </label>
              <label className="block">
                <span className={ADMIN_LABEL}>Slug</span>
                <input className={inputClass} value={editForm.slug} onChange={(e) => setEditForm({ ...editForm, slug: e.target.value })} required />
              </label>
              <label className="block">
                <span className={ADMIN_LABEL}>Sort order</span>
                <input type="number" min={0} className={inputClass} value={editForm.sortOrder} onChange={(e) => setEditForm({ ...editForm, sortOrder: e.target.value })} />
              </label>
              <label className="block sm:col-span-2">
                <span className={ADMIN_LABEL}>Description</span>
                <textarea className={inputClass} rows={4} value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} required />
              </label>
              <label className="block">
                <span className={ADMIN_LABEL}>Limit start (₹)</span>
                <input
                  inputMode="numeric"
                  className={inputClass}
                  value={editForm.limitStart}
                  placeholder="50000"
                  onChange={(e) => setEditForm({ ...editForm, limitStart: e.target.value.replace(/\D/g, "") })}
                />
              </label>
              <label className="block">
                <span className={ADMIN_LABEL}>Limit end (₹)</span>
                <input
                  inputMode="numeric"
                  className={inputClass}
                  value={editForm.limitEnd}
                  placeholder="5000000"
                  onChange={(e) => setEditForm({ ...editForm, limitEnd: e.target.value.replace(/\D/g, "") })}
                />
              </label>
              <label className="flex items-center gap-2 sm:col-span-2">
                <input
                  type="checkbox"
                  checked={editForm.isActive}
                  onChange={(e) => setEditForm({ ...editForm, isActive: e.target.checked })}
                  className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                />
                <span className="text-sm font-medium text-midnight_text dark:text-white">Active</span>
              </label>
            </div>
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

      {deleteRow && (
        <AdminModal title="Delete category" onClose={closeModals}>
          <div className="p-6 sm:p-8">
            <p className="text-sm text-midnight_text dark:text-gray-200">
              Delete category <strong>{cellText(deleteRow, "title")}</strong>? This cannot be undone.
            </p>
            {error && <p className={`mt-3 ${ADMIN_ERROR}`}>{error}</p>}
            <div className="mt-8 flex justify-end gap-3">
              <button type="button" onClick={closeModals} className={ADMIN_BTN_SECONDARY}>
                Cancel
              </button>
              <button type="button" onClick={handleConfirmDelete} disabled={deleting} className={ADMIN_BTN_DANGER}>
                {deleting ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </AdminModal>
      )}
    </>
  );
}
