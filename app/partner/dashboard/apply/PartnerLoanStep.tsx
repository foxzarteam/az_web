"use client";

import { MIN_NET_MONTHLY_INCOME, MSG_SALARY_CASH_PANEL } from "@/app/lib/leads/leadForm";
import { ApplyAmountField, ApplyExistingLoanFields, ApplyPincodeField } from "./applyFields";
import { APPLY_FIELDS_GRID, CibilScoreField, SelectField } from "./applyUi";
import { BT_EMI_DURATIONS, BT_EMI_TRACKS, BT_EMPLOYMENT, BT_INCOMES } from "@/app/lib/leads/balanceTransferOptions";
import { BUSINESS_REGISTRATION, BUSINESS_VINTAGE, TRANSFER_OPTIONS, YEARLY_TURNOVER, salaryError } from "./partnerApplyModel";
import { usePartnerApply } from "./partnerApplyContext";

export function PartnerLoanStep() {
  const {
    isBalanceTransfer,
    askExistingEmi,
    step,
    loanAmount,
    setLoanAmount,
    loanAmountPlaceholder,
    netSalary,
    setNetSalary,
    transferMode,
    setTransferMode,
    businessRegistration,
    setBusinessRegistration,
    yearlyTurnover,
    setYearlyTurnover,
    businessVintage,
    setBusinessVintage,
    btEmiDuration,
    setBtEmiDuration,
    btEmiTrack,
    setBtEmiTrack,
    btEmployment,
    setBtEmployment,
    btIncome,
    setBtIncome,
    btPropertyPincode,
    setBtPropertyPincode,
    cibilBand,
    setCibilBand,
    errors,
    hasIntro,
    useBusinessDetails,
    loanStep,
    clearError,
  } = usePartnerApply();
  return (
    <>
    {step === loanStep && isBalanceTransfer ? (
          <div className={APPLY_FIELDS_GRID}>
            <SelectField
              id="az-apply-bt-emi-duration"
              label="How Many EMIs Have You Paid So Far?"
              options={BT_EMI_DURATIONS}
              value={btEmiDuration}
              placeholder="Select EMIs Paid"
              error={errors.btEmiDuration}
              onValue={(value) => {
                setBtEmiDuration(value);
                clearError("btEmiDuration");
              }}
            />
            <SelectField
              id="az-apply-bt-emi-track"
              label="EMI Payment Track (Last 12 Months)"
              options={BT_EMI_TRACKS}
              value={btEmiTrack}
              placeholder="Select EMI Payment Track"
              error={errors.btEmiTrack}
              onValue={(value) => {
                setBtEmiTrack(value);
                clearError("btEmiTrack");
              }}
            />
            <SelectField
              id="az-apply-bt-employment"
              label="Employment type"
              options={BT_EMPLOYMENT}
              value={btEmployment}
              placeholder="Select employment type"
              error={errors.btEmployment}
              onValue={(value) => {
                setBtEmployment(value);
                clearError("btEmployment");
              }}
            />
            <SelectField
              id="az-apply-bt-income"
              label="Monthly Net Income / Business Profit"
              options={BT_INCOMES}
              value={btIncome}
              placeholder="Select Monthly Income"
              error={errors.btIncome}
              onValue={(value) => {
                setBtIncome(value);
                clearError("btIncome");
              }}
            />
            <ApplyPincodeField
              id="az-apply-bt-property-pincode"
              label="Property Location Pincode"
              value={btPropertyPincode}
              placeholder="Enter 6-digit Property Pincode"
              error={errors.btPropertyPincode}
              autoComplete="postal-code"
              onValue={(value) => { setBtPropertyPincode(value); clearError("btPropertyPincode"); }}
            />
            {askExistingEmi ? <ApplyExistingLoanFields /> : null}
          </div>
        ) : step === loanStep && useBusinessDetails ? (
          <div className={APPLY_FIELDS_GRID}>
            <ApplyAmountField
              id="az-apply-loan-amount"
              label="Required Loan Amount"
              value={loanAmount}
              placeholder={loanAmountPlaceholder}
              error={errors.loanAmount}
              onValue={(value) => { setLoanAmount(value); clearError("loanAmount"); }}
            />

            <SelectField
              id="az-apply-business-registration"
              label="Business registration"
              options={BUSINESS_REGISTRATION}
              value={businessRegistration}
              placeholder="Select registration"
              error={errors.businessRegistration}
              notice={businessRegistration === "none" ? "We can't process this loan without a business registration" : undefined}
              onValue={(value) => {
                if (BUSINESS_REGISTRATION.some((option) => option.value === value)) {
                  setBusinessRegistration(value as typeof businessRegistration);
                }
                clearError("businessRegistration");
              }}
            />
            <SelectField
              id="az-apply-turnover"
              label="Yearly turnover"
              value={yearlyTurnover}
              placeholder="Choose one"
              options={YEARLY_TURNOVER}
              error={errors.yearlyTurnover}
              onValue={(value) => {
                setYearlyTurnover(value);
                clearError("yearlyTurnover");
              }}
            />

            <SelectField
              id="az-apply-vintage"
              label="Business Vintage ( Business Age )"
              value={businessVintage}
              placeholder="Choose one"
              options={BUSINESS_VINTAGE}
              error={errors.businessVintage}
              notice={
                businessVintage === "Less than 1 year"
                  ? "We can't process this loan if the business is less than 1 year old"
                  : undefined
              }
              onValue={(value) => {
                setBusinessVintage(value);
                clearError("businessVintage");
              }}
            />
            {hasIntro ? null : (
              <CibilScoreField
                id="az-apply-business-cibil"
                value={cibilBand}
                error={errors.cibilBand}
                onChange={(value) => {
                  setCibilBand(value);
                  clearError("cibilBand");
                }}
              />
            )}
            {askExistingEmi ? <ApplyExistingLoanFields /> : null}
          </div>
        ) : step === loanStep ? (
          <div className={APPLY_FIELDS_GRID}>
            <ApplyAmountField
              id="az-apply-loan-amount"
              label="Required Loan Amount"
              value={loanAmount}
              placeholder={loanAmountPlaceholder}
              error={errors.loanAmount}
              onValue={(value) => { setLoanAmount(value); clearError("loanAmount"); }}
            />

            <ApplyAmountField
              id="az-apply-net-salary"
              label="Net monthly salary"
              value={netSalary}
              placeholder="e.g. 35000"
              error={
                errors.netSalary ||
                (netSalary
                  ? salaryError(netSalary, MIN_NET_MONTHLY_INCOME, "salary")
                  : undefined)
              }
              onValue={(value) => { setNetSalary(value); clearError("netSalary"); }}
            />
            <SelectField
              id="az-apply-transfer-mode"
              label="Salary Transfer Mode"
              options={TRANSFER_OPTIONS}
              value={transferMode}
              placeholder="Select"
              error={errors.transferMode}
              notice={transferMode === "cash" || transferMode === "cheque" ? MSG_SALARY_CASH_PANEL : undefined}
              onValue={(value) => {
                setTransferMode(value as typeof transferMode);
                clearError("transferMode");
              }}
            />
            {hasIntro ? null : (
              <CibilScoreField
                id="az-apply-salary-cibil"
                value={cibilBand}
                error={errors.cibilBand}
                onChange={(value) => {
                  setCibilBand(value);
                  clearError("cibilBand");
                }}
              />
            )}
            {askExistingEmi ? <ApplyExistingLoanFields /> : null}
          </div>
        ) : null}
    </>
  );
}
