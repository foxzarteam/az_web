"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import { validateMobileNumber } from "@/app/lib/validation";
import {
  isValidVehicleRc,
  MIN_NET_MONTHLY_INCOME,
  MSG_SALARY_CASH_PANEL,
  sanitizeVehicleRc,
  validateLeadPincode,
} from "@/app/lib/leads/leadForm";
import { loanNotEligibleMessage } from "@/app/lib/leads/loan-rules";
import { effectiveLoanAmountBounds } from "@/app/lib/leads/loanAmountLimits";
import { INDIA_STATES } from "@/app/lib/india/states";
import { usePincodeLookup } from "@/app/lib/india/usePincodeLookup";
import { useVehicleCategoryOptions } from "@/app/lib/services/useVehicleCategoryOptions";
import { useServiceCards } from "@/app/components/providers/ServiceCardsProvider";
import { productHrefToSlug } from "@/app/lib/services/allowedProducts";
import { cibilChoices, cibilRejectMessage } from "./applyUi";
import { balanceTransferEligibilityErrors, balanceTransferLoanErrors } from "@/app/lib/leads/balanceTransferOptions";
import { toPublicClientError } from "@/app/lib/publicClientError";
import { focusApplyField, mapApplyApiField } from "./applyFieldErrors";
import { buildPanelApplyFormData } from "./applySubmit";
import {
  buildEditDocUploadForm,
  buildPanelEditPayload,
  clearStashedLeadForEdit,
  isMaskedPan,
  leadToApplyPrefill,
  loadStashedLeadForEdit,
} from "./leadApplyEdit";
import { CAR_MODEL_MIN_YEAR, CAR_OWNERSHIP_OPTIONS, CAR_YEAR_START, EMAIL_PATTERN, INSURANCE_APPLY_TYPES, NAME_PATTERN, PAN_PATTERN, PLACE_PATTERN, applyProduct, applyProductSlug, applyProductTitle, applySteps, dobError, fileIssue, rupeeAmount, salaryError, type BusinessPlace, type BusinessRegistration, type BusinessType, type EmploymentType, type FieldKey, type HouseType, type InsuranceApplyType, type LoanPurpose, type TransferMode } from "./partnerApplyModel";
import { cleanProductSlug, partnerCodeFromShareUrl } from "@/app/lib/affiliate/links";
import { customerLogin } from "@/app/lib/customer/authApi";
import { stashApplyThanks } from "@/app/lib/customer/applyThanks";
import { leadIdFromResponse } from "@/app/lib/leads/leadApi";

export type PartnerApplyMode = "panel" | "public";

function applySlugFromPath(pathname: string): string {
  const path = (pathname.split("?")[0] || "").replace(/\/+$/, "");
  const match = path.match(/\/(?:products|apply|dashboard\/apply)\/([a-z0-9-]+)$/i);
  return match ? cleanProductSlug(match[1]) : "";
}

function usePartnerApplyState(mode: PartnerApplyMode = "panel", productSlug?: string) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const params = useParams<{ slug?: string }>();
  const pageSlug =
    cleanProductSlug(productSlug || "") ||
    cleanProductSlug(decodeURIComponent(String(params?.slug ?? ""))) ||
    applySlugFromPath(pathname || "");
  const isPublic = mode === "public";
  const editLeadId = isPublic ? "" : String(searchParams.get("edit") ?? "").trim();
  const [editReady, setEditReady] = useState(!editLeadId);
  const [isEdit, setIsEdit] = useState(false);
  const product = applyProduct(pageSlug);
  const isCreditCard = product === "credit-card";
  const isInsurance = product === "insurance";
  const isBusinessLoan = product === "business";
  const isHomeLoan = product === "home";
  const isBalanceTransfer = pageSlug.includes("balance-transfer");
  const isLoanAgainstCar = product === "loan-against-car";
  const isVehicleLoan = product === "vehicle" || isLoanAgainstCar;
  const vehicleOptions = useVehicleCategoryOptions();
  const [step, setStep] = useState(0);
  const [maxReached, setMaxReached] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [termsAccepted, setTermsAcceptedState] = useState(false);
  const [termsError, setTermsError] = useState("");
  const [loanAmount, setLoanAmount] = useState("");
  const serviceCards = useServiceCards();
  const catalogCard = serviceCards.find((card) => productHrefToSlug(card.href) === pageSlug)
    ?? serviceCards.find((card) => productHrefToSlug(card.href) === applyProductSlug(product));
  const loanLimits = effectiveLoanAmountBounds(
    pageSlug,
    catalogCard?.limitStart != null && catalogCard.limitEnd != null && catalogCard.limitEnd >= catalogCard.limitStart
      ? { min: catalogCard.limitStart, max: catalogCard.limitEnd }
      : null,
  );
  const loanMin = loanLimits.min;
  const loanAmountPlaceholder = `Minimum ₹${loanMin.toLocaleString("en-IN")} or more`;
  const [netSalary, setNetSalary] = useState("");
  const [transferMode, setTransferMode] = useState<TransferMode>("");
  const [existingLoan, setExistingLoan] = useState<"" | "yes" | "no">("");
  const [monthlyLoan, setMonthlyLoan] = useState("");
  const [businessRegistration, setBusinessRegistration] = useState<BusinessRegistration>("gst");
  const [yearlyTurnover, setYearlyTurnover] = useState("");
  const [businessVintage, setBusinessVintage] = useState("");
  const [loanPurpose, setLoanPurpose] = useState<LoanPurpose>("home_purchase");
  const [btLoanType, setBtLoanType] = useState("");
  const [btBank, setBtBank] = useState("");
  const [btOtherBank, setBtOtherBank] = useState("");
  const [btBalance, setBtBalance] = useState("");
  const [btRate, setBtRate] = useState("");
  const [btTopup, setBtTopup] = useState("");
  const [btEmiDuration, setBtEmiDuration] = useState("");
  const [btEmiTrack, setBtEmiTrack] = useState("");
  const [btEmployment, setBtEmployment] = useState("");
  const [btIncome, setBtIncome] = useState("");
  const [btPropertyPincode, setBtPropertyPincode] = useState("");
  const [employmentType, setEmploymentType] = useState<EmploymentType>("salaried");
  const [vehicleType, setVehicleType] = useState("");
  const [carModel, setCarModel] = useState("");
  const [carOwnership, setCarOwnership] = useState("");
  const [carYear, setCarYear] = useState("");
  const [existingCarLoan, setExistingCarLoan] = useState<"" | "yes" | "no">("");
  const [pendingCarLoan, setPendingCarLoan] = useState("");
  const [vehicleRcNumber, setVehicleRcNumber] = useState("");
  const [insuranceType, setInsuranceType] = useState<InsuranceApplyType>("");
  const [previousInsurance, setPreviousInsurance] = useState<File[]>([]);
  const [creditCardKind, setCreditCardKind] = useState<"" | "fd" | "normal">("");
  const [fdAmount, setFdAmount] = useState("");
  const [cibilBand, setCibilBand] = useState("");
  const [businessType, setBusinessType] = useState<BusinessType>("");
  const [businessPlace, setBusinessPlace] = useState<BusinessPlace>("");
  const [fullName, setFullName] = useState("");
  const [dob, setDob] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [pan, setPan] = useState("");
  const [homeAddress, setHomeAddress] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  const [state, setState] = useState("");
  const [houseType, setHouseType] = useState<HouseType>("");
  const [companyName, setCompanyName] = useState("");
  const [companyAddress, setCompanyAddress] = useState("");
  const [workCity, setWorkCity] = useState("");
  const [workPincode, setWorkPincode] = useState("");
  const [workState, setWorkState] = useState("");
  const [panDoc, setPanDoc] = useState<File[]>([]);
  const [aadhaarDoc, setAadhaarDoc] = useState<File[]>([]);
  const [aadhaarPass, setAadhaarPass] = useState("");
  const [photoDoc, setPhotoDoc] = useState<File[]>([]);
  const [salarySlips, setSalarySlips] = useState<File[]>([]);
  const [salaryPass, setSalaryPass] = useState("");
  const [itrs, setItrs] = useState<File[]>([]);
  const [itrPass, setItrPass] = useState("");
  const [gstCert, setGstCert] = useState<File[]>([]);
  const [gstPass, setGstPass] = useState("");
  const [propertyPaper, setPropertyPaper] = useState<File[]>([]);
  const [vehicleRc, setVehicleRc] = useState<File[]>([]);
  const [bankStatement, setBankStatement] = useState<File[]>([]);
  const [otherDoc, setOtherDoc] = useState<File[]>([]);
  const [documentPasswords, setDocumentPasswords] = useState<Record<string, string>>({});
  const [removedDocuments, setRemovedDocuments] = useState<{ field: string; index: number }[]>([]);

  function removeExistingDocument(field: string, index: number) {
    setRemovedDocuments((current) =>
      current.some((item) => item.field === field && item.index === index)
        ? current
        : [...current, { field, index }],
    );
    clearError("otherDoc");
  }

  function setDocumentPassword(key: string, value: string) {
    setDocumentPasswords((current) => ({ ...current, [key]: value }));
  }
  const [existingDocuments, setExistingDocuments] = useState<
    { field: string; index: number; label: string; name: string; size?: number; contentType?: string }[]
  >([]);
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const homePin = usePincodeLookup(pincode);
  const workPin = usePincodeLookup(workPincode);
  const hasIntro = isHomeLoan || isVehicleLoan;
  const needsUsedCarFields = isLoanAgainstCar;
  const needsVehicleRcNumber = isLoanAgainstCar;
  const needsLacCarExtras = isLoanAgainstCar;
  const needsCibil = true;
  const askExistingEmi = !(isVehicleLoan && !isLoanAgainstCar);
  const useBusinessDetails = isBusinessLoan || (hasIntro && employmentType === "self_employed");
  const vehicleStepTitle = isLoanAgainstCar ? "Loan Against Car" : "New Vehicle Loan";
  const carYears = Array.from({ length: new Date().getFullYear() - CAR_YEAR_START + 1 }, (_, index) =>
    String(new Date().getFullYear() - index),
  );
  const insuranceNeedsRc = isInsurance && insuranceType !== "" && insuranceType !== "health";
  const steps = applySteps(product, useBusinessDetails, vehicleStepTitle);
  const loanStep = hasIntro ? 1 : 0;
  const customerStep = loanStep + 1;
  const addressStep = loanStep + 2;
  const workStep = loanStep + 3;
  const docsStep = loanStep + 4;
  const current = steps[step] ?? steps[0];
  const isLast = step === steps.length - 1;
  const existingDocFields = useMemo(
    () => new Set(existingDocuments.map((doc) => doc.field)),
    [existingDocuments],
  );
  const hasExistingDoc = (field: string) => isEdit && existingDocFields.has(field);

  useEffect(() => {
    const key = (Object.keys(errors) as FieldKey[])[0];
    if (!key) return;
    const timer = window.setTimeout(() => focusApplyField(key), 80);
    return () => window.clearTimeout(timer);
  }, [step, errors]);

  useEffect(() => {
    if (!editLeadId) {
      setIsEdit(false);
      setEditReady(true);
      return;
    }
    const lead = loadStashedLeadForEdit(editLeadId);
    if (!lead) {
      setIsEdit(false);
      setSubmitError("Lead data missing. Open Edit again from the Leads page.");
      setEditReady(true);
      return;
    }
    const seed = leadToApplyPrefill(lead);
    setLoanAmount(seed.loanAmount);
    setNetSalary(seed.netSalary);
    setTransferMode(seed.transferMode);
    setExistingLoan(seed.existingLoan);
    setMonthlyLoan(seed.monthlyLoan);
    setBusinessRegistration(seed.businessRegistration || "gst");
    setYearlyTurnover(seed.yearlyTurnover);
    setBusinessVintage(seed.businessVintage);
    setLoanPurpose(seed.loanPurpose);
    setBtLoanType(seed.btLoanType);
    setBtBank(seed.btBank);
    setBtOtherBank(seed.btOtherBank);
    setBtBalance(seed.btBalance);
    setBtRate(seed.btRate);
    setBtTopup(seed.btTopup);
    setBtEmiDuration(seed.btEmiDuration);
    setBtEmiTrack(seed.btEmiTrack);
    setBtEmployment(seed.btEmployment);
    setBtIncome(seed.btIncome);
    setBtPropertyPincode(seed.btPropertyPincode);
    setEmploymentType(seed.employmentType);
    setVehicleType(seed.vehicleType);
    setCarModel(seed.carModel);
    setCarOwnership(seed.carOwnership);
    setCarYear(seed.carYear);
    setExistingCarLoan(seed.existingCarLoan);
    setPendingCarLoan(seed.pendingCarLoan);
    setVehicleRcNumber(sanitizeVehicleRc(seed.vehicleRcNumber));
    setInsuranceType(seed.insuranceType);
    setCreditCardKind(seed.creditCardKind);
    setFdAmount(seed.fdAmount);
    setCibilBand(seed.cibilBand);
    setBusinessType(seed.businessType);
    setBusinessPlace(seed.businessPlace);
    setFullName(seed.fullName);
    setDob(seed.dob);
    setPhone(seed.phone);
    setEmail(seed.email);
    setPan(seed.pan);
    setHomeAddress(seed.homeAddress);
    setCity(seed.city);
    setPincode(seed.pincode);
    setState(seed.state);
    setHouseType(seed.houseType);
    setCompanyName(seed.companyName);
    setCompanyAddress(seed.companyAddress);
    setWorkCity(seed.workCity);
    setWorkPincode(seed.workPincode);
    setWorkState(seed.workState);
    setExistingDocuments(seed.documents);
    setIsEdit(true);
    setSubmitError("");
    setEditReady(true);
  }, [editLeadId]);

  useEffect(() => {
    if (isEdit) setMaxReached(Math.max(0, steps.length - 1));
  }, [isEdit, steps.length]);

  const [seenHomeFill, setSeenHomeFill] = useState(homePin.fill);
  if (homePin.fill !== seenHomeFill) {
    setSeenHomeFill(homePin.fill);
    if (homePin.fill?.city) setCity(homePin.fill.city);
    if (homePin.fill?.state) setState(homePin.fill.state);
    if (homePin.fill) {
      setErrors((prev) => {
        if (!prev.city && !prev.state && !prev.pincode) return prev;
        const next = { ...prev };
        delete next.city;
        delete next.state;
        delete next.pincode;
        return next;
      });
    }
  }

  const [seenWorkFill, setSeenWorkFill] = useState(workPin.fill);
  if (workPin.fill !== seenWorkFill) {
    setSeenWorkFill(workPin.fill);
    if (workPin.fill?.city) setWorkCity(workPin.fill.city);
    if (workPin.fill?.state) setWorkState(workPin.fill.state);
    if (workPin.fill) {
      setErrors((prev) => {
        if (!prev.workCity && !prev.workState && !prev.workPincode) return prev;
        const next = { ...prev };
        delete next.workCity;
        delete next.workState;
        delete next.workPincode;
        return next;
      });
    }
  }

  function clearError(key: FieldKey) {
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function validateStep(index: number): boolean {
    const next: Partial<Record<FieldKey, string>> = {};
    if (isInsurance) {
    if (index === 0) {
        if (!INSURANCE_APPLY_TYPES.some((option) => option.value === insuranceType)) {
          next.insuranceType = "Select insurance type.";
        }
        const name = fullName.trim();
        if (!name) next.fullName = "Enter the customer's full name.";
        else if (!NAME_PATTERN.test(name)) next.fullName = "Use letters only (spaces and . ' allowed).";
        const mobile = validateMobileNumber(phone);
        if (!mobile.isValid) next.phone = mobile.error ?? "Enter a valid 10-digit mobile number.";
        if (!email.trim()) next.email = "Enter an email address.";
        else if (!EMAIL_PATTERN.test(email.trim().toLowerCase())) next.email = "Enter a valid email address.";
        const pinErr = validateLeadPincode(pincode);
        if (!pincode.trim()) next.pincode = "Enter pincode.";
        else if (pinErr) next.pincode = pinErr;
      }
      if (index === 1) {
        const otherErr = fileIssue(otherDoc, { min: 0, max: 40, label: "document" });
        if (otherErr) next.otherDoc = otherErr;
        const uploadedCount =
          otherDoc.length +
          (isEdit
            ? existingDocuments.filter(
                (doc) => !removedDocuments.some((item) => item.field === doc.field && item.index === doc.index),
              ).length
            : 0);
        if (uploadedCount < 3) {
          if (!otherErr) next.otherDoc = "Please upload at least 3 documents.";
          setErrors(next);
          return false;
        }
      }
      setErrors(next);
      return Object.keys(next).length === 0;
    }
    if (isCreditCard) {
      if (index === 0) {
        const name = fullName.trim();
        if (!name) next.fullName = "Enter the customer's full name.";
        else if (!NAME_PATTERN.test(name)) next.fullName = "Use letters only (spaces and . ' allowed).";
        const mobile = validateMobileNumber(phone);
        if (!mobile.isValid) next.phone = mobile.error ?? "Enter a valid 10-digit mobile number.";
        if (creditCardKind !== "fd" && creditCardKind !== "normal") {
          next.creditCardKind = "Select card type.";
        } else if (creditCardKind === "fd") {
          const amount = rupeeAmount(fdAmount);
          if (amount == null) next.fdAmount = "Enter FD amount.";
          else if (amount < 5_000) next.fdAmount = "FD amount must be at least ₹5,000.";
        } else if (cibilBand) {
          const blocked = cibilRejectMessage(cibilBand, false);
          if (blocked) next.cibilBand = blocked;
        }
      }
      if (index === 1) {
        if (!email.trim()) next.email = "Enter an email address.";
        else if (!EMAIL_PATTERN.test(email.trim().toLowerCase())) next.email = "Enter a valid email address.";
        const pinErr = validateLeadPincode(pincode);
        if (!pincode.trim()) next.pincode = "Enter pincode.";
        else if (pinErr) next.pincode = pinErr;
        const birth = dobError(dob);
        if (birth) next.dob = birth;
        const income = salaryError(netSalary, MIN_NET_MONTHLY_INCOME, "income");
        if (income) next.netSalary = income;
        if (!transferMode) next.transferMode = "Select how salary is paid.";
      }
      setErrors(next);
      return Object.keys(next).length === 0;
    }
    if (hasIntro && index === 0 && isBalanceTransfer) {
      const loanErrors = balanceTransferLoanErrors({
        loanType: btLoanType,
        bank: btBank,
        otherBank: btOtherBank,
        balance: btBalance,
        rate: btRate,
        topup: btTopup,
      });
      if (loanErrors.loanType) next.btLoanType = loanErrors.loanType;
      if (loanErrors.bank) next.btBank = loanErrors.bank;
      if (loanErrors.otherBank) next.btOtherBank = loanErrors.otherBank;
      if (loanErrors.balance) next.btBalance = loanErrors.balance;
      if (loanErrors.rate) next.btRate = loanErrors.rate;
      if (loanErrors.topup) next.btTopup = loanErrors.topup;
    } else if (hasIntro && index === 0) {
      if (isHomeLoan && !loanPurpose) next.loanPurpose = "Select the purpose of the loan.";
      if (isVehicleLoan && !isLoanAgainstCar && !vehicleType) next.vehicleType = "Select vehicle type.";
      if (needsUsedCarFields) {
        const model = carModel.trim();
        if (model.length < 2) next.carModel = "Enter car detail / model.";
        if (existingCarLoan !== "yes" && existingCarLoan !== "no") {
          next.existingCarLoan = "Select yes or no.";
        }
        if (needsLacCarExtras) {
          if (!CAR_OWNERSHIP_OPTIONS.some((option) => option.value === carOwnership)) {
            next.carOwnership = "Select car ownership.";
          }
          const year = Number(carYear);
          const thisYear = new Date().getFullYear();
          if (!Number.isInteger(year) || year < CAR_YEAR_START || year > thisYear) {
            next.carYear = "Select car manufacturing year.";
          } else if (year < CAR_MODEL_MIN_YEAR) {
            next.carYear = "We can't process this loan if the car model is older than 2015.";
          }
          if (existingCarLoan === "yes") {
            const pending = rupeeAmount(pendingCarLoan);
            if (pending == null || pending < 1) next.pendingCarLoan = "Enter how much loan is pending.";
          }
        }
        if (needsVehicleRcNumber && !isValidVehicleRc(vehicleRcNumber)) {
          next.vehicleRcNumber = "Enter a valid vehicle RC number (e.g. MH12AB1234).";
        }
      }
      if (!employmentType) next.employmentType = "Select employment type.";
      if (needsCibil) {
        if (!cibilChoices(isVehicleLoan).some((option) => option.value === cibilBand)) {
          next.cibilBand = "Select CIBIL score.";
        } else {
          const blocked = cibilRejectMessage(cibilBand, isVehicleLoan);
          if (blocked) next.cibilBand = blocked;
        }
      }
    }
    if (index === loanStep && isBalanceTransfer) {
      const eligibilityErrors = balanceTransferEligibilityErrors({
        emiDuration: btEmiDuration,
        emiTrack: btEmiTrack,
        employment: btEmployment,
        income: btIncome,
        pincode: btPropertyPincode,
      });
      if (eligibilityErrors.emiDuration) next.btEmiDuration = eligibilityErrors.emiDuration;
      if (eligibilityErrors.emiTrack) next.btEmiTrack = eligibilityErrors.emiTrack;
      if (eligibilityErrors.employment) next.btEmployment = eligibilityErrors.employment;
      if (eligibilityErrors.income) next.btIncome = eligibilityErrors.income;
      if (eligibilityErrors.pincode) next.btPropertyPincode = eligibilityErrors.pincode;
      if (askExistingEmi) {
        if (existingLoan !== "yes" && existingLoan !== "no") {
          next.existingLoan = "Select yes or no.";
        } else if (existingLoan === "yes") {
          const monthly = rupeeAmount(monthlyLoan);
          if (monthly == null || monthly < 1) next.monthlyLoan = "Enter how much loan goes every month.";
        }
      }
    } else if (index === loanStep) {
      if (!hasIntro && !cibilChoices(false).some((option) => option.value === cibilBand)) {
        next.cibilBand = "Select CIBIL score.";
      } else if (!hasIntro) {
        const blocked = cibilRejectMessage(cibilBand, false);
        if (blocked) next.cibilBand = blocked;
      }
      const amount = rupeeAmount(loanAmount);
      const minAmount = loanMin;
      const maxAmount = loanLimits.max;
      if (amount == null) next.loanAmount = "Enter the required loan amount.";
      else if (amount < minAmount) next.loanAmount = `Loan amount must be at least ₹${minAmount.toLocaleString("en-IN")}.`;
      else if (amount > maxAmount) {
        next.loanAmount = `Loan amount cannot be more than ₹${maxAmount.toLocaleString("en-IN")}.`;
      }
      if (useBusinessDetails) {
        if (!businessRegistration) next.businessRegistration = "Select business registration.";
        else if (businessRegistration === "none") {
          next.businessRegistration = "We can't process this loan without a business registration";
        }
        if (!yearlyTurnover) next.yearlyTurnover = "Select yearly turnover.";
        if (!businessVintage) next.businessVintage = "Select business vintage.";
        else if (businessVintage === "Less than 1 year") {
          next.businessVintage = "We can't process this loan if the business is less than 1 year old";
        }
      } else {
        const salary = salaryError(
          netSalary,
          MIN_NET_MONTHLY_INCOME,
          "salary",
        );
        if (salary) next.netSalary = salary;
      if (!transferMode) next.transferMode = "Select salary transfer mode.";
        else if (transferMode === "cash" || transferMode === "cheque") next.transferMode = MSG_SALARY_CASH_PANEL;
      }
      if (askExistingEmi) {
        if (existingLoan !== "yes" && existingLoan !== "no") {
          next.existingLoan = "Select yes or no.";
        } else if (existingLoan === "yes") {
          const monthly = rupeeAmount(monthlyLoan);
          if (monthly == null || monthly < 1) next.monthlyLoan = "Enter how much loan goes every month.";
        }
      }
      if (!useBusinessDetails && !isVehicleLoan && !next.loanAmount && !next.netSalary && !next.existingLoan && !next.monthlyLoan) {
        const blocked = loanNotEligibleMessage({
          category: "personal_loan",
          netMonthlyIncome: Number(netSalary),
          employmentType: "salaried",
          cibilBand: "above_700",
          hasExistingEmi: existingLoan === "yes",
          totalMonthlyEmi: existingLoan === "yes" ? Number(monthlyLoan) : 0,
          requiredAmount: Number(loanAmount),
        });
        if (blocked) next.loanAmount = blocked;
      }
    }
    if (index === customerStep) {
      const name = fullName.trim();
      if (!name) next.fullName = "Enter the customer's full name.";
      else if (!NAME_PATTERN.test(name)) next.fullName = "Use letters only (spaces and . ' allowed).";
      const birth = dobError(dob);
      if (birth) next.dob = birth;
      const mobile = validateMobileNumber(phone);
      if (!mobile.isValid) next.phone = mobile.error ?? "Enter a valid 10-digit mobile number.";
      if (!email.trim()) next.email = "Enter an email address.";
      else if (!EMAIL_PATTERN.test(email.trim().toLowerCase())) next.email = "Enter a valid email address.";
      if (!pan) next.pan = "Enter PAN card number.";
      else if (!(isEdit && isMaskedPan(pan)) && !PAN_PATTERN.test(pan)) {
        next.pan = "Enter a valid PAN (e.g. ABCDE1234F).";
      }
    }
    if (index === addressStep) {
      const address = homeAddress.trim();
      if (!address) next.homeAddress = "Enter current home address.";
      else if (address.length < 8) next.homeAddress = "Enter a complete home address.";
      const cityName = city.trim();
      if (!cityName) next.city = "Enter city.";
      else if (!PLACE_PATTERN.test(cityName)) next.city = "Enter a valid city name.";
      const pinErr = validateLeadPincode(pincode);
      if (!pincode.trim()) next.pincode = "Enter pincode.";
      else if (pinErr) next.pincode = pinErr;
      if (!state) next.state = "Select state.";
      else if (!(INDIA_STATES as readonly string[]).includes(state)) next.state = "Select a valid state.";
      if (!houseType) next.houseType = "Select whether the house is owned or rented.";
    }
    if (index === workStep) {
      const name = companyName.trim();
      if (!name) next.companyName = useBusinessDetails ? "Enter business name." : "Enter company name.";
      else if (name.length < 2) next.companyName = useBusinessDetails ? "Enter a valid business name." : "Enter a valid company name.";
      if (useBusinessDetails && !businessType) next.businessType = "Select business type.";
      const address = companyAddress.trim();
      if (!address) next.companyAddress = useBusinessDetails ? "Enter business address." : "Enter company address.";
      else if (address.length < 8) next.companyAddress = useBusinessDetails ? "Enter a complete business address." : "Enter a complete company address.";
      if (useBusinessDetails && !businessPlace) next.businessPlace = "Select whether the business place is owned or rented.";
      const cityName = workCity.trim();
      if (!cityName) next.workCity = "Enter city.";
      else if (!PLACE_PATTERN.test(cityName)) next.workCity = "Enter a valid city name.";
      const pinErr = validateLeadPincode(workPincode);
      if (!workPincode.trim()) next.workPincode = "Enter pincode.";
      else if (pinErr) next.workPincode = pinErr;
      if (!workState) next.workState = "Select state.";
      else if (!(INDIA_STATES as readonly string[]).includes(workState)) next.workState = "Select a valid state.";
    }
    if (index === docsStep) {
      const otherErr = fileIssue(otherDoc, { min: 0, max: 40, label: "document" });
      if (otherErr) next.otherDoc = otherErr;
      const uploadedCount =
        otherDoc.length +
        (isEdit
          ? existingDocuments.filter(
              (doc) => !removedDocuments.some((item) => item.field === doc.field && item.index === doc.index),
            ).length
          : 0);
      if (uploadedCount < 3) {
        if (!otherErr) next.otherDoc = "Please upload at least 3 documents.";
        setErrors(next);
        return false;
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function stepIndexForField(key: FieldKey): number {
    if (isCreditCard) {
      return key === "email" || key === "pincode" || key === "dob" || key === "netSalary" || key === "transferMode"
        ? 1
        : 0;
    }
    if (isInsurance) return key === "otherDoc" ? 1 : 0;
    const intro: FieldKey[] = [
      "loanPurpose",
      "vehicleType",
      "carModel",
      "carOwnership",
      "carYear",
      "existingCarLoan",
      "pendingCarLoan",
      "vehicleRcNumber",
      "employmentType",
      "cibilBand",
    ];
    if (hasIntro && intro.includes(key)) return 0;
    if (key === "cibilBand") return loanStep;
    const loan: FieldKey[] = [
      "loanAmount",
      "netSalary",
      "transferMode",
      "businessRegistration",
      "yearlyTurnover",
      "businessVintage",
      "existingLoan",
      "monthlyLoan",
      "btEmiDuration",
      "btEmiTrack",
      "btEmployment",
      "btIncome",
      "btPropertyPincode",
    ];
    if (loan.includes(key)) return loanStep;
    const customer: FieldKey[] = ["fullName", "dob", "phone", "email", "pan"];
    if (customer.includes(key)) return customerStep;
    const address: FieldKey[] = ["homeAddress", "city", "pincode", "state", "houseType"];
    if (address.includes(key)) return addressStep;
    const work: FieldKey[] = [
      "companyName",
      "businessType",
      "companyAddress",
      "businessPlace",
      "workCity",
      "workPincode",
      "workState",
    ];
    if (work.includes(key)) return workStep;
    return docsStep;
  }

  function jumpToFieldError(key: FieldKey, message: string) {
    setSubmitError("");
    setErrors({ [key]: message });
    setStep(stepIndexForField(key));
  }

  function firstInvalidContentStep(): number | null {
    const lastIndex = isCreditCard || isInsurance ? 1 : docsStep;
    for (let i = 0; i <= lastIndex; i += 1) {
      if (!validateStep(i)) return i;
    }
    return null;
  }

  function applyServerValidationError(field?: string, message?: string, fallback = "Could not submit application.") {
    const msg = toPublicClientError(message, fallback);
    const key = mapApplyApiField(field, message);
    if (key) {
      jumpToFieldError(key, msg);
      return;
    }
    setSubmitError(msg);
  }

  function goTo(index: number) {
    if (index < 0 || index > maxReached) return;
    setErrors({});
    setStep(index);
  }

  const existingLoanRows = [
    { label: "Existing loan", value: existingLoan === "yes" ? "Yes" : existingLoan === "no" ? "No" : "—" },
    {
      label: "How much loan goes every month?",
      value:
        existingLoan === "no" ? "₹0" : monthlyLoan ? `₹${Number(monthlyLoan).toLocaleString("en-IN")}` : "—",
    },
  ];

  async function submitApplication() {
    if (submitting) return;
    setSubmitting(true);
    setSubmitError("");
    const applyState = {
      product,
      isBalanceTransfer,
      isLoanAgainstCar,
      isVehicleLoan,
      isBusinessLoan,
      isHomeLoan,
      isCreditCard,
      isInsurance,
      loanAmount,
      netSalary,
      transferMode,
      existingLoan,
      monthlyLoan,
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
      vehicleRcNumber,
      insuranceType,
      creditCardKind,
      fdAmount,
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
      aadhaarDoc,
      aadhaarPass,
      photoDoc,
      salarySlips,
      salaryPass,
      itrs,
      itrPass,
      gstCert,
      gstPass,
      propertyPaper,
      vehicleRc,
      bankStatement,
      otherDoc,
      previousInsurance,
      documentPasswords,
      removedDocuments,
    };
    const leadsHref = pathname.startsWith("/admin/") ? "/admin/dashboard/leads" : "/partner/dashboard/leads";
    try {
      if (isPublic) {
        const referralCode = partnerCodeFromShareUrl(pathname, searchParams.get("ref"));
        if (!referralCode) {
          setSubmitError("Open this form from a partner share link.");
          setSubmitting(false);
          return;
        }
        const form = buildPanelApplyFormData(applyState);
        form.set("referralCode", referralCode);
        form.set("apply_channel", "partner_web");
        const res = await fetch("/api/leads/panel-apply", { method: "POST", body: form });
        const data = (await res.json().catch(() => ({}))) as {
          success?: boolean;
          data?: unknown;
          error?: string;
          message?: string;
          field?: string;
          code?: string;
        };
        if (!res.ok || data.success === false) {
          applyServerValidationError(data.field, data.error ?? data.message);
          setSubmitting(false);
          return;
        }
        const savedId = leadIdFromResponse(data.data);
        if (!savedId) {
          setSubmitError("Could not submit application.");
          setSubmitting(false);
          return;
        }
        stashApplyThanks({
          name: fullName.trim(),
          product: productTitle,
          leadId: savedId,
        });
        const login = await customerLogin(phone.trim());
        if (!login.ok) {
          setSubmitError(login.message || "Application saved. Open Check Status to continue.");
          setSubmitting(false);
          return;
        }
        router.replace("/customer/dashboard");
        return;
      }

      if (isEdit && editLeadId) {
        const docsForm = buildEditDocUploadForm(applyState);
        if (docsForm) {
          const docsRes = await fetch(`/api/admin/leads/${encodeURIComponent(editLeadId)}/documents`, {
            method: "POST",
            body: docsForm,
          });
          const docsData = (await docsRes.json().catch(() => ({}))) as {
            success?: boolean;
            documents?: typeof existingDocuments;
            error?: string;
            message?: string;
          };
          if (!docsRes.ok || docsData.success === false) {
            setSubmitError(toPublicClientError(docsData.error ?? docsData.message, "Could not update documents."));
            setSubmitting(false);
            return;
          }
          if (Array.isArray(docsData.documents)) setExistingDocuments(docsData.documents);
          setRemovedDocuments([]);
          setOtherDoc([]);
        }
        const res = await fetch(`/api/admin/leads/${encodeURIComponent(editLeadId)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(buildPanelEditPayload(applyState)),
        });
        const data = (await res.json().catch(() => ({}))) as {
          success?: boolean;
          error?: string;
          message?: string;
          field?: string;
        };
        if (!res.ok || data.success === false) {
          applyServerValidationError(data.field, data.error ?? data.message, "Could not save lead.");
          setSubmitting(false);
          return;
        }
        clearStashedLeadForEdit(editLeadId);
        router.replace(leadsHref);
        return;
      }

      const form = buildPanelApplyFormData(applyState);
      const res = await fetch("/api/admin/leads/apply", { method: "POST", body: form });
      const data = (await res.json().catch(() => ({}))) as {
        success?: boolean;
        error?: string;
        message?: string;
        field?: string;
        code?: string;
      };
      if (!res.ok || data.success === false) {
        applyServerValidationError(data.field, data.error ?? data.message);
        setSubmitting(false);
        return;
      }
      // Keep spinner until navigation; do not clear submitting on success.
      router.replace(leadsHref);
    } catch {
      setSubmitError("Network error. Try again.");
      setSubmitting(false);
    }
  }

  function setTermsAccepted(checked: boolean) {
    setTermsAcceptedState(checked);
    if (checked) setTermsError("");
  }

  function goNext() {
    if (isLast) {
      if (isPublic && !termsAccepted) {
        setTermsError("Please tick the checkbox to continue.");
        return;
      }
      const invalid = firstInvalidContentStep();
      if (invalid != null) {
        setStep(invalid);
        return;
      }
      void submitApplication();
      return;
    }
    if (!validateStep(step)) return;
    const next = step + 1;
    setStep(next);
    setMaxReached((n) => Math.max(n, next));
  }

  const productTitle = applyProductTitle(pageSlug, catalogCard?.title);

  return {
    router,
    pathname,
    params,
    pageSlug,
    product,
    productTitle,
    isPublic,
    isEdit,
    editLeadId,
    editReady,
    existingDocuments,
    hasExistingDoc,
    isCreditCard,
    isInsurance,
    isBusinessLoan,
    isHomeLoan,
    isBalanceTransfer,
    isLoanAgainstCar,
    isVehicleLoan,
    needsUsedCarFields,
    needsVehicleRcNumber,
    needsLacCarExtras,
    needsCibil,
    askExistingEmi,
    vehicleOptions,
    step,
    setStep,
    maxReached,
    setMaxReached,
    submitting,
    submitError,
    setSubmitError,
    termsAccepted,
    setTermsAccepted,
    termsError,
    loanAmount,
    setLoanAmount,
    serviceCards,
    catalogCard,
    loanLimits,
    loanMin,
    loanAmountPlaceholder,
    netSalary,
    setNetSalary,
    transferMode,
    setTransferMode,
    existingLoan,
    setExistingLoan,
    monthlyLoan,
    setMonthlyLoan,
    businessRegistration,
    setBusinessRegistration,
    yearlyTurnover,
    setYearlyTurnover,
    businessVintage,
    setBusinessVintage,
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
    setErrors,
    homePin,
    workPin,
    hasIntro,
    useBusinessDetails,
    vehicleStepTitle,
    carYears,
    insuranceNeedsRc,
    steps,
    loanStep,
    customerStep,
    addressStep,
    workStep,
    docsStep,
    current,
    isLast,
    clearError,
    validateStep,
    goTo,
    existingLoanRows,
    goNext,
  };
}

type PartnerApplyState = ReturnType<typeof usePartnerApplyState>;

const PartnerApplyContext = createContext<PartnerApplyState | null>(null);

export function PartnerApplyProvider({
  children,
  mode = "panel",
  productSlug,
}: {
  children: ReactNode;
  mode?: PartnerApplyMode;
  productSlug?: string;
}) {
  const value = usePartnerApplyState(mode, productSlug);
  return <PartnerApplyContext.Provider value={value}>{children}</PartnerApplyContext.Provider>;
}

export function usePartnerApply() {
  const value = useContext(PartnerApplyContext);
  if (!value) throw new Error("Partner apply form is missing its provider.");
  return value;
}
