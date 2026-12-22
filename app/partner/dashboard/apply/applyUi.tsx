"use client";

import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";
import {
  ADMIN_BTN_PRIMARY,
  ADMIN_BTN_SECONDARY,
  ADMIN_INPUT,
  ADMIN_LABEL,
} from "@/app/components/shared/crm/ui";
import CibilBandSelect, { STANDARD_CIBIL_OPTIONS, VEHICLE_CIBIL_OPTIONS } from "@/app/components/leads/CibilBandSelect";
import { MSG_CIBIL_BELOW, MSG_CIBIL_BELOW_680 } from "@/app/lib/leads/leadForm";

/** Two fields per row on tablet/desktop; if the last field is alone, it uses the full row. */
export const APPLY_FIELDS_GRID =
  "apply-fields-grid grid min-w-0 gap-5 sm:grid-cols-2 [&>*]:min-w-0 sm:[&>:last-child:nth-child(odd)]:col-span-2";

/** Centered product name — gradient text + bottom outline (public apply pages). */
export function ApplyProductHeading({
  title,
  as: Tag = "h1",
  className = "",
}: {
  title: string;
  as?: "h1" | "h2" | "p";
  className?: string;
}) {
  const name = title.trim();
  if (!name) return null;
  return (
    <Tag
      className={`mx-auto mb-5 max-w-xl border-b-2 border-[#4236FB]/35 pb-3 text-center text-2xl font-extrabold tracking-tight sm:mb-6 sm:pb-3.5 sm:text-3xl md:text-4xl ${className}`}
    >
      <span className="theme-gradient-text">{name}</span>
    </Tag>
  );
}

/** Shared multistep progress bar (panel + public apply). */
export function ApplyStepProgress({
  steps,
  step,
  maxReached,
  onGoTo,
}: {
  steps: readonly string[];
  step: number;
  maxReached: number;
  onGoTo: (index: number) => void;
}) {
  return (
    <>
      <p className="mb-2 text-sm text-slate-500">
        Step {step + 1} of {steps.length}:{" "}
        <span className="font-semibold text-slate-900">{steps[step]}</span>
      </p>
      <div className="mb-5 flex min-w-0 gap-1.5 sm:mb-6 sm:gap-2">
        {steps.map((label, index) => {
          const active = index === step;
          const done = index < step;
          const allowed = index <= maxReached;
          return (
            <button
              key={`${label}-${index}`}
              type="button"
              disabled={!allowed}
              onClick={() => onGoTo(index)}
              className="min-w-0 flex-1 bg-transparent p-0 text-left disabled:cursor-default"
            >
              <span
                className={`block h-1.5 rounded-full sm:mb-2 ${
                  active || done ? "bg-[#4236FB]" : "bg-slate-200"
                }`}
              />
              <span
                className={`apply-step-label hidden truncate text-[13px] sm:block ${
                  active ? "font-semibold text-slate-900" : "text-slate-400"
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
}

/** Back / Next / Submit row shared by apply shell. */
export function ApplyStepFooter({
  step,
  isLast,
  submitting,
  isEdit,
  hideFooter,
  onBack,
  onNext,
}: {
  step: number;
  isLast: boolean;
  submitting: boolean;
  isEdit?: boolean;
  hideFooter?: boolean;
  onBack: () => void;
  onNext: () => void;
}) {
  if (hideFooter) return null;
  return (
    <div
      className={`apply-step-actions relative z-10 mt-6 flex border-t border-slate-100 pt-4 sm:mt-8 sm:pt-5 ${
        step === 0
          ? "justify-stretch sm:justify-end"
          : "flex-col-reverse gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"
      }`}
    >
      {step > 0 ? (
        <button
          type="button"
          className={`${ADMIN_BTN_SECONDARY} w-full sm:w-auto`}
          onClick={onBack}
          disabled={submitting}
        >
          Back
        </button>
      ) : null}
      {isLast ? (
        <SubmitApplicationButton
          submitting={submitting}
          onClick={onNext}
          label={isEdit ? "Save changes" : "Submit application"}
          pendingLabel={isEdit ? "Saving…" : "Submit application"}
          className={`${ADMIN_BTN_PRIMARY} inline-flex w-full items-center justify-center gap-2 sm:w-auto`}
          spinnerClassName="border-white/30 border-t-white"
        />
      ) : (
        <button
          type="button"
          className={`${ADMIN_BTN_PRIMARY} w-full sm:w-auto`}
          onClick={onNext}
          disabled={submitting}
        >
          Next Step <span aria-hidden>→</span>
        </button>
      )}
    </div>
  );
}

export function inputClass(hasError: boolean): string {
  const field = `${ADMIN_INPUT} min-h-12`;
  return hasError ? `${field} border-red-400 focus:border-red-500 focus:ring-red-500/20` : field;
}

export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 break-words text-xs text-red-600">{message}</p>;
}

export function SubmitSpinner({ className = "border-white/30 border-t-white" }: { className?: string }) {
  return (
    <span
      className={`inline-block h-4 w-4 shrink-0 animate-spin rounded-full border-2 ${className}`}
      aria-hidden
    />
  );
}

/** Primary submit CTA with spinning loader while DB + files upload. */
export function SubmitApplicationButton({
  submitting,
  onClick,
  className,
  spinnerClassName = "border-[#4236FB]/30 border-t-[#4236FB]",
  label = "Submit application",
  pendingLabel = "Submit application",
}: {
  submitting: boolean;
  onClick: () => void;
  className?: string;
  spinnerClassName?: string;
  label?: string;
  pendingLabel?: string;
}) {
  return (
    <button type="button" onClick={onClick} disabled={submitting} className={className} aria-busy={submitting}>
      {submitting ? (
        <>
          <SubmitSpinner className={spinnerClassName} />
          <span>{pendingLabel}</span>
        </>
      ) : (
        label
      )}
    </button>
  );
}

export function FieldHint({ children }: { children?: ReactNode }) {
  if (!children) return null;
  return <p className="mt-1.5 text-xs text-slate-500">{children}</p>;
}

type Choice<T extends string> = { value: T; label: string };

export function ChoicePills<T extends string>({
  label,
  options,
  value,
  error,
  notice,
  onChange,
  className,
}: {
  label: string;
  options: readonly Choice<T>[];
  value: string;
  error?: string;
  notice?: string;
  onChange: (value: T) => void;
  className?: string;
}) {
  const message = notice || error;
  return (
    <div className={`flex flex-col gap-2 ${className ?? ""}`}>
      <p className={ADMIN_LABEL}>{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const selected = value === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              className={`inline-flex max-w-full items-center gap-2 rounded-full border px-3 py-2 text-sm font-medium transition sm:px-4 ${
                selected
                  ? "border-[#4236FB] bg-[#EEF0FF] text-[#4236FB]"
                  : message
                    ? "border-red-300 bg-white text-slate-700"
                    : "border-slate-200 bg-white text-slate-700 hover:border-[#4236FB]/40"
              }`}
            >
              <span
                className={`inline-flex h-3.5 w-3.5 items-center justify-center rounded-full border ${
                  selected ? "border-[#4236FB]" : "border-slate-300"
                }`}
              >
                {selected ? <span className="h-2 w-2 rounded-full bg-[#4236FB]" /> : null}
              </span>
              {option.label}
            </button>
          );
        })}
      </div>
      <FieldError message={message} />
    </div>
  );
}

type TextFieldProps = {
  id: string;
  label: string;
  value: string;
  onValue: (value: string) => void;
  error?: string;
  hint?: ReactNode;
  digits?: boolean;
  sanitize?: (value: string) => string;
  inputClassName?: string;
  wrapperClassName?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "value" | "onChange" | "className">;

export function TextField({
  id,
  label,
  value,
  onValue,
  error,
  hint,
  digits = false,
  sanitize,
  inputClassName,
  wrapperClassName,
  disabled,
  ...rest
}: TextFieldProps) {
  return (
    <div className={`flex flex-col gap-2 ${wrapperClassName ?? ""}`}>
      <label htmlFor={id} className={ADMIN_LABEL}>
        {label}
      </label>
      <input
        id={id}
        value={value}
        {...rest}
        disabled={disabled}
        className={`${inputClass(Boolean(error))} disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400 ${inputClassName ?? ""}`}
        onChange={(event) => {
          const raw = digits ? event.target.value.replace(/\D/g, "") : event.target.value;
          const next = sanitize ? sanitize(raw) : raw;
          const limit = typeof rest.maxLength === "number" ? rest.maxLength : undefined;
          onValue(limit ? next.slice(0, limit) : next);
        }}
      />
      {error ? <FieldError message={error} /> : <FieldHint>{hint}</FieldHint>}
    </div>
  );
}

type SelectFieldProps = {
  id: string;
  label: string;
  value: string;
  onValue: (value: string) => void;
  options: readonly (string | Choice<string>)[];
  placeholder?: string;
  error?: string;
  notice?: string;
  hint?: ReactNode;
  wrapperClassName?: string;
} & Omit<SelectHTMLAttributes<HTMLSelectElement>, "id" | "value" | "onChange" | "className">;

export function SelectField({
  id,
  label,
  value,
  onValue,
  options,
  placeholder = "Select",
  error,
  notice,
  hint,
  wrapperClassName,
  ...rest
}: SelectFieldProps) {
  const message = notice || error;
  return (
    <div className={`flex flex-col gap-2 ${wrapperClassName ?? ""}`}>
      <label htmlFor={id} className={ADMIN_LABEL}>
        {label}
      </label>
      <select
        id={id}
        value={value}
        className={inputClass(Boolean(message))}
        onChange={(event) => onValue(event.target.value)}
        {...rest}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => {
          const item = typeof option === "string" ? { value: option, label: option } : option;
          return (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          );
        })}
      </select>
      {message ? <FieldError message={message} /> : <FieldHint>{hint}</FieldHint>}
    </div>
  );
}

export function ReviewBlock({
  title,
  onChange,
  rows,
  children,
}: {
  title: string;
  onChange: () => void;
  rows?: { label: string; value: string }[];
  children?: ReactNode;
}) {
  return (
    <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="mb-3 flex items-start justify-between gap-3">
        <p className="min-w-0 text-base font-semibold text-slate-900">{title}</p>
        <button type="button" onClick={onChange} className="shrink-0 text-sm font-semibold text-[#4236FB] hover:underline">
          Change
        </button>
      </div>
      {rows?.length ? (
        <dl className="divide-y divide-slate-100">
          {rows.map((row) => (
            <div
              key={row.label}
              className="flex flex-col gap-0.5 py-2.5 text-sm first:pt-0 last:pb-0 sm:flex-row sm:justify-between sm:gap-4"
            >
              <dt className="shrink-0 text-slate-500">{row.label}</dt>
              <dd className="min-w-0 break-words font-semibold text-slate-900 sm:text-right">{row.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {children}
    </div>
  );
}

export function DocChip({
  label,
  file,
  files,
  kept,
}: {
  label: string;
  file?: File;
  files?: File[];
  /** Show chip for a document already stored on the lead (edit mode). */
  kept?: boolean;
}) {
  const list = files?.length ? files : file ? [file] : [];
  if (!list.length && !kept) return null;
  return (
    <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800">
      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" className="shrink-0" aria-hidden>
        <path d="M20 6 9 17l-5-5" />
      </svg>
      <span className="truncate">
        {kept && !list.length ? `${label}: on file` : `${label}: ${list.map((item) => item.name).join(", ")}`}
      </span>
    </span>
  );
}

export function cibilChoices(vehicle: boolean) {
  return vehicle ? VEHICLE_CIBIL_OPTIONS : STANDARD_CIBIL_OPTIONS;
}

export function cibilScoreLabel(value: string, vehicle: boolean): string {
  return cibilChoices(vehicle).find((option) => option.value === value)?.text ?? "—";
}

export function cibilRejectMessage(value: string, vehicle: boolean): string | undefined {
  if (vehicle && value === "below_680") return MSG_CIBIL_BELOW_680;
  if (!vehicle && value === "below_700") return MSG_CIBIL_BELOW;
  return undefined;
}

export function CibilScoreField({
  id,
  value,
  error,
  vehicle = false,
  onChange,
  className,
}: {
  id: string;
  value: string;
  error?: string;
  vehicle?: boolean;
  onChange: (value: string) => void;
  className?: string;
}) {
  const rejected = cibilRejectMessage(value, vehicle);
  return (
    <div className={`flex flex-col gap-2 ${className ?? ""}`}>
      <label htmlFor={id} className={ADMIN_LABEL}>
        CIBIL score
      </label>
      <CibilBandSelect
        id={id}
        value={value}
        options={cibilChoices(vehicle)}
        className={inputClass(Boolean(error || rejected))}
        onChange={onChange}
      />
      <FieldError message={rejected || error} />
    </div>
  );
}
