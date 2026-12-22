"use client";

import { Fraunces, Source_Sans_3 } from "next/font/google";

const displayFont = Fraunces({
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});

const bodyFont = Source_Sans_3({
  subsets: ["latin"],
  weight: ["400", "600"],
  display: "swap",
});

const ROLE_LABEL = "Loan & insurance Expert advisor";

export function PartnerAdvisorCapsule({
  label = ROLE_LABEL,
}: {
  label?: string;
}) {
  return (
    <p
      className={`${bodyFont.className} partner-hero-role mt-3 inline-flex max-w-full items-center rounded-full border border-white/40 bg-white/15 px-4 py-0.5 text-sm font-semibold leading-tight tracking-wide text-white shadow-[0_6px_18px_rgba(15,10,60,0.18)] backdrop-blur-sm sm:mt-3.5 sm:px-5 sm:py-1 sm:text-base`}
    >
      {label}
    </p>
  );
}

/** Presentational partner hero: advisor name + role capsule. */
export default function PartnerAdvisorHero({
  name,
  loading = false,
}: {
  name: string;
  loading?: boolean;
}) {
  return (
    <section
      className="partner-landing-hero relative isolate overflow-hidden pt-16 pb-4 md:pt-20"
      aria-label="Partner advisor"
    >
      <div
        className="absolute inset-0 bg-[linear-gradient(135deg,#2B22C8_0%,#4236FB_38%,#6B4CFF_62%,#FF7E29_100%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -left-16 top-0 h-56 w-56 rounded-full bg-white/15 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -right-10 bottom-0 h-48 w-48 rounded-full bg-[#FF7E29]/35 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 20%, rgba(255,255,255,0.35) 0, transparent 42%), radial-gradient(circle at 80% 70%, rgba(255,255,255,0.18) 0, transparent 40%)",
        }}
        aria-hidden
      />

      <div className="relative mx-auto flex max-w-screen-xl flex-col items-center justify-center px-4 py-5 text-center sm:px-6 sm:py-5 lg:px-8">
        {loading ? (
          <>
            <div className="h-9 w-44 animate-pulse rounded-lg bg-white/25 sm:h-11 sm:w-56" aria-hidden />
            <div className="mt-3 h-8 w-56 animate-pulse rounded-full bg-white/20 sm:mt-3.5 sm:h-9 sm:w-64" aria-hidden />
          </>
        ) : (
          <>
            <p
              className={`${displayFont.className} partner-hero-name max-w-4xl text-balance text-3xl font-semibold leading-tight text-white sm:text-4xl md:text-5xl`}
            >
              <span className="partner-hero-name-shine partner-hero-heartbeat">{name}</span>
            </p>
            <PartnerAdvisorCapsule />
          </>
        )}
      </div>
    </section>
  );
}
