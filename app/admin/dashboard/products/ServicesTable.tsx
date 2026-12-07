"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { AdminServiceRow } from "@/app/lib/admin/fetchServices";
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

const FLOAT_BTN =
  "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-white shadow-[0_8px_18px_rgba(15,23,42,0.14)] transition hover:-translate-y-0.5 hover:shadow-[0_12px_24px_rgba(15,23,42,0.22)]";

const ICON_WRAP: Record<string, string> = {
  home: "bg-violet-100 text-violet-600",
  personal: "bg-sky-100 text-sky-600",
  business: "bg-emerald-100 text-emerald-600",
  card: "bg-amber-100 text-amber-600",
  insurance: "bg-indigo-100 text-indigo-600",
  vehicle: "bg-orange-100 text-orange-600",
  default: "bg-[#EEF0FF] text-[#4236FB]",
};

function categoryKind(row: AdminServiceRow): keyof typeof ICON_WRAP {
  const t = `${row.slug ?? ""} ${row.title ?? ""}`.toLowerCase();
  if (t.includes("home")) return "home";
  if (t.includes("personal")) return "personal";
  if (t.includes("business")) return "business";
  if (t.includes("credit") || t.includes("card")) return "card";
  if (t.includes("insurance")) return "insurance";
  if (t.includes("vehicle") || t.includes("car")) return "vehicle";
  return "default";
}

function CategoryGlyph({ kind }: { kind: keyof typeof ICON_WRAP }) {
  const props = {
    width: 26,
    height: 26,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  if (kind === "home") {
    return (
      <svg {...props}>
        <path d="M3 10.5 12 3l9 7.5" />
        <path d="M5 9.5V21h14V9.5" />
        <path d="M9 21v-7h6v7" />
      </svg>
    );
  }
  if (kind === "personal") {
    return (
      <svg {...props}>
        <rect x="3" y="7" width="18" height="12" rx="2" />
        <path d="M3 11h18" />
        <path d="M7 15h4" />
      </svg>
    );
  }
  if (kind === "business") {
    return (
      <svg {...props}>
        <path d="M4 20V10l8-6 8 6v10" />
        <path d="M9 20v-6h6v6" />
      </svg>
    );
  }
  if (kind === "card") {
    return (
      <svg {...props}>
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <path d="M2 10h20" />
        <path d="M6 15h4" />
      </svg>
    );
  }
  if (kind === "insurance") {
    return (
      <svg {...props}>
        <path d="M12 3 5 6.5v5.2c0 4.2 2.8 7.9 7 8.8 4.2-.9 7-4.6 7-8.8V6.5L12 3Z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    );
  }
  if (kind === "vehicle") {
    return (
      <svg {...props}>
        <path d="M5 16V9.5L8 6h8l3 3.5V16" />
        <path d="M5 16h14" />
        <circle cx="7.5" cy="16" r="1.6" />
        <circle cx="16.5" cy="16" r="1.6" />
      </svg>
    );
  }
  return (
    <svg {...props}>
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
    </svg>
  );
}

function limitLine(row: AdminServiceRow): string {
  if (row.limit_start == null || row.limit_end == null) return "";
  return `${rupeeText(row.limit_start)} – ${rupeeText(row.limit_end)}`;
}

function slugFromTitle(title: string): string {
  return title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function emptyCategoryForm(sortOrder: string): EditForm {
  return {
    title: "",
    slug: "",
    description: "",
    sortOrder,
    isActive: true,
    limitStart: "",
    limitEnd: "",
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
  canEdit = false,
  canDelete = false,
}: {
  initialServices: AdminServiceRow[];
  canEdit?: boolean;
  canDelete?: boolean;
}) {
  const router = useRouter();
  const [services, setServices] = useState(initialServices);
  const [viewRow, setViewRow] = useState<AdminServiceRow | null>(null);
  const [editRow, setEditRow] = useState<AdminServiceRow | null>(null);
  const [deleteRow, setDeleteRow] = useState<AdminServiceRow | null>(null);
  const [editForm, setEditForm] = useState<EditForm | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState<EditForm | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    setServices(initialServices);
  }, [initialServices]);

  const closeModals = useCallback(() => {
    setViewRow(null);
    setEditRow(null);
    setDeleteRow(null);
    setEditForm(null);
    setCreateOpen(false);
    setCreateForm(null);
    setSlugTouched(false);
    setError(null);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModals();
    };
    if (viewRow || editRow || deleteRow || createOpen) {
      document.addEventListener("keydown", onKey);
      return () => document.removeEventListener("keydown", onKey);
    }
  }, [viewRow, editRow, deleteRow, createOpen, closeModals]);

  const openEdit = useCallback((row: AdminServiceRow) => {
    setCreateOpen(false);
    setCreateForm(null);
    setEditRow(row);
    setEditForm(serviceToEditForm(row));
    setError(null);
  }, []);

  function openCreate() {
    const next =
      services.reduce((max, row) => Math.max(max, Number(row.sort_order) || 0), 0) + 1;
    setViewRow(null);
    setEditRow(null);
    setDeleteRow(null);
    setEditForm(null);
    setSlugTouched(false);
    setCreateForm(emptyCategoryForm(String(next)));
    setCreateOpen(true);
    setError(null);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!canEdit || !createForm) return;

    setSaving(true);
    setError(null);

    const limitStart = parseLimitField(createForm.limitStart);
    const limitEnd = parseLimitField(createForm.limitEnd);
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

    const slug = slugFromTitle(createForm.slug);
    if (!slug) {
      setError("Slug can only use letters, numbers, and hyphens.");
      setSaving(false);
      return;
    }

    const payload = {
      title: createForm.title.trim(),
      slug,
      description: createForm.description.trim(),
      sortOrder: Number(createForm.sortOrder) || 0,
      isActive: createForm.isActive,
      limitStart,
      limitEnd,
    };

    try {
      const res = await fetch("/api/admin/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { success?: boolean; data?: AdminServiceRow; error?: string; message?: string };
      if (!res.ok) {
        setError(toPublicClientError(data.error ?? data.message, "Could not create category."));
        return;
      }
      if (data.data) {
        setServices((prev) => [...prev, data.data!]);
      }
      closeModals();
      setSuccessMsg("Category added.");
      router.refresh();
    } catch {
      setError("Network error. Try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!canEdit || !editRow?.id || !editForm) return;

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
    if (!canDelete || !deleteRow?.id) return;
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

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = [...services].sort((a, b) => {
      const order = Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0);
      if (order !== 0) return order;
      return cellText(a, "title").localeCompare(cellText(b, "title"), "en", { sensitivity: "base" });
    });
    if (!q) return list;
    return list.filter((row) => {
      const hay = [
        cellText(row, "title"),
        shownProductValue(row, "slug"),
        shownProductValue(row, "description"),
        activeText(row),
        limitLine(row),
        createdDateText(row),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [services, query]);

  return (
    <>
      {successMsg && (
        <SuccessPopup message={successMsg} onClose={() => setSuccessMsg(null)} />
      )}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-gray dark:text-gray-400">
          {services.length === 0
            ? "No categories yet."
            : `${services.length} categor${services.length === 1 ? "y" : "ies"} found.`}
        </p>
        {canEdit ? (
          <button type="button" onClick={openCreate} className={ADMIN_BTN_PRIMARY}>
            Add new
          </button>
        ) : null}
      </div>
      <div className="mb-4">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search categories…"
          className={`${ADMIN_INPUT} max-w-md`}
        />
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-200 bg-white px-4 py-10 text-center text-sm text-slate-500">
          No categories to display.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((row, index) => {
            const kind = categoryKind(row);
            const title = cellText(row, "title");
            const description =
              shownProductValue(row, "description").trim() || "No description added yet.";
            const active = row.is_active !== false;
            return (
              <article
                key={String(row.id ?? index)}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                <div className={`mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full ${ICON_WRAP[kind]}`}>
                  <CategoryGlyph kind={kind} />
                </div>
                <h2 className="text-base font-semibold text-slate-900">{title}</h2>
                <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm leading-5 text-slate-500">{description}</p>
                {!canEdit ? (
                  <div className="mt-auto pt-4">
                    {active ? (
                      <Link
                        href={`/partner/dashboard/apply/${encodeURIComponent(shownProductValue(row, "slug") || String(row.id ?? ""))}`}
                        className="flex w-full items-center justify-center rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-600"
                      >
                        Start Application
                      </Link>
                    ) : (
                      <span className="flex w-full items-center justify-center rounded-xl bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-500">
                        Inactive
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                        active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {active ? "Ready" : "Inactive"}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        title="View"
                        aria-label="View"
                        onClick={() => setViewRow(row)}
                        className={`${FLOAT_BTN} border-emerald-400 bg-emerald-500 hover:bg-emerald-600`}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                          <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        title="Edit"
                        aria-label="Edit"
                        onClick={() => openEdit(row)}
                        className={`${FLOAT_BTN} border-[#FF7E29] bg-[#FF7E29] hover:bg-[#e56e1f]`}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                          <path d="M12 20h9" />
                          <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
                        </svg>
                      </button>
                      {canDelete ? (
                        <button
                          type="button"
                          title="Delete"
                          aria-label="Delete"
                          onClick={() => {
                            setDeleteRow(row);
                            setError(null);
                          }}
                          className={`${FLOAT_BTN} border-rose-500 bg-rose-500 hover:bg-rose-600`}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                            <path d="M3 6h18" />
                            <path d="M8 6V4h8v2" />
                            <path d="M19 6l-1 14H6L5 6" />
                          </svg>
                        </button>
                      ) : null}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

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

      {canEdit && createOpen && createForm && (
        <AdminModal title="Add category" wide onClose={closeModals}>
          <form onSubmit={handleCreate} className="space-y-6 p-6 sm:p-8">
            {error && <p className={ADMIN_ERROR}>{error}</p>}
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className={ADMIN_LABEL}>Title</span>
                <input
                  className={inputClass}
                  value={createForm.title}
                  onChange={(e) => {
                    const title = e.target.value;
                    setCreateForm({
                      ...createForm,
                      title,
                      slug: slugTouched ? createForm.slug : slugFromTitle(title),
                    });
                  }}
                  required
                />
              </label>
              <label className="block">
                <span className={ADMIN_LABEL}>Slug</span>
                <input
                  className={inputClass}
                  value={createForm.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setCreateForm({ ...createForm, slug: e.target.value });
                  }}
                  required
                />
              </label>
              <label className="block">
                <span className={ADMIN_LABEL}>Sort order</span>
                <input
                  type="number"
                  min={0}
                  className={inputClass}
                  value={createForm.sortOrder}
                  onChange={(e) => setCreateForm({ ...createForm, sortOrder: e.target.value })}
                />
              </label>
              <label className="block sm:col-span-2">
                <span className={ADMIN_LABEL}>Description</span>
                <textarea
                  className={inputClass}
                  rows={4}
                  value={createForm.description}
                  onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
                  required
                />
              </label>
              <label className="block">
                <span className={ADMIN_LABEL}>Limit start (₹)</span>
                <input
                  inputMode="numeric"
                  className={inputClass}
                  value={createForm.limitStart}
                  placeholder="50000"
                  onChange={(e) => setCreateForm({ ...createForm, limitStart: e.target.value.replace(/\D/g, "") })}
                />
              </label>
              <label className="block">
                <span className={ADMIN_LABEL}>Limit end (₹)</span>
                <input
                  inputMode="numeric"
                  className={inputClass}
                  value={createForm.limitEnd}
                  placeholder="5000000"
                  onChange={(e) => setCreateForm({ ...createForm, limitEnd: e.target.value.replace(/\D/g, "") })}
                />
              </label>
              <label className="flex items-center gap-2 sm:col-span-2">
                <input
                  type="checkbox"
                  checked={createForm.isActive}
                  onChange={(e) => setCreateForm({ ...createForm, isActive: e.target.checked })}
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
                {saving ? "Saving…" : "Create"}
              </button>
            </div>
          </form>
        </AdminModal>
      )}

      {canEdit && editRow && editForm && (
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

      {canDelete && deleteRow && (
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
