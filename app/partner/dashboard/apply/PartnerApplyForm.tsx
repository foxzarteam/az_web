"use client";

import { Suspense, type ReactNode } from "react";
import { ADMIN_CARD } from "@/app/components/shared/crm/ui";
import TermsAgreementCheckbox from "@/app/components/shared/TermsAgreementCheckbox";
import {
  ApplyStepFooter,
  ApplyStepProgress,
} from "./applyUi";
import { PartnerApplyProvider, usePartnerApply } from "./partnerApplyContext";
import { PartnerCardSteps } from "./PartnerCardSteps";
import { PartnerDocsStep } from "./PartnerDocsStep";
import { PartnerIntroStep } from "./PartnerIntroStep";
import { PartnerLoanStep } from "./PartnerLoanStep";
import { PartnerProfileStep } from "./PartnerProfileStep";

function PartnerApplyStepBody() {
  const {
    isCreditCard,
    isInsurance,
    hasIntro,
    step,
    loanStep,
    customerStep,
    addressStep,
    workStep,
  } = usePartnerApply();

  if (isCreditCard || isInsurance) return <PartnerCardSteps />;
  if (hasIntro && step === 0) return <PartnerIntroStep />;
  if (step === loanStep) return <PartnerLoanStep />;
  if (step === customerStep || step === addressStep || step === workStep) {
    return <PartnerProfileStep />;
  }
  return <PartnerDocsStep />;
}

function PublicApplyTitle({
  title,
  isCreditCard,
  isInsurance,
  isLoanAgainstCar,
}: {
  title: string;
  isCreditCard: boolean;
  isInsurance: boolean;
  isLoanAgainstCar: boolean;
}) {
  const productName = <span className="theme-gradient-text font-extrabold">{title}</span>;
  let content: ReactNode;
  if (isLoanAgainstCar) {
    content = (
      <>
        Get Funds Against Your{" "}
        <span className="theme-gradient-text font-extrabold">Existing Car</span>
      </>
    );
  } else if (isCreditCard) {
    content = (
      <>
        Apply for{" "}
        <span className="theme-gradient-text font-extrabold">Fixed Deposit Credit Card</span>
      </>
    );
  } else if (isInsurance) {
    content = <>Apply for {productName}</>;
  } else {
    content = (
      <>
        Check {productName} Eligibility
      </>
    );
  }
  return (
    <h1 className="mb-3 min-w-0 text-xl font-semibold leading-snug text-midnight_text dark:text-white sm:text-2xl">
      {content}
    </h1>
  );
}

function PartnerApplyView() {
  const {
    isCreditCard,
    isInsurance,
    isLoanAgainstCar,
    isPublic,
    productTitle,
    termsAccepted,
    setTermsAccepted,
    termsError,
    isEdit,
    editReady,
    step,
    maxReached,
    steps,
    isLast,
    goTo,
    goNext,
    submitting,
    submitError,
  } = usePartnerApply();

  if (!editReady) {
    return <div className="px-3 py-6 text-sm text-slate-500 sm:px-6">Loading lead…</div>;
  }

  const stepContent = (
    <>
      <PartnerApplyStepBody />

      {submitError ? (
        <p className="mt-4 break-words text-sm text-red-600" role="alert">
          {submitError}
        </p>
      ) : null}
    </>
  );

  const footer = (
    <ApplyStepFooter
      step={step}
      isLast={isLast}
      submitting={submitting}
      isEdit={isEdit}
      hideFooter={isLast && !isCreditCard}
      onBack={() => goTo(step - 1)}
      onNext={goNext}
    />
  );

  if (isPublic) {
    return (
      <div className="min-w-0 max-w-full py-4 sm:py-6">
        <div className="theme-gradient-bg w-full min-w-0 rounded-2xl p-[1px] shadow-xl sm:rounded-3xl">
          <div className="flex min-w-0 flex-col rounded-2xl bg-white px-4 py-4 sm:rounded-3xl sm:px-6 sm:py-6 md:px-7 lg:py-7 dark:bg-darklight">
            <PublicApplyTitle
              title={productTitle}
              isCreditCard={isCreditCard}
              isInsurance={isInsurance}
              isLoanAgainstCar={isLoanAgainstCar}
            />
            <ApplyStepProgress steps={steps} step={step} maxReached={maxReached} onGoTo={goTo} />
            {stepContent}
            <div className="mt-5">
              <TermsAgreementCheckbox
                id="public-apply-terms"
                variant="lead"
                checked={termsAccepted}
                onChange={setTermsAccepted}
                textClassName="text-xs leading-snug text-gray-600 dark:text-gray-400 sm:text-sm"
              />
              {termsError ? (
                <p className="mt-1.5 text-xs text-red-600" role="alert">
                  {termsError}
                </p>
              ) : null}
            </div>
            {footer}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-w-0 max-w-full px-3 py-4 sm:px-6 sm:py-5 lg:px-8">
      {isEdit ? (
        <h1 className="mb-1 text-xl font-semibold text-slate-900 sm:text-2xl">Edit lead</h1>
      ) : null}

      <ApplyStepProgress steps={steps} step={step} maxReached={maxReached} onGoTo={goTo} />

      <div className={`${ADMIN_CARD} min-w-0 max-w-full p-4 sm:p-7`}>
        {stepContent}
        {footer}
      </div>
    </div>
  );
}

function PartnerApplyFormInner({
  mode,
  productSlug,
}: {
  mode?: "panel" | "public";
  productSlug?: string;
}) {
  return (
    <PartnerApplyProvider mode={mode} productSlug={productSlug}>
      <PartnerApplyView />
    </PartnerApplyProvider>
  );
}

export default function PartnerApplyForm({
  mode = "panel",
  productSlug,
}: {
  mode?: "panel" | "public";
  productSlug?: string;
}) {
  return (
    <Suspense fallback={<div className="px-3 py-6 text-sm text-slate-500 sm:px-6">Loading form…</div>}>
      <PartnerApplyFormInner mode={mode} productSlug={productSlug} />
    </Suspense>
  );
}
