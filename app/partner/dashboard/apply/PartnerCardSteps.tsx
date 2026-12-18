"use client";

import { ADMIN_LABEL } from "@/app/components/shared/crm/ui";
import { CREDIT_CARD_KIND_OPTIONS, MIN_NET_MONTHLY_INCOME } from "@/app/lib/leads/leadForm";
import DocUploadCard, { APPLY_DOC_ACCEPT } from "./DocUploadCard";
import VehicleCategorySelect from "@/app/components/leads/VehicleCategorySelect";
import { ApplyAmountField, ApplyDobField, ApplyEmailField, ApplyMobileField, ApplyNameField, ApplyPincodeField } from "./applyFields";
import {
  CibilScoreField,
  DocChip,
  FieldError,
  ReviewBlock,
  SelectField,
  SubmitApplicationButton,
  inputClass,
} from "./applyUi";
import { ExistingDocs } from "./PartnerDocsStep";
import { INSURANCE_APPLY_TYPES, TRANSFER_OPTIONS, salaryError } from "./partnerApplyModel";
import { usePartnerApply } from "./partnerApplyContext";

export function PartnerCardSteps() {
  const {
    isCreditCard,
    isInsurance,
    step,
    netSalary,
    setNetSalary,
    transferMode,
    setTransferMode,
    insuranceType,
    setInsuranceType,
    previousInsurance,
    setPreviousInsurance,
    creditCardKind,
    setCreditCardKind,
    fdAmount,
    setFdAmount,
    cibilBand,
    setCibilBand,
    fullName,
    setFullName,
    dob,
    setDob,
    phone,
    setPhone,
    email,
    setEmail,
    city,
    pincode,
    setPincode,
    state,
    panDoc,
    setPanDoc,
    aadhaarDoc,
    setAadhaarDoc,
    vehicleRc,
    setVehicleRc,
    otherDoc,
    setOtherDoc,
    errors,
    homePin,
    insuranceNeedsRc,
    clearError,
    goTo,
    goNext,
    submitting,
    isEdit,
    isPublic,
    hasExistingDoc,
    editLeadId,
    existingDocuments,
  } = usePartnerApply();
  return (
    <>
    {isCreditCard && step === 0 ? (
          <div className="grid min-w-0 gap-5 sm:grid-cols-2 [&>*]:min-w-0">
            <ApplyNameField id="az-cc-full-name" value={fullName} error={errors.fullName} onValue={(value) => { setFullName(value); clearError("fullName"); }} />
            <ApplyMobileField id="az-cc-phone" value={phone} error={errors.phone} onValue={(value) => { setPhone(value); clearError("phone"); }} />
            <div>
              <label htmlFor="az-cc-kind" className={ADMIN_LABEL}>
                Card type
              </label>
              <VehicleCategorySelect
                id="az-cc-kind"
                value={creditCardKind}
                options={[...CREDIT_CARD_KIND_OPTIONS]}
                placeholder="Select card type"
                requiredMessage="Select card type."
                className={inputClass(Boolean(errors.creditCardKind))}
                onChange={(value) => {
                  const next = value === "fd" || value === "normal" ? value : "";
                  setCreditCardKind(next);
                  clearError("creditCardKind");
                  if (next === "fd") {
                    setCibilBand("");
                    clearError("cibilBand");
                  }
                  if (next === "normal") {
                    setFdAmount("");
                    clearError("fdAmount");
                  }
                }}
              />
              <FieldError message={errors.creditCardKind} />
            </div>
            <div>
              {creditCardKind === "normal" ? (
                <CibilScoreField
                  id="az-cc-cibil"
                  value={cibilBand}
                  error={errors.cibilBand}
                  onChange={(value) => {
                    setCibilBand(value);
                    clearError("cibilBand");
                  }}
                />
              ) : (
                <>
                  <label htmlFor="az-cc-fd-amount" className={ADMIN_LABEL}>
                    {creditCardKind === "fd" ? "FD amount" : "FD amount / CIBIL"}
              </label>
              <input
                    id="az-cc-fd-amount"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                    disabled={!creditCardKind}
                    className={`${inputClass(Boolean(errors.fdAmount))} disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400`}
                    value={fdAmount}
                    placeholder={creditCardKind === "fd" ? "Minimum 5000" : "Select card type first"}
                onChange={(e) => {
                      setFdAmount(e.target.value.replace(/\D/g, "").slice(0, 10));
                      clearError("fdAmount");
                    }}
                  />
                  <FieldError message={errors.fdAmount} />
                </>
              )}
            </div>
          </div>
        ) : isCreditCard && step === 1 ? (
          <div className="grid min-w-0 gap-5 sm:grid-cols-2 [&>*]:min-w-0">
            <ApplyEmailField id="az-cc-email" value={email} error={errors.email} onValue={(value) => { setEmail(value); clearError("email"); }} />
            <ApplyPincodeField id="az-cc-pincode" value={pincode} error={errors.pincode} autoComplete="postal-code" onValue={(value) => { setPincode(value); clearError("pincode"); }} />
            <ApplyDobField id="az-cc-dob" value={dob} error={errors.dob} onValue={(value) => { setDob(value); clearError("dob"); }} />
            <ApplyAmountField
              id="az-cc-income"
              label="Net monthly income"
              value={netSalary}
              placeholder="e.g. 35000"
              error={errors.netSalary || (netSalary ? salaryError(netSalary, MIN_NET_MONTHLY_INCOME, "income") : undefined)}
              onValue={(value) => { setNetSalary(value); clearError("netSalary"); }}
            />
            <SelectField
              id="az-cc-salary-paid-by"
              label="Salary paid by"
              options={TRANSFER_OPTIONS}
              value={transferMode}
              placeholder="Select"
              error={errors.transferMode}
              onValue={(value) => {
                setTransferMode(value as typeof transferMode);
                clearError("transferMode");
              }}
            />
          </div>
        ) : isInsurance && step === 0 ? (
          <div className="grid min-w-0 gap-5 sm:grid-cols-2 [&>*]:min-w-0">
            <SelectField
              id="az-ins-type"
              label="Insurance type"
              options={INSURANCE_APPLY_TYPES}
              value={insuranceType}
              placeholder="Select insurance type"
              error={errors.insuranceType}
              onValue={(value) => {
                const next = INSURANCE_APPLY_TYPES.some((option) => option.value === value) ? value : "";
                setInsuranceType(next as typeof insuranceType);
                clearError("insuranceType");
                if (next === "health") clearError("vehicleRc");
              }}
            />
            <ApplyNameField id="az-ins-full-name" value={fullName} error={errors.fullName} onValue={(value) => { setFullName(value); clearError("fullName"); }} />
            <ApplyMobileField id="az-ins-phone" value={phone} error={errors.phone} onValue={(value) => { setPhone(value); clearError("phone"); }} />
            <ApplyEmailField id="az-ins-email" value={email} error={errors.email} onValue={(value) => { setEmail(value); clearError("email"); }} />
            <ApplyPincodeField
              id="az-ins-pincode"
              value={pincode}
              error={errors.pincode}
              hint={!homePin.looking && !homePin.fill ? homePin.hint : undefined}
              autoComplete="postal-code"
              onValue={(value) => { setPincode(value); clearError("pincode"); }}
            />
          </div>
        ) : isInsurance && step === 1 ? (
          <div className="grid min-w-0 gap-4 sm:grid-cols-2 [&>*]:min-w-0">
            <div className="min-w-0 space-y-2">
              <ExistingDocs leadId={editLeadId} field="panDoc" docs={existingDocuments} />
              <DocUploadCard
                title="PAN card"
                hint={
                  hasExistingDoc("panDoc")
                    ? "Upload only to replace. Existing file is kept if you skip."
                    : "PDF, JPEG or PNG, up to 10 MB. One image."
                }
                required={!hasExistingDoc("panDoc")}
                optional={hasExistingDoc("panDoc")}
                files={panDoc}
                accept={APPLY_DOC_ACCEPT}
                error={errors.panDoc}
                onChange={(files) => {
                  setPanDoc(files.slice(0, 1));
                  clearError("panDoc");
                }}
              />
            </div>
            <div className="min-w-0 space-y-2">
              <ExistingDocs leadId={editLeadId} field="aadhaarDoc" docs={existingDocuments} />
              <DocUploadCard
                title="Aadhaar card (front & back)"
                hint={
                  hasExistingDoc("aadhaarDoc")
                    ? "Upload only to replace. Existing file is kept if you skip."
                    : "PDF, JPEG or PNG, up to 10 MB. Front and back (max 2)."
                }
                required={!hasExistingDoc("aadhaarDoc")}
                optional={hasExistingDoc("aadhaarDoc")}
                files={aadhaarDoc}
                multiple
                maxFiles={2}
                accept={APPLY_DOC_ACCEPT}
                error={errors.aadhaarDoc}
                onChange={(files) => {
                  setAadhaarDoc(files.slice(0, 2));
                  clearError("aadhaarDoc");
                }}
              />
            </div>
            {insuranceNeedsRc ? (
              <div className="min-w-0 space-y-2">
                <ExistingDocs leadId={editLeadId} field="vehicleRc" docs={existingDocuments} />
                <DocUploadCard
                  title="Vehicle RC"
                  hint={
                    hasExistingDoc("vehicleRc")
                      ? "Upload only to replace. Existing file is kept if you skip."
                      : "PDF, JPEG or PNG, up to 10 MB."
                  }
                  required={!hasExistingDoc("vehicleRc")}
                  optional={hasExistingDoc("vehicleRc")}
                  files={vehicleRc}
                  accept={APPLY_DOC_ACCEPT}
                  error={errors.vehicleRc}
                  onChange={(files) => {
                    setVehicleRc(files.slice(0, 1));
                    clearError("vehicleRc");
                  }}
                />
              </div>
            ) : null}
            <div className="min-w-0 space-y-2">
              <ExistingDocs leadId={editLeadId} field="previousInsurance" docs={existingDocuments} />
              <DocUploadCard
                title="Previous insurance copy"
                hint="PDF, JPEG or PNG, up to 10 MB. Optional."
                optional
                files={previousInsurance}
                accept={APPLY_DOC_ACCEPT}
                error={errors.previousInsurance}
                onChange={(files) => {
                  setPreviousInsurance(files.slice(0, 1));
                  clearError("previousInsurance");
                }}
              />
            </div>
            <div className="min-w-0 space-y-2">
              <ExistingDocs leadId={editLeadId} field="otherDoc" docs={existingDocuments} />
              <DocUploadCard
                title="Other document"
                hint="PDF, JPEG or PNG, up to 10 MB. Optional extra document."
                optional
                files={otherDoc}
                multiple
                maxFiles={5}
                accept={APPLY_DOC_ACCEPT}
                error={errors.otherDoc}
                onChange={(files) => {
                  setOtherDoc(files.slice(0, 5));
                  clearError("otherDoc");
                }}
              />
            </div>
          </div>
        ) : isInsurance && step === 2 ? (
          <div className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="order-2 min-w-0 space-y-4 lg:order-1">
              <ReviewBlock
                title="Insurance"
                onChange={() => goTo(0)}
                rows={[
                  {
                    label: "Insurance type",
                    value: INSURANCE_APPLY_TYPES.find((option) => option.value === insuranceType)?.label ?? "—",
                  },
                  { label: "Full name", value: fullName.trim() || "—" },
                  { label: "Mobile number", value: phone || "—" },
                  { label: "Email", value: email || "—" },
                  { label: "Pincode", value: pincode || "—" },
                  { label: "City", value: city && state ? `${city}, ${state}` : city || "—" },
                ]}
              />
              <ReviewBlock title="Documents" onChange={() => goTo(1)}>
                <div className="flex flex-wrap gap-2">
                  <DocChip label="PAN card" file={panDoc[0]} />
                  <DocChip label="Aadhaar card" files={aadhaarDoc} />
                  {insuranceNeedsRc ? <DocChip label="Vehicle RC" file={vehicleRc[0]} /> : null}
                  <DocChip label="Previous insurance copy" file={previousInsurance[0]} />
                  <DocChip label="Other document" files={otherDoc} />
                </div>
              </ReviewBlock>
            </div>
            <div className="order-1 min-w-0 space-y-4 lg:sticky lg:top-4 lg:order-2">
              <div className="rounded-2xl bg-gradient-to-br from-[#4236FB] to-[#6D4CFF] p-5 text-white shadow-lg sm:p-6">
                <p className="text-xl font-bold">Ready to submit</p>
                <p className="mt-2 text-sm leading-6 text-indigo-100">
                  {isPublic
                    ? "Your application gets a Lead ID and goes to our team, who choose the insurer. Track status from your customer dashboard."
                    : "It gets a Lead ID and goes to our team, who choose the insurer. You follow every step in Leads."}
                </p>
                <SubmitApplicationButton
                  submitting={submitting}
                  onClick={goNext}
                  label={isEdit ? "Save changes" : "Submit application"}
                  pendingLabel={isEdit ? "Saving…" : "Submit application"}
                  className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-[#4236FB] shadow-sm transition hover:bg-indigo-50 disabled:cursor-wait disabled:opacity-80"
                />
              </div>
            </div>
          </div>
        ) : null}
    </>
  );
}
