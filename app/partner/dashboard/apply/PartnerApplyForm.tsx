"use client";

import { Suspense } from "react";
import { ADMIN_CARD } from "@/app/components/shared/crm/ui";
import {
  ApplyProductHeading,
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

function PartnerApplyView() {
  const {
    isCreditCard,
    isPublic,
    productTitle,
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

  return (
    <div className="min-w-0 max-w-full px-3 py-4 sm:px-6 sm:py-5 lg:px-8">
      {isPublic ? <ApplyProductHeading title={productTitle} /> : null}
      {isEdit ? (
        <h1 className="mb-1 text-xl font-semibold text-slate-900 sm:text-2xl">Edit lead</h1>
      ) : null}

      <ApplyStepProgress steps={steps} step={step} maxReached={maxReached} onGoTo={goTo} />

      <div className={`${ADMIN_CARD} min-w-0 max-w-full p-4 sm:p-7`}>
        <PartnerApplyStepBody />

        {submitError ? (
          <p className="mt-4 break-words text-sm text-red-600" role="alert">
            {submitError}
          </p>
        ) : null}

        <ApplyStepFooter
          step={step}
          isLast={isLast}
          submitting={submitting}
          isEdit={isEdit}
          hideFooter={isLast && !isCreditCard}
          onBack={() => goTo(step - 1)}
          onNext={goNext}
        />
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
