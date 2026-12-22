"use client";

import { ADMIN_BTN_SECONDARY } from "@/app/components/shared/crm/ui";
import { leadDocumentDownloadUrl } from "@/app/admin/dashboard/leads/leadDisplay";
import DocUploadCard, { APPLY_DOC_ACCEPT, APPLY_PHOTO_ACCEPT } from "./DocUploadCard";
import { DocChip, ReviewBlock, SubmitApplicationButton, cibilScoreLabel } from "./applyUi";
import { BT_OTHER_BANK } from "@/app/lib/leads/balanceTransferOptions";
import { BUSINESS_REGISTRATION, BUSINESS_TYPES, CAR_OWNERSHIP_OPTIONS, EMPLOYMENT_TYPES, LOAN_PURPOSES, TRANSFER_LABEL } from "./partnerApplyModel";
import { usePartnerApply } from "./partnerApplyContext";
import ReviewPreview from "./ReviewPreview";
import AllDocumentsUpload from "./AllDocumentsUpload";

export function ExistingDocs({
  leadId,
  field,
  docs,
}: {
  leadId: string;
  field: string;
  docs: { field: string; index: number; label: string; name: string }[];
}) {
  const current = field ? docs.filter((doc) => doc.field === field) : docs;
  if (!current.length || !leadId) return null;
  return (
    <ul className="mb-2 space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm">
      {current.map((doc) => (
        <li key={`${doc.field}-${doc.index}-${doc.name}`} className="flex flex-wrap items-center justify-between gap-2">
          <span className="min-w-0">
            <span className="font-medium text-slate-800">{doc.label}</span>
            <span className="mt-0.5 block truncate text-xs text-slate-500">{doc.name}</span>
          </span>
          <a
            href={leadDocumentDownloadUrl(leadId, doc)}
            className="inline-flex h-8 shrink-0 items-center justify-center rounded-lg bg-[#4236FB] px-2.5 text-xs font-semibold text-white"
          >
            Download
          </a>
        </li>
      ))}
    </ul>
  );
}

export function PartnerDocsStep() {
  const {
    isHomeLoan,
    isBalanceTransfer,
    isLoanAgainstCar,
    isVehicleLoan,
    vehicleOptions,
    step,
    isEdit,
    editLeadId,
    existingDocuments,
    hasExistingDoc,
    loanAmount,
    netSalary,
    transferMode,
    businessRegistration,
    yearlyTurnover,
    businessVintage,
    loanPurpose,
    btLoanType,
    btBank,
    btOtherBank,
    btBalance,
    btRate,
    btTopup,
    btEmiDuration,
    btEmiTrack,
    btEmployment,
    btIncome,
    btPropertyPincode,
    employmentType,
    vehicleType,
    carModel,
    carOwnership,
    carYear,
    existingCarLoan,
    pendingCarLoan,
    cibilBand,
    businessType,
    businessPlace,
    fullName,
    dob,
    phone,
    email,
    pan,
    homeAddress,
    city,
    pincode,
    state,
    houseType,
    companyName,
    companyAddress,
    workCity,
    workPincode,
    workState,
    panDoc,
    setPanDoc,
    aadhaarDoc,
    setAadhaarDoc,
    aadhaarPass,
    setAadhaarPass,
    photoDoc,
    setPhotoDoc,
    salarySlips,
    setSalarySlips,
    salaryPass,
    setSalaryPass,
    itrs,
    setItrs,
    itrPass,
    setItrPass,
    gstCert,
    setGstCert,
    gstPass,
    setGstPass,
    propertyPaper,
    setPropertyPaper,
    vehicleRc,
    setVehicleRc,
    bankStatement,
    setBankStatement,
    otherDoc,
    setOtherDoc,
    documentPasswords,
    setDocumentPassword,
    removedDocuments,
    removeExistingDocument,
    errors,
    hasIntro,
    useBusinessDetails,
    loanStep,
    customerStep,
    addressStep,
    workStep,
    docsStep,
    isLast,
    clearError,
    goTo,
    existingLoanRows,
    goNext,
    submitting,
    isPublic,
  } = usePartnerApply();

  const keepHint = (field: string) =>
    hasExistingDoc(field) ? "Upload only to replace. Existing file is kept if you skip." : undefined;

  return (
    <>
    {step === docsStep ? (
          <AllDocumentsUpload
            documents={[
              "PAN card",
              "Aadhaar card (front & back)",
              "Photo",
              ...(useBusinessDetails ? ["ITR", "GST/MSME certificate"] : ["Salary slips"]),
              "Bank statement (1 year)",
              ...(isHomeLoan ? ["Property paper"] : []),
              ...(isVehicleLoan ? ["Vehicle RC"] : []),
            ]}
              files={otherDoc}
            passwords={documentPasswords}
              error={errors.otherDoc}
            leadId={isEdit ? editLeadId : ""}
            existingDocuments={isEdit ? existingDocuments : []}
            onFilesChange={(files) => {
              setOtherDoc(files);
                clearError("otherDoc");
              }}
            onPasswordChange={setDocumentPassword}
            removedDocuments={removedDocuments}
            onRemoveExisting={removeExistingDocument}
          />
        ) : null}
        {isLast ? (
          <div className="min-w-0">
            <div className="min-w-0 space-y-4">
              <div className="rounded-2xl bg-gradient-to-br from-[#4236FB] to-[#6D4CFF] p-5 text-white shadow-lg sm:p-6">
                <p className="text-xl font-bold">{isEdit ? "Ready to save" : "Ready to submit"}</p>
                <p className="mt-2 text-sm leading-6 text-indigo-100">
                  {isEdit
                    ? "Your changes update this lead. New uploads replace that document type only."
                    : isPublic
                      ? "Your application gets a Lead ID and goes to our team, who choose the lender. Track status from your customer dashboard."
                      : "It gets a Lead ID and goes to our team, who choose the lender. You follow every step in Leads."}
                </p>
                <SubmitApplicationButton
                  submitting={submitting}
                  onClick={goNext}
                  label={isEdit ? "Save changes" : "Submit application"}
                  pendingLabel={isEdit ? "Savingâ€¦" : "Submit application"}
                  className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-[#4236FB] shadow-sm transition hover:bg-indigo-50 disabled:cursor-wait disabled:opacity-80"
                />
                <div className="mt-3">
                  <ReviewPreview>
              {hasIntro ? (
              <ReviewBlock
                  title={isLoanAgainstCar ? "Loan Against Car" : isVehicleLoan ? "New Vehicle Loan" : "Start"}
                onChange={() => goTo(0)}
                rows={[
                    ...(isBalanceTransfer
                      ? [
                          { label: "Existing Loan Type", value: btLoanType || "â€”" },
                          { label: "Current Bank / NBFC", value: btBank === BT_OTHER_BANK ? btOtherBank.trim() || BT_OTHER_BANK : btBank || "â€”" },
                          { label: "Remaining Loan Balance", value: btBalance || "â€”" },
                          { label: "Current Interest Rate", value: btRate || "â€”" },
                          { label: "Do You Also Need a Top-Up Loan?", value: btTopup || "â€”" },
                        ]
                      : isHomeLoan
                        ? [{ label: "Purpose of the loan", value: LOAN_PURPOSES.find((option) => option.value === loanPurpose)?.label ?? "â€”" }]
                        : []),
                    ...(isVehicleLoan && !isLoanAgainstCar
                      ? [{ label: "Vehicle type", value: vehicleOptions.find((option) => option.value === vehicleType)?.label ?? "â€”" }]
                      : []),
                    ...(isLoanAgainstCar
                      ? [
                          { label: "Car detail / model", value: carModel.trim() || "â€”" },
                          {
                            label: "Car ownership",
                            value: CAR_OWNERSHIP_OPTIONS.find((option) => option.value === carOwnership)?.label ?? "â€”",
                          },
                          { label: "Car manufacturing year", value: carYear || "â€”" },
                          {
                            label: "Is there any loan running on your car?",
                            value: existingCarLoan === "yes" ? "Yes" : existingCarLoan === "no" ? "No" : "â€”",
                          },
                          {
                            label: "How much loan is pending?",
                            value:
                              existingCarLoan === "no"
                                ? "â‚¹0"
                                : pendingCarLoan
                                  ? `â‚¹${Number(pendingCarLoan).toLocaleString("en-IN")}`
                                  : "â€”",
                          },
                        ]
                      : []),
                    ...(isBalanceTransfer
                      ? []
                      : [
                          { label: "Employment type", value: EMPLOYMENT_TYPES.find((option) => option.value === employmentType)?.label ?? "â€”" },
                          { label: "CIBIL score", value: cibilScoreLabel(cibilBand, isVehicleLoan) },
                        ]),
                  ]}
                />
              ) : null}
              <ReviewBlock
                title={useBusinessDetails ? "Loan and business" : "Loan and salary"}
                onChange={() => goTo(loanStep)}
                rows={
                  isBalanceTransfer
                    ? [
                        { label: "How Many EMIs Have You Paid So Far?", value: btEmiDuration || "â€”" },
                        { label: "EMI Payment Track (Last 12 Months)", value: btEmiTrack || "â€”" },
                        { label: "Employment type", value: btEmployment || "â€”" },
                        { label: "Monthly Net Income / Business Profit", value: btIncome || "â€”" },
                        { label: "Property Location Pincode", value: btPropertyPincode || "â€”" },
                        ...existingLoanRows,
                      ]
                    : useBusinessDetails
                    ? [
                        { label: "Required Loan Amount", value: loanAmount ? `â‚¹${Number(loanAmount).toLocaleString("en-IN")}` : "â€”" },
                        {
                          label: "Business registration",
                          value: BUSINESS_REGISTRATION.find((option) => option.value === businessRegistration)?.label ?? "â€”",
                        },
                        { label: "Yearly turnover", value: yearlyTurnover || "â€”" },
                        { label: "Business Vintage ( Business Age )", value: businessVintage || "â€”" },
                        ...(hasIntro ? [] : [{ label: "CIBIL score", value: cibilScoreLabel(cibilBand, false) }]),
                        ...existingLoanRows,
                      ]
                    : [
                  { label: "Required Loan Amount", value: loanAmount ? `â‚¹${Number(loanAmount).toLocaleString("en-IN")}` : "â€”" },
                  { label: "Net monthly salary", value: netSalary ? `â‚¹${Number(netSalary).toLocaleString("en-IN")}` : "â€”" },
                  { label: "Salary Transfer Mode", value: transferMode ? TRANSFER_LABEL[transferMode] : "â€”" },
                        ...(hasIntro ? [] : [{ label: "CIBIL score", value: cibilScoreLabel(cibilBand, false) }]),
                        ...existingLoanRows,
                      ]
                }
              />
              <ReviewBlock
                title="Customer"
                onChange={() => goTo(customerStep)}
                rows={[
                  { label: "Full name", value: fullName.trim() || "â€”" },
                  { label: "Date of birth", value: dob || "â€”" },
                  { label: "Mobile number", value: phone || "â€”" },
                  { label: "Email", value: email || "â€”" },
                  { label: "PAN card number", value: pan || "â€”" },
                ]}
              />
              <ReviewBlock
                title="Home"
                onChange={() => goTo(addressStep)}
                rows={[
                  { label: "Current home address", value: homeAddress.trim() || "â€”" },
                  { label: "City", value: city.trim() || "â€”" },
                  { label: "Pincode", value: pincode || "â€”" },
                  { label: "State", value: state || "â€”" },
                  { label: "House", value: houseType === "owned" ? "Owned" : houseType === "rented" ? "Rented" : "â€”" },
                ]}
              />
              <ReviewBlock
                title={useBusinessDetails ? "Business" : "Work"}
                onChange={() => goTo(workStep)}
                rows={
                  useBusinessDetails
                    ? [
                        { label: "Business name", value: companyName.trim() || "â€”" },
                        { label: "Business type", value: BUSINESS_TYPES.find((option) => option.value === businessType)?.label ?? "â€”" },
                        { label: "Address", value: companyAddress.trim() || "â€”" },
                        { label: "City", value: workCity.trim() || "â€”" },
                        { label: "Pincode", value: workPincode || "â€”" },
                        { label: "State", value: workState || "â€”" },
                        { label: "Business place", value: businessPlace === "owned" ? "Owned" : businessPlace === "rented" ? "Rented" : "â€”" },
                      ]
                    : [
                  { label: "Company name", value: companyName.trim() || "â€”" },
                  { label: "Company address", value: companyAddress.trim() || "â€”" },
                  { label: "City", value: workCity.trim() || "â€”" },
                  { label: "Pincode", value: workPincode || "â€”" },
                  { label: "State", value: workState || "â€”" },
                      ]
                }
              />
              <ReviewBlock title="Documents" onChange={() => goTo(docsStep)}>
                <div className="flex flex-wrap gap-2">
                  {otherDoc.map((file, i) => (
                    <DocChip key={`other-${file.name}-${i}`} label={file.name} file={file} />
                  ))}
                  {isEdit
                    ? existingDocuments
                        .filter((doc) => !removedDocuments.some((item) => item.field === doc.field && item.index === doc.index))
                        .map((doc) => (
                        <DocChip key={`existing-${doc.field}-${doc.index}`} label={doc.name} kept />
                      ))
                    : null}
                </div>
              </ReviewBlock>
                  </ReviewPreview>
                </div>
              </div>
              <button type="button" className={`${ADMIN_BTN_SECONDARY} w-full sm:w-auto`} onClick={() => goTo(step - 1)}>
                Back
              </button>
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="font-semibold text-slate-900">{isEdit ? "After you save" : "After you submit"}</p>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {isEdit
                    ? "You return to Leads with the updated details. Status stays as set by the admin team."
                    : isPublic
                      ? "You will see the next update date and any documents our team asks for in your customer dashboard."
                      : "You see the next update date and any documents our team asks for. You can still add documents from Leads."}
                </p>
              </div>
            </div>
          </div>
        ) : null}
    </>
  );
}
