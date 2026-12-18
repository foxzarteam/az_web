"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { PERSONAL_LOAN_EMI_LIMITS, COLORS } from "@/app/config/constants";
import { formatRupee } from "@/app/lib/format";
import { captureAffiliateCodeFromLocation } from "@/app/lib/affiliate/refCookie";

/** Monthly reducing-balance EMI — the standard method lenders use for term loans. */
function calculateEMI(principal: number, annualRate: number, years: number) {
  if (principal <= 0 || years <= 0) return { emi: 0, totalInterest: 0, totalAmount: 0 };
  const monthlyRate = annualRate / 100 / 12;
  const months = years * 12;
  if (monthlyRate === 0) {
    const emi = Math.ceil(principal / months);
    const totalAmount = emi * months;
    return { emi, totalInterest: Math.max(0, totalAmount - principal), totalAmount };
  }
  const emiRaw =
    (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) /
    (Math.pow(1 + monthlyRate, months) - 1);
  const emi = Math.round(emiRaw);
  const totalAmount = emi * months;
  const totalInterest = totalAmount - principal;
  return { emi, totalInterest, totalAmount };
}

function clampValue(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

/** Snap to step; always allow exact min/max so the amount slider can hit ₹1 crore. */
function snapToStep(value: number, min: number, max: number, step: number): number {
  if (!Number.isFinite(value)) return min;
  if (value >= max) return max;
  if (value <= min) return min;
  const steps = Math.round((value - min) / step);
  const snapped = min + steps * step;
  const decimals = String(step).includes(".") ? String(step).split(".")[1].length : 0;
  return clampValue(Number(snapped.toFixed(decimals)), min, max);
}

/**
 * Block numbers outside min/max. A short prefix (such as "10" while typing "1000000")
 * stays in the box so the rest can be typed. A finished out-of-range number snaps to the limit.
 * In-range numbers update the EMI immediately.
 */
function applyBoundedText(
  raw: string,
  min: number,
  max: number,
  decimals: number,
  setText: (value: string) => void,
  setValue: (value: number) => void,
) {
  if (!raw || raw === ".") {
    setText(raw);
    return;
  }
  const value = Number(raw);
  if (!Number.isFinite(value)) return;
  const show = (next: number) => (decimals === 0 ? String(next) : String(roundTo(next, decimals)));
  if (value > max) {
    const capped = roundTo(max, decimals);
    setText(show(capped));
    setValue(capped);
    return;
  }
  if (value >= min) {
    setText(raw);
    setValue(roundTo(value, decimals));
    return;
  }
  const intDigits = (raw.split(".")[0] ?? "").replace(/^0+/, "") || "0";
  const stillTyping = !raw.includes(".") && intDigits.length < String(Math.trunc(max)).length;
  if (stillTyping) {
    setText(raw);
    return;
  }
  const floored = roundTo(min, decimals);
  setText(show(floored));
  setValue(floored);
}

/** Amount range for this tool only. Apply forms keep their own product limits. */
const LIMITS = {
  ...PERSONAL_LOAN_EMI_LIMITS,
  MAX_AMOUNT: 1_00_00_000,
};

function formatRate(value: number): string {
  return String(roundTo(value, 2));
}

export default function Calculator() {
  const router = useRouter();
  const [principal, setPrincipal] = useState(500_000);
  const [principalText, setPrincipalText] = useState("500000");
  const [annualRate, setAnnualRate] = useState(12);
  const [rateText, setRateText] = useState("12");
  const [tenureYears, setTenureYears] = useState(4);
  const [tenureText, setTenureText] = useState("4");

  const { emi, totalInterest, totalAmount } = useMemo(
    () => calculateEMI(principal, annualRate, tenureYears),
    [principal, annualRate, tenureYears]
  );

  const total = totalAmount || 1;
  const principalShare = totalAmount ? principal / total : 1;
  const principalPct = totalAmount ? Math.round(principalShare * 100) : 100;
  const interestPct = totalAmount ? 100 - principalPct : 0;
  const months = tenureYears * 12;

  const setAmountFromSlider = (raw: number) => {
    const next = snapToStep(raw, LIMITS.MIN_AMOUNT, LIMITS.MAX_AMOUNT, LIMITS.STEP_AMOUNT);
    setPrincipal(next);
    setPrincipalText(String(next));
  };

  const setRateFromSlider = (raw: number) => {
    const next = snapToStep(raw, LIMITS.MIN_RATE, LIMITS.MAX_RATE, LIMITS.STEP_RATE);
    setAnnualRate(next);
    setRateText(formatRate(next));
  };

  const setTenureFromSlider = (raw: number) => {
    const next = snapToStep(raw, LIMITS.MIN_TENURE, LIMITS.MAX_TENURE, 1);
    setTenureYears(next);
    setTenureText(String(next));
  };
  const r = 80;
  const circumference = 2 * Math.PI * r;
  const principalDash = principalShare * circumference;

  return (
    <section
      id="emi-calculator"
      className="w-full min-w-0 bg-white py-16 dark:bg-semidark sm:py-20 md:py-24"
      aria-labelledby="emi-calculator-heading"
    >
      <div
        className="container mx-auto w-full min-w-0 max-w-full px-4 sm:px-6 lg:px-8 lg:max-w-screen-xl md:max-w-screen-md"
        data-aos="fade-left"
      >
        <div className="grid w-full min-w-0 grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-2 lg:gap-10">
        <div
          className="flex min-w-0 w-full flex-col items-start justify-start gap-4 text-left"
          data-aos="fade-right"
        >
          <div className="mb-5 w-full min-w-0 sm:mb-7">
            <h2
              id="emi-calculator-heading"
              className="mb-1 text-lg font-bold text-midnight_text dark:text-white sm:text-xl md:text-2xl lg:text-3xl"
            >
              Loan <span className="theme-gradient-text">EMI Calculator</span>
            </h2>
            <p className="text-sm leading-snug text-gray sm:text-base md:text-lg">
              Know your monthly EMI and total repayment before you apply.
            </p>
          </div>

          <div className="mb-4 grid w-full grid-cols-2 gap-x-2.5 gap-y-5 sm:mb-5 sm:gap-x-3 sm:gap-y-6">
            {[
              { label: "Monthly EMI", value: formatRupee(emi) },
              { label: "Principal amount", value: formatRupee(principal) },
              { label: "Total interest", value: formatRupee(totalInterest) },
              { label: "Total amount", value: formatRupee(totalAmount) },
            ].map((card) => (
              <div
                key={card.label}
                className="theme-gradient-bg min-w-0 rounded-2xl p-px shadow-[0_6px_16px_rgba(66,54,251,0.12)]"
              >
                <div className="rounded-[15px] bg-[#EEF0FF] px-3.5 py-2 text-midnight_text sm:px-4 sm:py-2.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#4236FB] sm:text-[11px]">
                    {card.label}
                  </p>
                  <p className="mt-0.5 truncate text-base font-bold tabular-nums text-midnight_text sm:text-lg">
                    {card.value}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex w-full flex-col items-center">
            <div className="relative h-48 w-48 xs:h-56 xs:w-56 sm:h-64 sm:w-64 md:h-72 md:w-72">
              <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90">
                <defs>
                  <linearGradient id="principalGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor={COLORS.GRADIENT_START} />
                    <stop offset="100%" stopColor={COLORS.GRADIENT_END} />
                  </linearGradient>
                </defs>
                <circle cx="100" cy="100" r={r} fill="none" stroke="#EDE5FF" strokeWidth="22" className="dark:opacity-80" />
                <circle
                  cx="100"
                  cy="100"
                  r={r}
                  fill="none"
                  stroke="#D4BCFA"
                  strokeWidth="22"
                  className="dark:opacity-90"
                />
                <circle
                  cx="100"
                  cy="100"
                  r={r}
                  fill="none"
                  stroke="url(#principalGradient)"
                  strokeWidth="22"
                  strokeDasharray={`${principalDash} ${circumference - principalDash}`}
                  strokeLinecap="butt"
                  className="transition-all duration-500 ease-out"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xs uppercase tracking-wide text-gray">Principal</span>
                <span className="text-lg font-bold text-midnight_text dark:text-white sm:text-xl">
                  {principalPct}%
                </span>
                <span className="mt-0.5 text-xs text-gray">
                  Interest {interestPct}%
                </span>
                <span className="mt-1 text-[11px] text-gray">{months} months</span>
              </div>
            </div>
          </div>
        </div>

        <div
          className="flex min-w-0 w-full flex-col items-start justify-start"
          data-aos="fade-left"
        >
          <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-border bg-white shadow-lg dark:border-dark_border dark:bg-darklight">
            <div className="theme-gradient-bg px-6 py-4 text-center">
              <p className="text-xl font-bold text-white">Loan EMI Calculator</p>
              <p className="mt-1 text-sm text-white/80">Calculate EMI for your loan</p>
            </div>

            <div className="space-y-6 p-6 text-left">
              <div>
                <label htmlFor="calc-pl-principal" className="mb-1 block text-sm font-medium text-midnight_text dark:text-gray-300">
                  Loan amount (₹)
                </label>
                <input
                  id="calc-pl-principal"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  value={principalText}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/[^\d]/g, "");
                    applyBoundedText(raw, LIMITS.MIN_AMOUNT, LIMITS.MAX_AMOUNT, 0, setPrincipalText, setPrincipal);
                  }}
                  onBlur={() => {
                    const parsed = Number(principalText);
                    const next = Number.isFinite(parsed)
                      ? clampValue(Math.round(parsed), LIMITS.MIN_AMOUNT, LIMITS.MAX_AMOUNT)
                      : principal;
                    setPrincipal(next);
                    setPrincipalText(String(next));
                  }}
                  className="w-full rounded-lg border border-border bg-white px-4 py-3 text-midnight_text focus:border-primary focus:ring-2 focus:ring-primary dark:border-dark_border dark:bg-darkmode dark:text-white"
                />
                <input
                  type="range"
                  min={LIMITS.MIN_AMOUNT}
                  max={LIMITS.MAX_AMOUNT}
                  step={LIMITS.STEP_AMOUNT}
                  value={principal}
                  aria-label="Loan amount slider"
                  aria-valuetext={formatRupee(principal)}
                  onChange={(e) => setAmountFromSlider(Number(e.target.value))}
                  className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-primary/20 accent-primary"
                />
              </div>

              <div>
                <label htmlFor="calc-pl-rate" className="mb-1 block text-sm font-medium text-midnight_text dark:text-gray-300">
                  Interest rate (p.a. %)
                </label>
                <input
                  id="calc-pl-rate"
                  type="text"
                  inputMode="decimal"
                  autoComplete="off"
                  value={rateText}
                  onChange={(e) => {
                    const cleaned = e.target.value.replace(/[^\d.]/g, "");
                    const [head, ...rest] = cleaned.split(".");
                    const raw = rest.length ? `${head}.${rest.join("").slice(0, 2)}` : head;
                    applyBoundedText(raw, LIMITS.MIN_RATE, LIMITS.MAX_RATE, 2, setRateText, setAnnualRate);
                  }}
                  onBlur={() => {
                    const parsed = Number(rateText);
                    const next = Number.isFinite(parsed)
                      ? clampValue(roundTo(parsed, 2), LIMITS.MIN_RATE, LIMITS.MAX_RATE)
                      : annualRate;
                    setAnnualRate(next);
                    setRateText(formatRate(next));
                  }}
                  className="w-full rounded-lg border border-border bg-white px-4 py-3 text-midnight_text focus:border-primary focus:ring-2 focus:ring-primary dark:border-dark_border dark:bg-darkmode dark:text-white"
                />
                <input
                  type="range"
                  min={LIMITS.MIN_RATE}
                  max={LIMITS.MAX_RATE}
                  step={LIMITS.STEP_RATE}
                  value={annualRate}
                  aria-label="Interest rate slider"
                  aria-valuetext={`${annualRate}% per annum`}
                  onChange={(e) => setRateFromSlider(Number(e.target.value))}
                  className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-primary/20 accent-primary"
                />
              </div>

              <div>
                <label htmlFor="calc-pl-tenure" className="mb-1 block text-sm font-medium text-midnight_text dark:text-gray-300">
                  Tenure (years)
                </label>
                <input
                  id="calc-pl-tenure"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  value={tenureText}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/\D/g, "").slice(0, 2);
                    applyBoundedText(raw, LIMITS.MIN_TENURE, LIMITS.MAX_TENURE, 0, setTenureText, setTenureYears);
                  }}
                  onBlur={() => {
                    const parsed = Number(tenureText);
                    const next = Number.isFinite(parsed)
                      ? clampValue(Math.round(parsed), LIMITS.MIN_TENURE, LIMITS.MAX_TENURE)
                      : tenureYears;
                    setTenureYears(next);
                    setTenureText(String(next));
                  }}
                  className="w-full rounded-lg border border-border bg-white px-4 py-3 text-midnight_text focus:border-primary focus:ring-2 focus:ring-primary dark:border-dark_border dark:bg-darkmode dark:text-white"
                />
                <input
                  type="range"
                  min={LIMITS.MIN_TENURE}
                  max={LIMITS.MAX_TENURE}
                  step={1}
                  value={tenureYears}
                  aria-label="Loan tenure slider"
                  aria-valuetext={`${tenureYears} years, ${months} months`}
                  onChange={(e) => setTenureFromSlider(Number(e.target.value))}
                  className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-lg bg-primary/20 accent-primary"
                />
              </div>
            </div>

            <div className="border-t border-border bg-gray-50 px-4 py-4 sm:px-5 sm:py-5 md:px-6 dark:border-dark_border dark:bg-darkmode/50">
              <button
                type="button"
                onClick={() => {
                  captureAffiliateCodeFromLocation();
                  router.push("/products/");
                }}
                className="btn-gradient btn-shine relative inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-xl px-6 py-3 text-sm font-bold text-white shadow-[0_8px_24px_rgba(66,54,251,0.3)] transition duration-300 sm:py-3.5 sm:text-base"
              >
                Start Your Application
                <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden>
                  <path d="M4 10h12M12 6l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <p className="mt-3 text-center text-[11px] leading-relaxed text-gray italic">
                *Example only — calculator sliders are not a loan offer. Personal loan applications on Apni Zaroorat are ₹1 lakh–₹50 lakh; the partner lender decides the final amount, rate, and tenure.
              </p>
            </div>
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}
