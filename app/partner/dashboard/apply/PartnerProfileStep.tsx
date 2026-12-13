"use client";

import { ADMIN_LABEL } from "@/app/components/shared/crm/ui";
import { FieldError, inputClass } from "./applyUi";
import { ApplyCityPinState, ApplyDobField, ApplyEmailField, ApplyMobileField, ApplyNameField, ApplyOwnedOrRented, ApplyPanField, ApplyStreetField } from "./applyFields";
import { BUSINESS_TYPES, type BusinessType } from "./partnerApplyModel";
import { usePartnerApply } from "./partnerApplyContext";

export function PartnerProfileStep() {
  const {
    step,
    businessType,
    setBusinessType,
    businessPlace,
    setBusinessPlace,
    fullName,
    setFullName,
    dob,
    setDob,
    phone,
    setPhone,
    email,
    setEmail,
    pan,
    setPan,
    homeAddress,
    setHomeAddress,
    city,
    setCity,
    pincode,
    setPincode,
    state,
    setState,
    houseType,
    setHouseType,
    companyName,
    setCompanyName,
    companyAddress,
    setCompanyAddress,
    workCity,
    setWorkCity,
    workPincode,
    setWorkPincode,
    workState,
    setWorkState,
    errors,
    homePin,
    workPin,
    useBusinessDetails,
    customerStep,
    addressStep,
    workStep,
    clearError,
  } = usePartnerApply();
  return (
    <>
    {step === customerStep ? (
          <div className="grid gap-5 sm:grid-cols-2">
            <ApplyNameField id="az-apply-full-name" value={fullName} error={errors.fullName} onValue={(value) => { setFullName(value); clearError("fullName"); }} />
            <ApplyDobField id="az-apply-dob" value={dob} error={errors.dob} onValue={(value) => { setDob(value); clearError("dob"); }} />
            <ApplyMobileField id="az-apply-phone" label="Phone number" value={phone} error={errors.phone} onValue={(value) => { setPhone(value); clearError("phone"); }} />
            <ApplyEmailField id="az-apply-email" value={email} error={errors.email} onValue={(value) => { setEmail(value); clearError("email"); }} />
            <ApplyPanField id="az-apply-pan" value={pan} error={errors.pan} onValue={(value) => { setPan(value); clearError("pan"); }} />
          </div>
        ) : step === addressStep ? (
          <div className="grid gap-5 sm:grid-cols-2">
            <ApplyStreetField
              id="az-apply-home-address"
              label="Current home address"
              value={homeAddress}
              placeholder="House / street / area"
              error={errors.homeAddress}
              wrapperClassName="sm:col-span-2"
              onValue={(value) => { setHomeAddress(value); clearError("homeAddress"); }}
            />
            <ApplyCityPinState
              cityId="az-apply-city"
              cityValue={city}
              cityError={errors.city}
              cityAutoComplete="address-level2"
              onCity={(value) => { setCity(value); clearError("city"); }}
              pinId="az-apply-pincode"
              pinValue={pincode}
              pinError={errors.pincode}
              pinHint={!homePin.looking && !homePin.fill ? homePin.hint : undefined}
              pinAutoComplete="postal-code"
              onPin={(value) => { setPincode(value); clearError("pincode"); }}
              stateId="az-apply-state"
              stateValue={state}
              stateError={errors.state}
              onState={(value) => { setState(value); clearError("state"); }}
            />
            <ApplyOwnedOrRented
              id="az-apply-house-type"
              label="House owned or rented"
              value={houseType}
              error={errors.houseType}
              onValue={(value) => {
                if (value === "owned" || value === "rented") setHouseType(value);
                clearError("houseType");
              }}
            />
          </div>
        ) : step === workStep && useBusinessDetails ? (
          <div className="grid gap-5 sm:grid-cols-2">
            <ApplyStreetField
              id="az-apply-business-name"
              label="Business name"
              autoComplete="organization"
              value={companyName}
              placeholder="Business name"
              error={errors.companyName}
              onValue={(value) => { setCompanyName(value); clearError("companyName"); }}
            />
            <div>
              <label htmlFor="az-apply-business-type" className={ADMIN_LABEL}>
                Business type
              </label>
              <select
                id="az-apply-business-type"
                className={inputClass(Boolean(errors.businessType))}
                value={businessType}
                onChange={(e) => {
                  setBusinessType(e.target.value as BusinessType);
                  clearError("businessType");
                }}
              >
                <option value="">Choose one</option>
                {BUSINESS_TYPES.map((option) => (
                  <option key={option.value} value={option.value}>
                      {option.label}
                  </option>
                ))}
              </select>
              <FieldError message={errors.businessType} />
              </div>
            <ApplyStreetField
              id="az-apply-business-address"
              label="Address"
              value={companyAddress}
              placeholder="Shop / street / area"
              error={errors.companyAddress}
              wrapperClassName="sm:col-span-2"
              onValue={(value) => { setCompanyAddress(value); clearError("companyAddress"); }}
            />
            <ApplyCityPinState
              cityId="az-apply-work-city"
              cityValue={workCity}
              cityError={errors.workCity}
              onCity={(value) => { setWorkCity(value); clearError("workCity"); }}
              pinId="az-apply-work-pincode"
              pinValue={workPincode}
              pinError={errors.workPincode}
              pinHint={!workPin.looking && !workPin.fill ? workPin.hint : undefined}
              onPin={(value) => { setWorkPincode(value); clearError("workPincode"); }}
              stateId="az-apply-work-state"
              stateValue={workState}
              stateError={errors.workState}
              statePlaceholder="Filled from the pincode"
              stateClassName="sm:col-span-2"
              onState={(value) => { setWorkState(value); clearError("workState"); }}
            />
            <ApplyOwnedOrRented
              id="az-apply-business-place"
              label="Business place owned or rented"
              value={businessPlace}
              error={errors.businessPlace}
              wrapperClassName="sm:col-span-2"
              onValue={(value) => {
                if (value === "owned" || value === "rented") setBusinessPlace(value);
                clearError("businessPlace");
              }}
            />
          </div>
        ) : step === workStep ? (
          <div className="grid gap-5 sm:grid-cols-2">
            <ApplyStreetField
              id="az-apply-company-name"
              label="Company name"
              autoComplete="organization"
              value={companyName}
              placeholder="Company name"
              error={errors.companyName}
              onValue={(value) => { setCompanyName(value); clearError("companyName"); }}
            />
            <ApplyStreetField
              id="az-apply-company-address"
              label="Company address"
              autoComplete="off"
              value={companyAddress}
              placeholder="Office / street / area"
              error={errors.companyAddress}
              onValue={(value) => { setCompanyAddress(value); clearError("companyAddress"); }}
            />
            <ApplyCityPinState
              cityId="az-apply-work-city"
              cityValue={workCity}
              cityError={errors.workCity}
              onCity={(value) => { setWorkCity(value); clearError("workCity"); }}
              pinId="az-apply-work-pincode"
              pinValue={workPincode}
              pinError={errors.workPincode}
              pinHint={!workPin.looking && !workPin.fill ? workPin.hint : undefined}
              onPin={(value) => { setWorkPincode(value); clearError("workPincode"); }}
              stateId="az-apply-work-state"
              stateValue={workState}
              stateError={errors.workState}
              stateClassName="sm:col-span-2"
              onState={(value) => { setWorkState(value); clearError("workState"); }}
            />
          </div>
        ) : null}
    </>
  );
}
