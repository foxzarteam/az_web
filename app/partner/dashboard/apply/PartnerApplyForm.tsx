"use client";

import { Suspense } from "react";
import { ADMIN_BTN_PRIMARY, ADMIN_BTN_SECONDARY, ADMIN_CARD } from "@/app/components/shared/crm/ui";
import { SubmitApplicationButton } from "./applyUi";
import { PartnerApplyProvider, usePartnerApply } from "./partnerApplyContext";
import { PartnerCardSteps } from "./PartnerCardSteps";
import { PartnerDocsStep } from "./PartnerDocsStep";
import { PartnerIntroStep } from "./PartnerIntroStep";
import { PartnerLoanStep } from "./PartnerLoanStep";
import { PartnerProfileStep } from "./PartnerProfileStep";

function PartnerApplyView() {
  const {
    isCreditCard,
    isInsurance,
    isEdit,
    editReady,
    step,
    maxReached,
    hasIntro,
    steps,
    loanStep,
    customerStep,
    addressStep,
    workStep,
    current,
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
      {isEdit ? (
        <h1 className="mb-1 text-xl font-semibold text-slate-900 sm:text-2xl">Edit lead</h1>
      ) : null}
      <p className="mb-2 text-sm text-slate-500">
        Step {step + 1} of {steps.length}:{" "}
        <span className="font-semibold text-slate-900">{current}</span>
      </p>

      <div className="mb-5 flex min-w-0 gap-1.5 sm:mb-6 sm:gap-2">
        {steps.map((label, index) => {
          const active = index === step;
          const done = index < step;
          const allowed = index <= maxReached;
          return (
            <button
              key={label}
              type="button"
              disabled={!allowed}
              onClick={() => goTo(index)}
              className="min-w-0 flex-1 bg-transparent p-0 text-left disabled:cursor-default"
            >
              <span
                className={`block h-1.5 rounded-full sm:mb-2 ${
                  active || done ? "bg-[#4236FB]" : "bg-slate-200"
                }`}
              />
              <span
                className={`hidden truncate text-[13px] sm:block ${
                  active ? "font-semibold text-slate-900" : "text-slate-400"
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>

      <div className={`${ADMIN_CARD} min-w-0 max-w-full p-4 sm:p-7`}>
        {isCreditCard || isInsurance ? (
          <PartnerCardSteps />
        ) : hasIntro && step === 0 ? (
          <PartnerIntroStep />
        ) : step === loanStep ? (
          <PartnerLoanStep />
        ) : step === customerStep || step === addressStep || step === workStep ? (
          <PartnerProfileStep />
        ) : (
          <PartnerDocsStep />
        )}

        {submitError ? (
          <p className="mt-4 break-words text-sm text-red-600" role="alert">
            {submitError}
          </p>
        ) : null}

        {isLast && !isCreditCard ? null : (
        <div
          className={`relative z-10 mt-6 flex border-t border-slate-100 pt-4 sm:mt-8 sm:pt-5 ${
            step === 0
              ? "justify-stretch sm:justify-end"
              : "flex-col-reverse gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"
          }`}
        >
          {step > 0 ? (
            <button type="button" className={`${ADMIN_BTN_SECONDARY} w-full sm:w-auto`} onClick={() => goTo(step - 1)} disabled={submitting}>
            Back
          </button>
          ) : null}
          {isLast ? (
            <SubmitApplicationButton
              submitting={submitting}
              onClick={goNext}
              label={isEdit ? "Save changes" : "Submit application"}
              pendingLabel={isEdit ? "Saving…" : "Submit application"}
              className={`${ADMIN_BTN_PRIMARY} inline-flex w-full items-center justify-center gap-2 sm:w-auto`}
              spinnerClassName="border-white/30 border-t-white"
            />
          ) : (
            <button type="button" className={`${ADMIN_BTN_PRIMARY} w-full sm:w-auto`} onClick={goNext} disabled={submitting}>
              Next Step <span aria-hidden>→</span>
          </button>
          )}
        </div>
        )}
      </div>
    </div>
  );
}

function PartnerApplyFormInner({ mode }: { mode?: "panel" | "public" }) {
  return (
    <PartnerApplyProvider mode={mode}>
      <PartnerApplyView />
    </PartnerApplyProvider>
  );
}

export default function PartnerApplyForm({ mode = "panel" }: { mode?: "panel" | "public" }) {
  return (
    <Suspense fallback={<div className="px-3 py-6 text-sm text-slate-500 sm:px-6">Loading form…</div>}>
      <PartnerApplyFormInner mode={mode} />
    </Suspense>
  );
}
