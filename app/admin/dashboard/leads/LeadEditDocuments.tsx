"use client";

import DocUploadCard, {
  APPLY_DOC_ACCEPT,
  APPLY_DOC_MAX_BYTES,
  APPLY_PHOTO_ACCEPT,
  isAllowedApplyFile,
} from "@/app/partner/dashboard/apply/DocUploadCard";
import {
  leadDocumentDownloadUrl,
  type LeadDocumentMeta,
} from "./leadDisplay";

/** Mirrors server PANEL_APPLY_FILE_FIELDS + labels for edit/replace UI. */
export const EDIT_DOC_FIELDS = [
  { field: "panDoc", label: "PAN card", accept: APPLY_DOC_ACCEPT, maxFiles: 1, imagesOnly: false },
  { field: "aadhaarDoc", label: "Aadhaar card", accept: APPLY_DOC_ACCEPT, maxFiles: 1, imagesOnly: false },
  { field: "photoDoc", label: "Photo", accept: APPLY_PHOTO_ACCEPT, maxFiles: 1, imagesOnly: true },
  { field: "salarySlips", label: "Salary slips", accept: APPLY_DOC_ACCEPT, maxFiles: 6, imagesOnly: false },
  { field: "itrs", label: "ITR", accept: APPLY_DOC_ACCEPT, maxFiles: 3, imagesOnly: false },
  { field: "gstCert", label: "GST/MSME certificate", accept: APPLY_DOC_ACCEPT, maxFiles: 2, imagesOnly: false },
  { field: "propertyPaper", label: "Property paper", accept: APPLY_DOC_ACCEPT, maxFiles: 4, imagesOnly: false },
  { field: "vehicleRc", label: "Vehicle RC", accept: APPLY_DOC_ACCEPT, maxFiles: 2, imagesOnly: false },
  { field: "bankStatement", label: "Bank statement", accept: APPLY_DOC_ACCEPT, maxFiles: 6, imagesOnly: false },
  { field: "otherDoc", label: "Other document", accept: APPLY_DOC_ACCEPT, maxFiles: 4, imagesOnly: false },
  { field: "previousInsurance", label: "Previous insurance", accept: APPLY_DOC_ACCEPT, maxFiles: 2, imagesOnly: false },
] as const;

export type EditDocField = (typeof EDIT_DOC_FIELDS)[number]["field"];

export type EditDocFiles = Partial<Record<EditDocField, File[]>>;
export type EditDocPasswords = Partial<Record<EditDocField, string>>;

export function emptyEditDocFiles(): EditDocFiles {
  return {};
}

export function emptyEditDocPasswords(): EditDocPasswords {
  return {};
}

export function hasPendingDocUploads(files: EditDocFiles): boolean {
  return EDIT_DOC_FIELDS.some((item) => (files[item.field]?.length ?? 0) > 0);
}

export function validateEditDocFiles(files: EditDocFiles): string | null {
  for (const item of EDIT_DOC_FIELDS) {
    const list = files[item.field] ?? [];
    for (const file of list) {
      if (file.size > APPLY_DOC_MAX_BYTES) {
        return `${item.label}: each file must be 10 MB or smaller.`;
      }
      if (!isAllowedApplyFile(file, item.imagesOnly)) {
        return item.imagesOnly
          ? `${item.label}: use JPG or PNG.`
          : `${item.label}: use JPG, PNG, or PDF.`;
      }
    }
  }
  return null;
}

/** Build multipart body for POST /api/admin/leads/:id/documents */
export function buildEditDocumentsForm(
  files: EditDocFiles,
  passwords: EditDocPasswords,
): FormData | null {
  if (!hasPendingDocUploads(files)) return null;
  const form = new FormData();
  for (const item of EDIT_DOC_FIELDS) {
    const list = files[item.field] ?? [];
    for (const file of list) {
      form.append(item.field, file, file.name);
    }
    const password = String(passwords[item.field] ?? "").trim();
    if (password) form.set(`${item.field}Password`, password.slice(0, 120));
  }
  return form;
}

function docsForField(docs: LeadDocumentMeta[], field: string): LeadDocumentMeta[] {
  return docs.filter((doc) => doc.field === field);
}

export default function LeadEditDocuments({
  leadId,
  existing,
  files,
  passwords,
  onFilesChange,
  onPasswordChange,
}: {
  leadId: string;
  existing: LeadDocumentMeta[];
  files: EditDocFiles;
  passwords: EditDocPasswords;
  onFilesChange: (field: EditDocField, next: File[]) => void;
  onPasswordChange: (field: EditDocField, value: string) => void;
}) {
  const fieldsWithExisting = new Set(existing.map((doc) => doc.field));
  // Show fields that already have docs, plus any with a pending pick, plus core identity docs.
  const visible = EDIT_DOC_FIELDS.filter((item) => {
    if (fieldsWithExisting.has(item.field)) return true;
    if ((files[item.field]?.length ?? 0) > 0) return true;
    return (
      item.field === "panDoc" ||
      item.field === "aadhaarDoc" ||
      item.field === "photoDoc" ||
      item.field === "bankStatement" ||
      item.field === "otherDoc"
    );
  });

  return (
    <div className="space-y-4 border-t border-slate-200 pt-5 dark:border-dark_border">
      <div>
        <p className="text-sm font-semibold text-midnight_text dark:text-white">Documents</p>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-gray-400">
          Download existing files or upload replacements. New uploads replace that document type only.
        </p>
      </div>
      <div className="grid min-w-0 gap-4 sm:grid-cols-2 [&>*]:min-w-0">
        {visible.map((item) => {
          const current = docsForField(existing, item.field);
          const passwordFields =
            item.field === "aadhaarDoc" ||
            item.field === "salarySlips" ||
            item.field === "itrs" ||
            item.field === "gstCert";
          return (
            <div key={item.field} className="min-w-0 space-y-2">
              {current.length > 0 ? (
                <ul className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm dark:border-dark_border dark:bg-darklight">
                  {current.map((doc) => (
                    <li
                      key={`${doc.field}-${doc.index}-${doc.name}`}
                      className="flex flex-wrap items-center justify-between gap-2"
                    >
                      <span className="min-w-0">
                        <span className="font-medium text-slate-800 dark:text-white">{doc.label}</span>
                        <span className="mt-0.5 block truncate text-xs text-slate-500 dark:text-gray-400">
                          {doc.name}
                        </span>
                      </span>
                      <a
                        href={leadDocumentDownloadUrl(leadId, doc)}
                        className="inline-flex h-8 shrink-0 items-center justify-center rounded-lg bg-[#4236FB] px-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#3528E8]"
                      >
                        Download
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
              <DocUploadCard
                title={item.label}
                hint={
                  current.length
                    ? "Upload to replace this document type (JPG, PNG, or PDF, up to 10 MB)."
                    : "Optional. JPG, PNG, or PDF, up to 10 MB."
                }
                optional={!current.length}
                files={files[item.field] ?? []}
                multiple={item.maxFiles > 1}
                maxFiles={item.maxFiles}
                accept={item.accept}
                onChange={(next) => onFilesChange(item.field, next.slice(0, item.maxFiles))}
                password={passwordFields ? passwords[item.field] ?? "" : undefined}
                onPasswordChange={
                  passwordFields ? (value) => onPasswordChange(item.field, value) : undefined
                }
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
