"use client";

import { ADMIN_LABEL } from "@/app/components/shared/crm/ui";
import VehicleCategorySelect from "@/app/components/leads/VehicleCategorySelect";
import { APPLY_FIELDS_GRID, CibilScoreField, FieldError, SelectField, inputClass } from "./applyUi";
import { BT_BALANCES, BT_BANKS, BT_LOAN_TYPES, BT_OTHER_BANK, BT_RATES, BT_TOPUPS } from "@/app/lib/leads/balanceTransferOptions";
import { sanitizeVehicleRc } from "@/app/lib/leads/leadForm";
import { CAR_MODEL_MIN_YEAR, CAR_OWNERSHIP_OPTIONS, EMPLOYMENT_TYPES, LOAN_PURPOSES } from "./partnerApplyModel";
import { usePartnerApply } from "./partnerApplyContext";

export function PartnerIntroStep() {
  const {
    isHomeLoan,
    isBalanceTransfer,
    isLoanAgainstCar,
    isVehicleLoan,
    needsUsedCarFields,
    needsVehicleRcNumber,
    needsLacCarExtras,
    needsCibil,
    vehicleOptions,
    step,
    setStep,
    setMaxReached,
    loanPurpose,
    setLoanPurpose,
    btLoanType,
    setBtLoanType,
    btBank,
    setBtBank,
    btOtherBank,
    setBtOtherBank,
    btBalance,
    setBtBalance,
    btRate,
    setBtRate,
    btTopup,
    setBtTopup,
    employmentType,
    setEmploymentType,
    vehicleType,
    setVehicleType,
    carModel,
    setCarModel,
    carOwnership,
    setCarOwnership,
    carYear,
    setCarYear,
    existingCarLoan,
    setExistingCarLoan,
    pendingCarLoan,
    setPendingCarLoan,
    vehicleRcNumber,
    setVehicleRcNumber,
    cibilBand,
    setCibilBand,
    errors,
    setErrors,
    hasIntro,
    carYears,
    clearError,
  } = usePartnerApply();
  return (
    <>
    {hasIntro && step === 0 && isBalanceTransfer ? (
          <div className={APPLY_FIELDS_GRID}>
            <SelectField
              id="az-apply-bt-loan-type"
              label="Existing Loan Type"
              options={BT_LOAN_TYPES}
              value={btLoanType}
              placeholder="Select Loan Type"
              error={errors.btLoanType}
              onValue={(value) => {
                setBtLoanType(value);
                clearError("btLoanType");
              }}
            />
            <SelectField
              id="az-apply-bt-bank"
              label="Current Bank / NBFC"
              options={BT_BANKS}
              value={btBank}
              placeholder="Select Your Current Bank / NBFC"
              error={errors.btBank}
              onValue={(value) => {
                setBtBank(value);
                if (value !== BT_OTHER_BANK) setBtOtherBank("");
                clearError("btBank");
                clearError("btOtherBank");
              }}
            />
            {btBank === BT_OTHER_BANK ? (
              <div>
                <label htmlFor="az-apply-bt-other-bank" className={ADMIN_LABEL}>
                  Enter Bank / NBFC Name
                </label>
                <input
                  id="az-apply-bt-other-bank"
                type="text"
                autoComplete="off"
                  className={inputClass(Boolean(errors.btOtherBank))}
                  value={btOtherBank}
                  maxLength={80}
                  placeholder="Enter Bank / NBFC Name"
                  onChange={(e) => {
                    setBtOtherBank(e.target.value.slice(0, 80));
                    clearError("btOtherBank");
                  }}
                />
                <FieldError message={errors.btOtherBank} />
              </div>
            ) : null}
            <SelectField
              id="az-apply-bt-balance"
              label="Remaining Loan Balance"
              options={BT_BALANCES}
              value={btBalance}
              placeholder="Select Outstanding Loan Amount"
              error={errors.btBalance}
              onValue={(value) => {
                setBtBalance(value);
                clearError("btBalance");
              }}
            />
            <SelectField
              id="az-apply-bt-rate"
              label="Current Interest Rate"
              options={BT_RATES}
              value={btRate}
              placeholder="Select Current Interest Rate"
              error={errors.btRate}
              onValue={(value) => {
                setBtRate(value);
                clearError("btRate");
              }}
            />
            <SelectField
              id="az-apply-bt-topup"
              label="Do You Also Need a Top-Up Loan?"
              options={BT_TOPUPS}
              value={btTopup}
              placeholder="Select Your Requirement"
              error={errors.btTopup}
              onValue={(value) => {
                setBtTopup(value);
                clearError("btTopup");
              }}
            />
          </div>
        ) : hasIntro && step === 0 ? (
          <div className={APPLY_FIELDS_GRID}>
            {isVehicleLoan && !isLoanAgainstCar ? (
              <div>
                <label htmlFor="az-apply-vehicle-type" className={ADMIN_LABEL}>
                  Vehicle type
                </label>
                <VehicleCategorySelect
                  id="az-apply-vehicle-type"
                  value={vehicleType}
                  options={vehicleOptions}
                  placeholder="Choose one"
                  requiredMessage="Select vehicle type."
                  className={inputClass(Boolean(errors.vehicleType))}
                  onChange={(value) => {
                    setVehicleType(value);
                    clearError("vehicleType");
                    clearError("carModel");
                    clearError("carOwnership");
                    clearError("carYear");
                    clearError("existingCarLoan");
                    clearError("pendingCarLoan");
                    clearError("vehicleRcNumber");
                  }}
                />
                <FieldError message={errors.vehicleType} />
              </div>
            ) : null}
            {needsUsedCarFields ? (
              <>
                {needsVehicleRcNumber ? (
                  <div>
                    <label htmlFor="az-apply-vehicle-rc-number" className={ADMIN_LABEL}>
                      RC number
                    </label>
                    <input
                      id="az-apply-vehicle-rc-number"
                      type="text"
                      autoComplete="off"
                      className={`${inputClass(Boolean(errors.vehicleRcNumber))} uppercase`}
                      value={vehicleRcNumber}
                      maxLength={11}
                      placeholder="MH12AB1234"
                      onChange={(e) => {
                        setVehicleRcNumber(sanitizeVehicleRc(e.target.value));
                        clearError("vehicleRcNumber");
                      }}
                    />
                    <FieldError message={errors.vehicleRcNumber} />
                  </div>
                ) : null}
                <div>
                  <label htmlFor="az-apply-car-model" className={ADMIN_LABEL}>
                    Car detail / model
                  </label>
                  <input
                    id="az-apply-car-model"
                    type="text"
                    autoComplete="off"
                    className={inputClass(Boolean(errors.carModel))}
                    value={carModel}
                    maxLength={120}
                    placeholder="e.g. Swift VXI"
                    onChange={(e) => {
                      setCarModel(e.target.value);
                      clearError("carModel");
                    }}
                  />
                  <FieldError message={errors.carModel} />
                </div>
                {needsLacCarExtras ? (
                <>
                <div>
                  <label htmlFor="az-apply-car-ownership" className={ADMIN_LABEL}>
                    Car ownership
                  </label>
                  <select
                    id="az-apply-car-ownership"
                    className={inputClass(Boolean(errors.carOwnership))}
                    value={carOwnership}
                    onChange={(e) => {
                      setCarOwnership(e.target.value);
                      clearError("carOwnership");
                    }}
                  >
                    <option value="">Select ownership</option>
                    {CAR_OWNERSHIP_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  <FieldError message={errors.carOwnership} />
                </div>
                <div>
                  <label htmlFor="az-apply-car-year" className={ADMIN_LABEL}>
                    Car manufacturing year
                  </label>
                  <select
                    id="az-apply-car-year"
                    className={inputClass(Boolean(errors.carYear))}
                    value={carYear}
                    onChange={(e) => {
                      setCarYear(e.target.value);
                      clearError("carYear");
                    }}
                  >
                    <option value="">Select year</option>
                    {carYears.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                  {carYear && Number(carYear) < CAR_MODEL_MIN_YEAR ? (
                    <p className="mt-1.5 text-xs text-red-600">
                      We can&apos;t process this loan if the car model is older than 2015.
                    </p>
                  ) : (
                    <FieldError message={errors.carYear} />
                  )}
                </div>
                </>
                ) : null}
                <div>
                  <label htmlFor="az-apply-existing-car-loan" className={ADMIN_LABEL}>
                    Is there any loan running on your car?
                  </label>
                  <select
                    id="az-apply-existing-car-loan"
                    className={inputClass(Boolean(errors.existingCarLoan))}
                    value={existingCarLoan}
                    onChange={(e) => {
                      const next = e.target.value === "yes" || e.target.value === "no" ? e.target.value : "";
                      setExistingCarLoan(next);
                      setPendingCarLoan(next === "no" ? "0" : pendingCarLoan === "0" ? "" : pendingCarLoan);
                      clearError("existingCarLoan");
                      clearError("pendingCarLoan");
                    }}
                  >
                    <option value="">Select</option>
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                  <FieldError message={errors.existingCarLoan} />
                </div>
                {needsLacCarExtras ? (
                <div>
                  <label htmlFor="az-apply-pending-car-loan" className={ADMIN_LABEL}>
                    If Yes, How Much Loan is Pending?
                  </label>
                  <input
                    id="az-apply-pending-car-loan"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    disabled={existingCarLoan !== "yes"}
                    className={`${inputClass(Boolean(errors.pendingCarLoan))} disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400`}
                    value={existingCarLoan === "no" ? "0" : pendingCarLoan}
                    placeholder={existingCarLoan === "yes" ? "e.g. 150000" : "0"}
                    onChange={(e) => {
                      setPendingCarLoan(e.target.value.replace(/\D/g, "").slice(0, 10));
                      clearError("pendingCarLoan");
                    }}
                  />
                  <FieldError message={errors.pendingCarLoan} />
                </div>
                ) : null}
              </>
            ) : null}
            {isHomeLoan ? (
              <SelectField
                id="az-apply-loan-purpose"
                label="Purpose of the loan"
                options={LOAN_PURPOSES}
                value={loanPurpose}
                placeholder="Select purpose"
                error={errors.loanPurpose}
                onValue={(value) => {
                  if (LOAN_PURPOSES.some((option) => option.value === value)) setLoanPurpose(value as typeof loanPurpose);
                  clearError("loanPurpose");
                }}
              />
            ) : null}
            <SelectField
              id="az-apply-employment"
              label="Employment type"
              options={EMPLOYMENT_TYPES}
              value={employmentType}
              placeholder="Select employment type"
              error={errors.employmentType}
              onValue={(value) => {
                if (value !== "salaried" && value !== "self_employed") return;
                if (value !== employmentType) {
                  setStep(0);
                  setMaxReached(0);
                  setErrors({});
                }
                setEmploymentType(value);
              }}
            />
            {needsCibil ? (
            <CibilScoreField
              id="az-apply-intro-cibil"
              value={cibilBand}
              error={errors.cibilBand}
              vehicle={isVehicleLoan}
              onChange={(value) => {
                setCibilBand(value);
                clearError("cibilBand");
              }}
            />
            ) : null}
          </div>
        ) : null}
    </>
  );
}
