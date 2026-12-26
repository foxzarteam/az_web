"use client";

import { useRef, useState } from "react";
import { ADMIN_BTN_PRIMARY, ADMIN_INPUT } from "@/app/components/shared/crm/ui";
import { leadDocumentDownloadUrl } from "@/app/admin/dashboard/leads/leadDisplay";
import { APPLY_DOC_ACCEPT, APPLY_DOC_MAX_BYTES, isAllowedApplyFile } from "./DocUploadCard";

export const ALL_DOCUMENTS_MAX_FILES = 40;

export function documentFileKey(file: File): string {
  return `${file.name}-${file.size}-${file.lastModified}`;
}

type ExistingDocument = {
  field: string;
  index: number;
  label: string;
  name: string;
};

export default function AllDocumentsUpload({
  documents,
  files,
  passwords,
  error,
  leadId,
  existingDocuments,
  onFilesChange,
  onPasswordChange,
  removedDocuments = [],
  onRemoveExisting,
}: {
  documents: string[];
  files: File[];
  passwords: Record<string, string>;
  error?: string;
  leadId: string;
  existingDocuments: ExistingDocument[];
  onFilesChange: (files: File[]) => void;
  onPasswordChange: (key: string, value: string) => void;
  removedDocuments?: { field: string; index: number }[];
  onRemoveExisting?: (field: string, index: number) => void;
}) {
  const visibleExisting = existingDocuments.filter(
    (doc) => !removedDocuments.some((item) => item.field === doc.field && item.index === doc.index),
  );
  const inputRef = useRef<HTMLInputElement>(null);
  const filesRef = useRef(files);
  filesRef.current = files;
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});
  const [pickError, setPickError] = useState("");

  function pick(list: FileList | null) {
    const incoming = Array.from(list ?? []);
    const merged = [...filesRef.current];
    let issue = "";
    for (const file of incoming) {
      if (!isAllowedApplyFile(file)) {
        issue = "Use PDF, JPG or PNG only.";
        continue;
      }
      if (file.size > APPLY_DOC_MAX_BYTES) {
        issue = "Each file must be 10 MB or smaller.";
        continue;
      }
      if (merged.length >= ALL_DOCUMENTS_MAX_FILES) {
        issue = `You can upload up to ${ALL_DOCUMENTS_MAX_FILES} files.`;
        break;
      }
      if (!merged.some((item) => item.name === file.name && item.size === file.size)) merged.push(file);
    }
    setPickError(issue);
    onFilesChange(merged);
  }

  return (
    <div id="az-apply-all-documents" className="min-w-0 space-y-4" tabIndex={-1}>
      <div className="rounded-2xl border border-[#F5D76E] bg-[#FFF8D6] px-4 py-4 sm:px-5">
        <ul className="grid gap-2 sm:grid-cols-2">
          {documents.map((name) => (
            <li key={name} className="flex min-w-0 items-center gap-2 text-sm font-medium text-slate-800">
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-green-600 text-white">
                <svg viewBox="0 0 20 20" className="h-3 w-3" fill="none" aria-hidden="true">
                  <path d="M5 10.5l3 3 7-7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span className="min-w-0 break-words">{name}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm font-bold text-red-600">
          Please make sure to upload all above documents.
        </p>
      </div>

      {visibleExisting.length && leadId ? (
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-3">
          <p className="mb-2 text-sm font-semibold text-slate-800">Uploaded documents</p>
          <ul className="uploaded-document-list grid grid-cols-1 gap-3 sm:grid-cols-2">
            {visibleExisting.map((doc) => (
              <li
                key={`${doc.field}-${doc.index}-${doc.name}`}
                className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3 text-sm"
              >
                <span className="min-w-0">
                  {doc.field !== "otherDoc" && doc.label ? (
                    <span className="block text-xs font-medium text-slate-500">{doc.label}</span>
                  ) : null}
                  <span className="block truncate text-slate-800">{doc.name}</span>
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  <a
                    href={leadDocumentDownloadUrl(leadId, doc)}
                    className="inline-flex h-8 items-center justify-center rounded-lg bg-[#4236FB] px-2.5 text-xs font-semibold text-white"
                  >
                    Download
                  </a>
                  {onRemoveExisting ? (
                    <button
                      type="button"
                      className="font-semibold text-red-600 hover:text-red-700"
                      onClick={() => onRemoveExisting(doc.field, doc.index)}
                    >
                      Remove
                    </button>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className={`min-w-0 rounded-2xl border bg-white p-4 sm:p-5 ${error || pickError ? "border-red-300" : "border-slate-200"}`}>
        <p className="mb-1 text-base font-semibold text-slate-900">Upload all documents</p>
        <p className="mb-3 text-xs text-slate-500">PDF, JPEG or PNG, up to 10 MB each.</p>

        <div className={`rounded-xl border border-dashed p-4 ${error || pickError ? "border-red-300 bg-red-50/40" : "border-slate-300 bg-slate-50"}`}>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className={`${ADMIN_BTN_PRIMARY} h-10 px-4`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              Upload File
            </button>
            <span className="min-w-0 truncate text-sm text-slate-600">
              {files.length > 1 ? `${files.length} files selected` : files.length === 1 ? files[0].name : "No file selected"}
            </span>
          </div>

          {files.length > 0 ? (
            <ul className="uploaded-document-list mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {files.map((file, index) => {
                const key = documentFileKey(file);
                const shown = Boolean(visiblePasswords[key]);
                return (
                  <li key={`${key}-${index}`} className="min-w-0 rounded-xl border border-slate-200 bg-white p-3">
                    <div className="flex items-center justify-between gap-2 text-sm text-slate-700">
                      <span className="min-w-0 truncate">{file.name}</span>
                      <button
                        type="button"
                        className="shrink-0 font-semibold text-red-600 hover:text-red-700"
                        onClick={() => onFilesChange(files.filter((_, itemIndex) => itemIndex !== index))}
                      >
                        Remove
                      </button>
                    </div>
                    <label className="mt-2 block">
                      <span className="mb-1 block text-sm text-slate-700">File password (optional)</span>
                      <span className="relative block">
                        <input
                          type={shown ? "text" : "password"}
                          value={passwords[key] ?? ""}
                          autoComplete="off"
                          maxLength={120}
                          className={`${ADMIN_INPUT} h-9 py-1.5 pr-10`}
                          onChange={(event) => onPasswordChange(key, event.target.value)}
                        />
                        <button
                          type="button"
                          className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-500 hover:text-slate-800"
                          onClick={() => setVisiblePasswords((current) => ({ ...current, [key]: !current[key] }))}
                          aria-label={shown ? "Hide password" : "Show password"}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                        </button>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          ) : null}

          <input
            ref={inputRef}
            type="file"
            accept={APPLY_DOC_ACCEPT}
            multiple
            className="sr-only"
            onChange={(event) => {
              pick(event.target.files);
              event.target.value = "";
            }}
          />
        </div>
        {pickError || error ? <p className="mt-2 text-xs text-red-600">{pickError || error}</p> : null}
      </div>
    </div>
  );
}
