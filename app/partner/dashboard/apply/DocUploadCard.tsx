"use client";

import { useRef, useState } from "react";
import { ADMIN_BTN_PRIMARY, ADMIN_INPUT } from "@/app/components/shared/crm/ui";

export const APPLY_DOC_MAX_BYTES = 10 * 1024 * 1024;
export const APPLY_DOC_ACCEPT = "image/jpeg,image/png,application/pdf";
export const APPLY_PHOTO_ACCEPT = "image/jpeg,image/png";

export function isAllowedApplyFile(file: File, imagesOnly = false): boolean {
  const type = file.type.toLowerCase();
  if (imagesOnly) return type === "image/jpeg" || type === "image/png";
  return type === "image/jpeg" || type === "image/png" || type === "application/pdf";
}

export default function DocUploadCard({
  title,
  hint,
  required = false,
  optional = false,
  files,
  multiple = false,
  maxFiles = 1,
  accept,
  error,
  note,
  onChange,
  password,
  onPasswordChange,
}: {
  title: string;
  hint: string;
  required?: boolean;
  optional?: boolean;
  files: File[];
  multiple?: boolean;
  maxFiles?: number;
  accept: string;
  error?: string;
  note?: string;
  onChange: (files: File[]) => void;
  password?: string;
  onPasswordChange?: (value: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [showPassword, setShowPassword] = useState(false);
  const chosen = files[0]?.name ?? "No file chosen";

  function pick(list: FileList | null) {
    const incoming = Array.from(list ?? []);
    if (!multiple) {
      onChange(incoming.slice(0, maxFiles));
      return;
    }
    const merged = [...files];
    for (const file of incoming) {
      if (merged.length >= maxFiles) break;
      const exists = merged.some(
        (item) => item.name === file.name && item.size === file.size && item.lastModified === file.lastModified,
      );
      if (!exists) merged.push(file);
    }
    onChange(merged);
  }

  return (
    <div className={`rounded-2xl border bg-white p-4 sm:p-5 ${error ? "border-red-300" : "border-slate-200"}`}>
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <p className="text-base font-semibold text-slate-900">{title}</p>
          <p className="mt-0.5 text-xs text-slate-500">{hint}</p>
          {note ? <p className="mt-1 text-sm font-bold text-red-600">{note}</p> : null}
        </div>
        {required ? (
          <span className="shrink-0 rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
            Required
          </span>
        ) : null}
        {optional ? (
          <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
            Optional
          </span>
        ) : null}
      </div>

      <div className={`rounded-xl border border-dashed p-4 ${error ? "border-red-300 bg-red-50/40" : "border-slate-300 bg-slate-50"}`}>
        <p className="mb-2 text-sm font-medium text-slate-800">{multiple ? "Choose files" : "Choose a file"}</p>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 shadow-sm hover:bg-slate-50"
          >
            Choose File
          </button>
          <span className="min-w-0 truncate text-sm text-slate-500">
            {files.length > 1 ? `${files.length} files chosen` : chosen}
          </span>
        </div>
        {multiple && files.length > 0 ? (
          <ul className="mt-2 space-y-1 text-xs text-slate-600">
            {files.map((file, index) => (
              <li key={`${file.name}-${file.size}-${index}`} className="flex items-center justify-between gap-2">
                <span className="min-w-0 truncate">{file.name}</span>
                <button
                  type="button"
                  className="shrink-0 font-semibold text-red-600 hover:text-red-700"
                  onClick={() => onChange(files.filter((_, itemIndex) => itemIndex !== index))}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        {onPasswordChange ? (
          <label className="mt-3 block">
            <span className="mb-1.5 block text-sm text-slate-700">File password (optional)</span>
            <span className="relative block">
              <input
                type={showPassword ? "text" : "password"}
                value={password ?? ""}
                autoComplete="off"
                className={`${ADMIN_INPUT} pr-10`}
                onChange={(e) => onPasswordChange(e.target.value)}
              />
              <button
                type="button"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-500 hover:text-slate-800"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                  {showPassword ? (
                    <>
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </>
                  ) : (
                    <>
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z" />
                      <circle cx="12" cy="12" r="3" />
                    </>
                  )}
                </svg>
              </button>
            </span>
          </label>
        ) : null}
        <button
          type="button"
          className={`${ADMIN_BTN_PRIMARY} mt-4 h-10 px-4`}
          onClick={() => inputRef.current?.click()}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
          Upload
        </button>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          className="sr-only"
          onChange={(e) => {
            pick(e.target.files);
            e.target.value = "";
          }}
        />
      </div>
      {error ? <p className="mt-2 text-xs text-red-600">{error}</p> : null}
    </div>
  );
}
