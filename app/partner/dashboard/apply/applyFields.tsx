"use client";

import { INDIA_STATES } from "@/app/lib/india/states";
import { sanitizeMobileInput } from "@/app/lib/validation";
import { SelectField, TextField } from "./applyUi";
import { dobError, isoShiftYears } from "./partnerApplyModel";
import { usePartnerApply } from "./partnerApplyContext";

type ValueField = {
  id: string;
  value: string;
  error?: string;
  onValue: (value: string) => void;
  wrapperClassName?: string;
};

export function ApplyNameField({ id, value, error, onValue, wrapperClassName }: ValueField) {
  return (
    <TextField
      id={id}
      label="Full name"
      autoComplete="name"
      value={value}
      placeholder="Customer full name"
      error={error}
      wrapperClassName={wrapperClassName}
      onValue={onValue}
    />
  );
}

export function ApplyMobileField({
  id,
  label = "Mobile number",
  value,
  error,
  onValue,
  wrapperClassName,
}: ValueField & { label?: string }) {
  return (
    <TextField
      id={id}
      label={label}
      type="tel"
      inputMode="numeric"
      autoComplete="tel"
      value={value}
      placeholder="10-digit mobile"
      error={error}
      sanitize={sanitizeMobileInput}
      wrapperClassName={wrapperClassName}
      onValue={onValue}
    />
  );
}

export function ApplyEmailField({ id, value, error, onValue, wrapperClassName }: ValueField) {
  return (
    <TextField
      id={id}
      label="Email"
      type="email"
      autoComplete="email"
      value={value}
      placeholder="name@email.com"
      error={error}
      sanitize={(next) => next.trim()}
      wrapperClassName={wrapperClassName}
      onValue={onValue}
    />
  );
}

export function ApplyPincodeField({
  id,
  label = "Pincode",
  value,
  error,
  hint,
  placeholder = "6-digit pincode",
  autoComplete,
  onValue,
  wrapperClassName,
}: ValueField & { label?: string; hint?: string; placeholder?: string; autoComplete?: string }) {
  return (
    <TextField
      id={id}
      label={label}
      type="text"
      inputMode="numeric"
      autoComplete={autoComplete}
      digits
      maxLength={6}
      value={value}
      placeholder={placeholder}
      error={error || hint}
      wrapperClassName={wrapperClassName}
      onValue={onValue}
    />
  );
}

export function ApplyDobField({ id, value, error, onValue, wrapperClassName }: ValueField) {
  return (
    <TextField
      id={id}
      label="Date of birth"
      type="date"
      min={isoShiftYears(-80)}
      max={isoShiftYears(-18)}
      value={value}
      error={error || (value ? dobError(value) : undefined)}
      wrapperClassName={wrapperClassName}
      onValue={onValue}
    />
  );
}

export function ApplyPanField({ id, value, error, onValue, wrapperClassName }: ValueField) {
  return (
    <TextField
      id={id}
      label="PAN card number"
      autoComplete="off"
      value={value}
      maxLength={10}
      placeholder="ABCDE1234F"
      error={error}
      inputClassName="uppercase"
      sanitize={(next) => next.replace(/[^a-zA-Z0-9]/g, "").slice(0, 10).toUpperCase()}
      wrapperClassName={wrapperClassName}
      onValue={onValue}
    />
  );
}

export function ApplyStreetField({
  id,
  label,
  value,
  error,
  placeholder,
  autoComplete = "street-address",
  onValue,
  wrapperClassName,
}: ValueField & { label: string; placeholder: string; autoComplete?: string }) {
  return (
    <TextField
      id={id}
      label={label}
      type="text"
      autoComplete={autoComplete}
      value={value}
      placeholder={placeholder}
      error={error}
      wrapperClassName={wrapperClassName}
      onValue={onValue}
    />
  );
}

export function ApplyAmountField({
  id,
  label,
  value,
  error,
  placeholder,
  onValue,
  wrapperClassName,
}: ValueField & { label: string; placeholder: string }) {
  return (
    <TextField
      id={id}
      label={label}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      digits
      value={value}
      placeholder={placeholder}
      error={error}
      wrapperClassName={wrapperClassName}
      onValue={onValue}
    />
  );
}

type PlaceFields = {
  cityId: string;
  cityValue: string;
  cityError?: string;
  onCity: (value: string) => void;
  cityAutoComplete?: string;
  pinId: string;
  pinValue: string;
  pinError?: string;
  pinHint?: string;
  onPin: (value: string) => void;
  pinAutoComplete?: string;
  stateId: string;
  stateValue: string;
  stateError?: string;
  onState: (value: string) => void;
  statePlaceholder?: string;
  stateClassName?: string;
};

export function ApplyCityPinState({
  cityId,
  cityValue,
  cityError,
  onCity,
  cityAutoComplete,
  pinId,
  pinValue,
  pinError,
  pinHint,
  onPin,
  pinAutoComplete,
  stateId,
  stateValue,
  stateError,
  onState,
  statePlaceholder = "Select state",
  stateClassName,
}: PlaceFields) {
  return (
    <>
      <TextField
        id={cityId}
        label="City"
        type="text"
        autoComplete={cityAutoComplete}
        value={cityValue}
        placeholder="City"
        error={cityError}
        onValue={onCity}
      />
      <ApplyPincodeField
        id={pinId}
        value={pinValue}
        error={pinError}
        hint={pinHint}
        autoComplete={pinAutoComplete}
        onValue={onPin}
      />
      <div className={stateClassName}>
        <SelectField
          id={stateId}
          label="State"
          options={INDIA_STATES}
          value={stateValue}
          placeholder={statePlaceholder}
          error={stateError}
          onValue={onState}
        />
      </div>
    </>
  );
}

export function ApplyOwnedOrRented({
  id,
  label,
  value,
  error,
  onValue,
  wrapperClassName,
}: {
  id: string;
  label: string;
  value: string;
  error?: string;
  onValue: (value: "owned" | "rented" | "") => void;
  wrapperClassName?: string;
}) {
  return (
    <SelectField
      id={id}
      label={label}
      wrapperClassName={wrapperClassName}
      options={[
        { value: "owned", label: "Owned" },
        { value: "rented", label: "Rented" },
      ]}
      value={value}
      placeholder="Select"
      error={error}
      onValue={(next) => onValue(next === "owned" || next === "rented" ? next : "")}
    />
  );
}

export function ApplyExistingLoanFields() {
  const { existingLoan, setExistingLoan, monthlyLoan, setMonthlyLoan, errors, clearError } = usePartnerApply();

  function choose(value: string) {
    if (value !== "yes" && value !== "no") return;
    setExistingLoan(value);
    setMonthlyLoan(value === "no" ? "0" : monthlyLoan === "0" ? "" : monthlyLoan);
    clearError("existingLoan");
    clearError("monthlyLoan");
  }

  return (
    <>
      <SelectField
        id="az-apply-existing-loan"
        label="Existing loan"
        options={[
          { value: "yes", label: "Yes" },
          { value: "no", label: "No" },
        ]}
        value={existingLoan}
        placeholder="Select"
        error={errors.existingLoan}
        onValue={choose}
      />
      <TextField
        id="az-apply-monthly-loan"
        label="How much loan goes every month?"
        inputMode="numeric"
        autoComplete="off"
        digits
        disabled={existingLoan !== "yes"}
        value={existingLoan === "no" ? "0" : monthlyLoan}
        placeholder={existingLoan === "yes" ? "e.g. 8000" : "0"}
        error={errors.monthlyLoan}
        onValue={(value) => {
          setMonthlyLoan(value);
          clearError("monthlyLoan");
        }}
      />
    </>
  );
}
