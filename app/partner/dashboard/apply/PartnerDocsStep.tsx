"use client";

import { ADMIN_BTN_SECONDARY } from "@/app/components/shared/crm/ui";
import DocUploadCard, { APPLY_DOC_ACCEPT, APPLY_PHOTO_ACCEPT } from "./DocUploadCard";
import { DocChip, ReviewBlock, cibilScoreLabel } from "./applyUi";
import { BT_OTHER_BANK } from "@/app/lib/leads/balanceTransferOptions";
import { BUSINESS_REGISTRATION, BUSINESS_TYPES, CAR_OWNERSHIP_OPTIONS, EMPLOYMENT_TYPES, LOAN_PURPOSES, TRANSFER_LABEL } from "./partnerApplyModel";
import { usePartnerApply } from "./partnerApplyContext";

export function PartnerDocsStep() {
  const {
    isHomeLoan,
    isBalanceTransfer,
    isLoanAgainstCar,
    isVehicleLoan,
    vehicleOptions,
    step,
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
  } = usePartnerApply();
  return (
    <>
    {step === docsStep ? (
          <div className="grid min-w-0 gap-4 sm:grid-cols-2 [&>*]:min-w-0">
            <DocUploadCard
              title="PAN card"
              hint="PDF, JPEG or PNG, up to 10 MB. One image."
              required
              files={panDoc}
              accept={APPLY_DOC_ACCEPT}
              error={errors.panDoc}
              onChange={(files) => {
                setPanDoc(files.slice(0, 1));
                clearError("panDoc");
              }}
            />
            <DocUploadCard
              title="Aadhaar card (front & back)"
              hint="PDF, JPEG or PNG, up to 10 MB. Front and back (max 2)."
              required
              files={aadhaarDoc}
              multiple
              maxFiles={2}
              accept={APPLY_DOC_ACCEPT}
              error={errors.aadhaarDoc}
              password={aadhaarPass}
              onPasswordChange={setAadhaarPass}
              onChange={(files) => {
                setAadhaarDoc(files.slice(0, 2));
                clearError("aadhaarDoc");
              }}
            />
            <DocUploadCard
              title="Photo"
              hint="JPEG or PNG, up to 10 MB. Face clearly visible."
              required
              files={photoDoc}
              accept={APPLY_PHOTO_ACCEPT}
              error={errors.photoDoc}
              onChange={(files) => {
                setPhotoDoc(files.slice(0, 1));
                clearError("photoDoc");
              }}
            />
            {useBusinessDetails ? (
              <>
            <DocUploadCard
                  title="ITR"
              hint="PDF, JPEG or PNG, up to 10 MB."
                  note="3 year ITR (add at least one)"
              required
                  files={itrs}
                  multiple
                  maxFiles={3}
              accept={APPLY_DOC_ACCEPT}
                  error={errors.itrs}
                  password={itrPass}
                  onPasswordChange={setItrPass}
              onChange={(files) => {
                    setItrs(files.slice(0, 3));
                    clearError("itrs");
              }}
            />
            <DocUploadCard
                  title="GST/MSME certificate"
              hint="PDF, JPEG or PNG, up to 10 MB."
                  required
                  files={gstCert}
              accept={APPLY_DOC_ACCEPT}
                  error={errors.gstCert}
                  password={gstPass}
                  onPasswordChange={setGstPass}
              onChange={(files) => {
                    setGstCert(files.slice(0, 1));
                    clearError("gstCert");
              }}
            />
              </>
            ) : (
              <>
            <DocUploadCard
                  title="Salary slips"
              hint="PDF, JPEG or PNG, up to 10 MB."
                  note="3 month salary slip (add at least one)"
                  required
                  files={salarySlips}
                  multiple
                  maxFiles={3}
              accept={APPLY_DOC_ACCEPT}
                  error={errors.salarySlips}
                  password={salaryPass}
                  onPasswordChange={setSalaryPass}
              onChange={(files) => {
                    setSalarySlips(files.slice(0, 3));
                    clearError("salarySlips");
              }}
            />
              </>
            )}
            <DocUploadCard
              title="Bank statement (1 year)"
              hint="PDF, JPEG or PNG, up to 10 MB. Last 12 months."
              required
              files={bankStatement}
              multiple
              maxFiles={12}
              accept={APPLY_DOC_ACCEPT}
              error={errors.bankStatement}
              onChange={(files) => {
                setBankStatement(files.slice(0, 12));
                clearError("bankStatement");
              }}
            />
            {isHomeLoan ? (
              <DocUploadCard
                title="Property paper"
                hint="PDF, JPEG or PNG, up to 10 MB."
                optional
                files={propertyPaper}
                accept={APPLY_DOC_ACCEPT}
                error={errors.propertyPaper}
                onChange={(files) => {
                  setPropertyPaper(files.slice(0, 1));
                  clearError("propertyPaper");
                }}
              />
            ) : null}
            {isVehicleLoan ? (
              <DocUploadCard
                title="Vehicle RC"
                hint="PDF, JPEG or PNG, up to 10 MB."
                required
                files={vehicleRc}
                accept={APPLY_DOC_ACCEPT}
                error={errors.vehicleRc}
                onChange={(files) => {
                  setVehicleRc(files.slice(0, 1));
                  clearError("vehicleRc");
                }}
              />
            ) : null}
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
        ) : isLast ? (
          <div className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="min-w-0 space-y-4">
              {hasIntro ? (
              <ReviewBlock
                  title={isLoanAgainstCar ? "Loan Against Car" : isVehicleLoan ? "New Vehicle Loan" : "Start"}
                onChange={() => goTo(0)}
                rows={[
                    ...(isBalanceTransfer
                      ? [
                          { label: "Existing Loan Type", value: btLoanType || "—" },
                          { label: "Current Bank / NBFC", value: btBank === BT_OTHER_BANK ? btOtherBank.trim() || BT_OTHER_BANK : btBank || "—" },
                          { label: "Remaining Loan Balance", value: btBalance || "—" },
                          { label: "Current Interest Rate", value: btRate || "—" },
                          { label: "Do You Also Need a Top-Up Loan?", value: btTopup || "—" },
                        ]
                      : isHomeLoan
                        ? [{ label: "Purpose of the loan", value: LOAN_PURPOSES.find((option) => option.value === loanPurpose)?.label ?? "—" }]
                        : []),
                    ...(isVehicleLoan && !isLoanAgainstCar
                      ? [{ label: "Vehicle type", value: vehicleOptions.find((option) => option.value === vehicleType)?.label ?? "—" }]
                      : []),
                    ...(isLoanAgainstCar
                      ? [
                          { label: "Car detail / model", value: carModel.trim() || "—" },
                          {
                            label: "Car ownership",
                            value: CAR_OWNERSHIP_OPTIONS.find((option) => option.value === carOwnership)?.label ?? "—",
                          },
                          { label: "Car manufacturing year", value: carYear || "—" },
                          {
                            label: "Is there any loan running on your car?",
                            value: existingCarLoan === "yes" ? "Yes" : existingCarLoan === "no" ? "No" : "—",
                          },
                          {
                            label: "How much loan is pending?",
                            value:
                              existingCarLoan === "no"
                                ? "₹0"
                                : pendingCarLoan
                                  ? `₹${Number(pendingCarLoan).toLocaleString("en-IN")}`
                                  : "—",
                          },
                        ]
                      : []),
                    ...(isBalanceTransfer
                      ? []
                      : [
                          { label: "Employment type", value: EMPLOYMENT_TYPES.find((option) => option.value === employmentType)?.label ?? "—" },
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
                        { label: "How Many EMIs Have You Paid So Far?", value: btEmiDuration || "—" },
                        { label: "EMI Payment Track (Last 12 Months)", value: btEmiTrack || "—" },
                        { label: "Employment type", value: btEmployment || "—" },
                        { label: "Monthly Net Income / Business Profit", value: btIncome || "—" },
                        { label: "Property Location Pincode", value: btPropertyPincode || "—" },
                        ...existingLoanRows,
                      ]
                    : useBusinessDetails
                    ? [
                        { label: "Required Loan Amount", value: loanAmount ? `₹${Number(loanAmount).toLocaleString("en-IN")}` : "—" },
                        {
                          label: "Business registration",
                          value: BUSINESS_REGISTRATION.find((option) => option.value === businessRegistration)?.label ?? "—",
                        },
                        { label: "Yearly turnover", value: yearlyTurnover || "—" },
                        { label: "Business Vintage ( Business Age )", value: businessVintage || "—" },
                        ...(hasIntro ? [] : [{ label: "CIBIL score", value: cibilScoreLabel(cibilBand, false) }]),
                        ...existingLoanRows,
                      ]
                    : [
                  { label: "Required Loan Amount", value: loanAmount ? `₹${Number(loanAmount).toLocaleString("en-IN")}` : "—" },
                  { label: "Net monthly salary", value: netSalary ? `₹${Number(netSalary).toLocaleString("en-IN")}` : "—" },
                  { label: "Salary Transfer Mode", value: transferMode ? TRANSFER_LABEL[transferMode] : "—" },
                        ...(hasIntro ? [] : [{ label: "CIBIL score", value: cibilScoreLabel(cibilBand, false) }]),
                        ...existingLoanRows,
                      ]
                }
              />
              <ReviewBlock
                title="Customer"
                onChange={() => goTo(customerStep)}
                rows={[
                  { label: "Full name", value: fullName.trim() || "—" },
                  { label: "Date of birth", value: dob || "—" },
                  { label: "Mobile number", value: phone || "—" },
                  { label: "Email", value: email || "—" },
                  { label: "PAN card number", value: pan || "—" },
                ]}
              />
              <ReviewBlock
                title="Home"
                onChange={() => goTo(addressStep)}
                rows={[
                  { label: "Current home address", value: homeAddress.trim() || "—" },
                  { label: "City", value: city.trim() || "—" },
                  { label: "Pincode", value: pincode || "—" },
                  { label: "State", value: state || "—" },
                  { label: "House", value: houseType === "owned" ? "Owned" : houseType === "rented" ? "Rented" : "—" },
                ]}
              />
              <ReviewBlock
                title={useBusinessDetails ? "Business" : "Work"}
                onChange={() => goTo(workStep)}
                rows={
                  useBusinessDetails
                    ? [
                        { label: "Business name", value: companyName.trim() || "—" },
                        { label: "Business type", value: BUSINESS_TYPES.find((option) => option.value === businessType)?.label ?? "—" },
                        { label: "Address", value: companyAddress.trim() || "—" },
                        { label: "City", value: workCity.trim() || "—" },
                        { label: "Pincode", value: workPincode || "—" },
                        { label: "State", value: workState || "—" },
                        { label: "Business place", value: businessPlace === "owned" ? "Owned" : businessPlace === "rented" ? "Rented" : "—" },
                      ]
                    : [
                  { label: "Company name", value: companyName.trim() || "—" },
                  { label: "Company address", value: companyAddress.trim() || "—" },
                  { label: "City", value: workCity.trim() || "—" },
                  { label: "Pincode", value: workPincode || "—" },
                  { label: "State", value: workState || "—" },
                      ]
                }
              />
              <ReviewBlock title="Documents" onChange={() => goTo(docsStep)}>
                <div className="flex flex-wrap gap-2">
                  <DocChip label="PAN card" file={panDoc[0]} />
                  <DocChip label="Aadhaar card (front)" file={aadhaarDoc[0]} />
                  <DocChip label="Aadhaar card (back)" file={aadhaarDoc[1]} />
                  <DocChip label="Photo" file={photoDoc[0]} />
                  {useBusinessDetails ? (
                    <>
                      <DocChip label="ITR" files={itrs} />
                      <DocChip label="GST/MSME certificate" file={gstCert[0]} />
                    </>
                  ) : (
                    <DocChip label="Salary slips" files={salarySlips} />
                  )}
                  {isHomeLoan ? <DocChip label="Property paper" file={propertyPaper[0]} /> : null}
                  {isVehicleLoan ? <DocChip label="Vehicle RC" file={vehicleRc[0]} /> : null}
                  {bankStatement.map((file, i) => (
                    <DocChip key={`bank-${file.name}-${i}`} label={i === 0 ? "Bank statement" : `Bank statement ${i + 1}`} file={file} />
                  ))}
                  {otherDoc.map((file, i) => (
                    <DocChip key={`other-${file.name}-${i}`} label={i === 0 ? "Other document" : `Other document ${i + 1}`} file={file} />
                  ))}
                </div>
              </ReviewBlock>
              <button type="button" className={`${ADMIN_BTN_SECONDARY} w-full sm:w-auto`} onClick={() => goTo(step - 1)}>
                Back
              </button>
            </div>

            <div className="min-w-0 space-y-4 lg:sticky lg:top-4">
              <div className="rounded-2xl bg-gradient-to-br from-[#4236FB] to-[#6D4CFF] p-5 text-white shadow-lg sm:p-6">
                <p className="text-xl font-bold">Ready to submit</p>
                <p className="mt-2 text-sm leading-6 text-indigo-100">
                  It gets a Lead ID and goes to our team, who choose the lender. You follow every step in Leads.
                </p>
                <button
                  type="button"
                  onClick={goNext}
                  disabled={submitting}
                  className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-xl bg-white px-4 text-sm font-semibold text-[#4236FB] shadow-sm transition hover:bg-indigo-50 disabled:opacity-60"
                >
                  {submitting ? "Submitting…" : "Submit application"}
                </button>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="font-semibold text-slate-900">After you submit</p>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  You see the next update date and any documents our team asks for. You can still add documents from Leads.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-500">Fields for this step will be added next.</p>
        )}
    </>
  );
}
