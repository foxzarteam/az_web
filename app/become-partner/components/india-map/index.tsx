"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import IndiaFlag from "@/app/components/home/hero/IndiaFlag";
import TermsAgreementCheckbox from "@/app/components/shared/TermsAgreementCheckbox";
import { reportFormValidity } from "@/app/lib/formValidation";
import { useRouter } from "next/navigation";
import {
  PUBLIC_INDIA_MAP_FALLBACK_SVG_URL,
  PUBLIC_INDIA_MAP_SVG_URL,
} from "@/app/config/constants";
import { sanitizeMobileInput, validateMobileNumber } from "@/app/lib/validation";
import { toPublicClientError } from "@/app/lib/publicClientError";
import { PARTNER_CATEGORIES } from "@/app/lib/partner/partnerCategories";

interface Pin {
  id: number;
  state: string;
  x: number;
  y: number;
  label: string;
  delay: number;
}

/**
 * x,y = % on the **drawn map bitmap** (0–100 left→right, top→bottom), i.e. inside the
 * letterboxed `object-contain` area — tuned for typical India political / outline SVGs.
 */
const pins: Pin[] = [
  { id: 1, state: "Delhi", x: 48, y: 18, label: "Agent joined", delay: 0 },
  { id: 2, state: "Maharashtra", x: 23, y: 54, label: "Lead submitted", delay: 0.8 },
  { id: 3, state: "Karnataka", x: 37, y: 68, label: "Commission earned", delay: 1.6 },
  { id: 4, state: "Tamil Nadu", x: 44, y: 83, label: "Agent joined", delay: 2.4 },
  { id: 5, state: "Gujarat", x: 17, y: 41, label: "Lead submitted", delay: 3.2 },
  { id: 6, state: "West Bengal", x: 65, y: 39, label: "Commission earned", delay: 4.0 },
  { id: 7, state: "Uttar Pradesh", x: 45, y: 29, label: "Agent joined", delay: 4.8 },
  { id: 8, state: "Rajasthan", x: 27, y: 26, label: "Lead submitted", delay: 5.6 },
  { id: 9, state: "Telangana", x: 40, y: 58, label: "Commission earned", delay: 6.4 },
  { id: 10, state: "Punjab", x: 42, y: 11, label: "Agent joined", delay: 7.2 },
  { id: 11, state: "Haryana", x: 44, y: 16, label: "Lead submitted", delay: 8.0 },
  { id: 12, state: "Kerala", x: 31, y: 85, label: "Commission earned", delay: 8.8 },
  { id: 13, state: "Madhya Pradesh", x: 38, y: 43, label: "Agent joined", delay: 9.6 },
  { id: 14, state: "Bihar", x: 56, y: 34, label: "Lead submitted", delay: 10.4 },
  { id: 15, state: "Odisha", x: 54, y: 49, label: "Commission earned", delay: 11.2 },
];

type MapInset = { left: number; top: number; w: number; h: number };

type HeroFieldErrors = {
  fullName?: string;
  partnerCategory?: string;
  phone?: string;
  password?: string;
  submit?: string;
};

const inputBaseClass =
  "w-full rounded-xl border-2 bg-white px-4 py-3 sm:py-3.5 text-sm sm:text-base text-midnight_text placeholder:text-gray-400 transition-all focus:outline-none focus:ring-2";
const inputOkClass = `${inputBaseClass} border-blue-200 focus:border-blue-500 focus:ring-blue-300/50`;
const inputErrClass = `${inputBaseClass} border-red-500 focus:border-red-500 focus:ring-red-300/50`;

function EyeIcon({ open }: { open: boolean }) {
  if (open) {
    return (
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    );
  }
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M3 3l18 18" />
      <path d="M10.6 10.6A3 3 0 0 0 12 15a3 3 0 0 0 2.4-4.4" />
      <path d="M9.9 5.2A11 11 0 0 1 12 5c6.5 0 10 7 10 7a18 18 0 0 1-3.2 4.4" />
      <path d="M6.1 6.1A18 18 0 0 0 2 12s3.5 7 10 7a10.5 10.5 0 0 0 4.4-1" />
    </svg>
  );
}

export default function IndiaMap({ children }: { children?: React.ReactNode }) {
  const router = useRouter();
  const [visiblePins, setVisiblePins] = useState<Set<number>>(new Set());
  const [fieldErrors, setFieldErrors] = useState<HeroFieldErrors>({});
  const [fullName, setFullName] = useState("");
  const [partnerCategory, setPartnerCategory] = useState("");
  const [mobile, setMobile] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const mapWrapRef = useRef<HTMLDivElement>(null);
  const mapImgRef = useRef<HTMLImageElement>(null);
  const [mapInset, setMapInset] = useState<MapInset | null>(null);

  const mapSrc = PUBLIC_INDIA_MAP_SVG_URL || PUBLIC_INDIA_MAP_FALLBACK_SVG_URL;

  /**
   * With `object-contain`, the <img> layout box fills the wrapper but the **picture** is
   * letterboxed inside it. Pin % must map to the drawn bitmap, not the full element rect.
   */
  const updateMapInset = useCallback(() => {
    const wrap = mapWrapRef.current;
    const img = mapImgRef.current;
    if (!wrap || !img || !img.complete || img.naturalWidth === 0) return;
    const cw = img.clientWidth;
    const ch = img.clientHeight;
    const nw = img.naturalWidth;
    const nh = img.naturalHeight;
    const ww = wrap.clientWidth;
    const wh = wrap.clientHeight;
    if (cw <= 0 || ch <= 0 || nw <= 0 || nh <= 0 || ww <= 0 || wh <= 0) return;

    const scale = Math.min(cw / nw, ch / nh);
    const drawnW = nw * scale;
    const drawnH = nh * scale;
    const offsetX = (cw - drawnW) / 2;
    const offsetY = (ch - drawnH) / 2;

    setMapInset((prev) => {
      const next = {
        left: (offsetX / ww) * 100,
        top: (offsetY / wh) * 100,
        w: (drawnW / ww) * 100,
        h: (drawnH / wh) * 100,
      };
      if (
        prev &&
        Math.abs(prev.left - next.left) < 0.05 &&
        Math.abs(prev.top - next.top) < 0.05 &&
        Math.abs(prev.w - next.w) < 0.05 &&
        Math.abs(prev.h - next.h) < 0.05
      ) {
        return prev;
      }
      return next;
    });
  }, []);

  useLayoutEffect(() => {
    if (!mapSrc) return;
    const wrap = mapWrapRef.current;
    const img = mapImgRef.current;
    if (!wrap || !img) return;

    const schedule = () => requestAnimationFrame(() => requestAnimationFrame(updateMapInset));

    const onLoad = () => {
      if (typeof img.decode === "function") {
        void img.decode().then(schedule).catch(schedule);
      } else {
        schedule();
      }
    };

    const ro = new ResizeObserver(schedule);
    ro.observe(wrap);
    img.addEventListener("load", onLoad);
    if (img.complete) onLoad();
    else schedule();

    return () => {
      ro.disconnect();
      img.removeEventListener("load", onLoad);
    };
  }, [mapSrc, updateMapInset]);

  const clearFieldError = (key: keyof HeroFieldErrors) => {
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const handleMobileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    clearFieldError("phone");
    setMobile(sanitizeMobileInput(e.target.value));
  };

  const handleHeroJoinSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!reportFormValidity(e.currentTarget)) return;
    setFieldErrors({});

    const trimmedName = fullName.trim();
    const errors: HeroFieldErrors = {};

    if (!trimmedName) {
      errors.fullName = "Please enter your full name.";
    }
    if (!PARTNER_CATEGORIES.includes(partnerCategory as (typeof PARTNER_CATEGORIES)[number])) {
      errors.partnerCategory = "Please select a partner category.";
    }
    const mobileCheck = validateMobileNumber(mobile);
    if (!mobileCheck.isValid) {
      errors.phone = mobileCheck.error ?? "Please enter a valid mobile number.";
    }
    if (!/^\d{4}$/.test(password)) {
      errors.password = "Password must be a 4-digit PIN.";
    }

    if (errors.fullName || errors.partnerCategory || errors.phone || errors.password) {
      setFieldErrors(errors);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/agent/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userName: trimmedName,
          partnerCategory,
          mobileNumber: mobile,
          mpin: password,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setFieldErrors({
          submit: toPublicClientError(data.error, "Could not create account. Please try again."),
        });
        return;
      }
      setFullName("");
      setPartnerCategory("");
      setMobile("");
      setPassword("");
      setTermsAccepted(false);
      router.replace("/partner/kyc");
    } catch {
      setFieldErrors({ submit: "Unable to submit right now. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const showPin = (pinId: number) => {
      setVisiblePins((prev) => new Set(prev).add(pinId));
    };

    const hidePin = (pinId: number) => {
      setVisiblePins((prev) => {
        const newSet = new Set(prev);
        newSet.delete(pinId);
        return newSet;
      });
    };

    pins.forEach((pin) => {
      setTimeout(() => showPin(pin.id), pin.delay * 1000);
      setTimeout(() => hidePin(pin.id), (pin.delay + 5) * 1000);
    });

    const interval = setInterval(() => {
      pins.forEach((pin) => {
        setTimeout(() => showPin(pin.id), pin.delay * 1000);
        setTimeout(() => hidePin(pin.id), (pin.delay + 5) * 1000);
      });
    }, 18000);

    return () => clearInterval(interval);
  }, []);

  return (
    <>
      <section className="relative overflow-hidden bg-gray-100 px-4 py-12 sm:px-6 sm:py-16 md:py-20">
        <div className="container relative z-[1] mx-auto max-w-full md:max-w-screen-lg lg:max-w-screen-2xl">
          <div className="mb-0 grid items-center gap-6 sm:gap-8 lg:grid-cols-2 lg:gap-10">
            <div className="order-2 flex w-full items-center justify-center lg:order-1">
              <Image
                src="/images/features/partner-dsa.webp"
                alt="Partner working from a phone, with flexible schedule, zero investment, full support, and earnings up to one lakh per month"
                width={1024}
                height={1536}
                priority
                quality={80}
                sizes="(max-width: 1023px) 320px, 38rem"
                className="h-auto max-h-[22rem] w-auto max-w-full rounded-2xl object-contain sm:max-h-[28rem] sm:rounded-3xl lg:h-[38rem] lg:max-h-[38rem]"
              />
            </div>
            <form
              onSubmit={handleHeroJoinSubmit}
              className="order-1 w-full min-w-0 lg:order-2"
              noValidate
              suppressHydrationWarning
            >
              <div className="rounded-2xl sm:rounded-3xl bg-white/95 backdrop-blur-md border border-white/40 shadow-[0_20px_50px_rgba(0,0,0,0.25)] p-5 sm:p-6 md:p-8 space-y-4">
                <h2 className="text-center text-xl font-bold text-midnight_text sm:text-2xl">
                  Register as a DSA partner
                </h2>
                <div className="min-w-0">
                    <label htmlFor="hero-full-name" className="sr-only">
                      Full Name
                    </label>
                    <input
                      id="hero-full-name"
                      type="text"
                      name="fullName"
                      autoComplete="name"
                      placeholder="Full Name"
                      required
                      value={fullName}
                      onChange={(e) => {
                        clearFieldError("fullName");
                        setFullName(e.target.value);
                      }}
                      aria-invalid={!!fieldErrors.fullName}
                      aria-describedby={fieldErrors.fullName ? "hero-full-name-error" : undefined}
                      className={fieldErrors.fullName ? inputErrClass : inputOkClass}
                    />
                    {fieldErrors.fullName ? (
                      <p id="hero-full-name-error" className="mt-1.5 text-sm text-red-600" role="alert">
                        {fieldErrors.fullName}
                      </p>
                    ) : null}
                </div>
                <div className="min-w-0">
                    <label htmlFor="hero-partner-category" className="sr-only">
                      Partner Category
                    </label>
                    <select
                      id="hero-partner-category"
                      name="partnerCategory"
                      required
                      value={partnerCategory}
                      onChange={(e) => {
                        clearFieldError("partnerCategory");
                        setPartnerCategory(e.target.value);
                      }}
                      aria-invalid={!!fieldErrors.partnerCategory}
                      aria-describedby={fieldErrors.partnerCategory ? "hero-partner-category-error" : undefined}
                      className={`${fieldErrors.partnerCategory ? inputErrClass : inputOkClass} ${
                        partnerCategory ? "text-midnight_text" : "text-gray-400"
                      }`}
                    >
                      <option value="" disabled>
                        Partner Category
                      </option>
                      {PARTNER_CATEGORIES.map((option) => (
                        <option key={option} value={option} className="text-midnight_text">
                          {option}
                        </option>
                      ))}
                    </select>
                    {fieldErrors.partnerCategory ? (
                      <p id="hero-partner-category-error" className="mt-1.5 text-sm text-red-600" role="alert">
                        {fieldErrors.partnerCategory}
                      </p>
                    ) : null}
                </div>
                <div className="min-w-0">
                    <label htmlFor="hero-phone" className="sr-only">
                      Phone Number
                    </label>
                    <div
                      className={`flex items-stretch overflow-hidden rounded-xl border-2 bg-white transition-all focus-within:ring-2 ${
                        fieldErrors.phone
                          ? "border-red-500 focus-within:border-red-500 focus-within:ring-red-300/50"
                          : "border-primary/30 focus-within:border-primary focus-within:ring-primary/30"
                      }`}
                    >
                      <div
                        className={`flex items-center gap-1.5 sm:gap-2 pl-3 sm:pl-4 pr-2 sm:pr-3 bg-[#EEF0FF] shrink-0 border-r-2 ${
                          fieldErrors.phone ? "border-red-500" : "border-primary/30"
                        }`}
                      >
                        <IndiaFlag />
                        <span className="text-xs sm:text-sm font-semibold text-primary">+91</span>
                      </div>
                      <input
                        id="hero-phone"
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel"
                        name="phone"
                        placeholder="Phone Number"
                        required
                        value={mobile}
                        onChange={handleMobileChange}
                        aria-invalid={!!fieldErrors.phone}
                        aria-describedby={fieldErrors.phone ? "hero-phone-error" : undefined}
                        className="flex-1 min-w-0 px-3 sm:px-4 py-3 sm:py-3.5 text-sm sm:text-base text-midnight_text placeholder:text-gray-400 focus:outline-none bg-white"
                        maxLength={10}
                      />
                    </div>
                    {fieldErrors.phone ? (
                      <p id="hero-phone-error" className="mt-1.5 text-sm text-red-600" role="alert">
                        {fieldErrors.phone}
                      </p>
                    ) : null}
                </div>
                <div>
                  <label htmlFor="hero-password" className="sr-only">
                    Password
                  </label>
                  <div
                    className={`flex items-stretch overflow-hidden rounded-xl border-2 bg-white transition-all focus-within:ring-2 ${
                      fieldErrors.password
                        ? "border-red-500 focus-within:border-red-500 focus-within:ring-red-300/50"
                        : "border-blue-200 focus-within:border-blue-500 focus-within:ring-blue-300/50"
                    }`}
                  >
                    <input
                      id="hero-password"
                      type={showPassword ? "text" : "password"}
                      name="password"
                      inputMode="numeric"
                      autoComplete="new-password"
                      placeholder="Password (4-digit PIN)"
                      required
                      maxLength={4}
                      value={password}
                      onChange={(e) => {
                        clearFieldError("password");
                        setPassword(e.target.value.replace(/\D/g, "").slice(0, 4));
                      }}
                      aria-invalid={!!fieldErrors.password}
                      aria-describedby={fieldErrors.password ? "hero-password-error" : undefined}
                      className="min-w-0 flex-1 bg-white px-4 py-3 text-sm text-midnight_text placeholder:text-gray-400 focus:outline-none sm:py-3.5 sm:text-base"
                    />
                    <button
                      type="button"
                      className="shrink-0 px-3 text-slate-500 hover:text-primary"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      <EyeIcon open={showPassword} />
                    </button>
                  </div>
                  {fieldErrors.password ? (
                    <p id="hero-password-error" className="mt-1.5 text-sm text-red-600" role="alert">
                      {fieldErrors.password}
                    </p>
                  ) : (
                    <p className="mt-1.5 text-xs text-slate-500">Use this 4-digit PIN to log in to the agent portal.</p>
                  )}
                </div>
                <TermsAgreementCheckbox
                  id="partner-hero-terms"
                  checked={termsAccepted}
                  onChange={setTermsAccepted}
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-shine relative z-0 w-full rounded-xl btn-gradient py-3.5 sm:py-4 text-base sm:text-lg font-bold text-white shadow-lg transition-opacity disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Joining…" : "Join Now"}
                </button>
                <div className="flex items-center justify-center gap-2 pt-1">
                  <span className="text-sm text-slate-600">Already a partner?</span>
                  <Link
                    href="/partner/login"
                    className="inline-flex items-center justify-center rounded-lg border-2 border-primary bg-white px-4 py-2 text-sm font-bold text-primary transition hover:bg-[#EEF0FF]"
                  >
                    Login
                  </Link>
                </div>
                {fieldErrors.submit ? (
                  <p className="text-sm text-red-600 text-center" role="alert">
                    {fieldErrors.submit}
                  </p>
                ) : null}
              </div>
            </form>
          </div>
        </div>
      </section>

      {children}

      <section className="bg-gradient-to-b from-blue-900 via-blue-800 to-blue-900 px-4 py-8 sm:px-6 sm:py-10 md:py-12">
            <h2 className="text-xl xs:text-2xl sm:text-3xl md:text-4xl font-bold text-white text-center mb-3 sm:mb-4">
              Agents Across India Are Earning Daily
            </h2>

            <p className="text-white/90 text-center text-sm sm:text-base md:text-lg max-w-3xl mx-auto mb-4 sm:mb-6 leading-relaxed">
              Multiple agents are working with us every day and earning real money.
            </p>

            <div
              ref={mapWrapRef}
              className="relative mx-auto w-full min-h-[280px] h-[min(68vh,480px)] xs:h-[min(72vh,540px)] sm:h-[min(78vh,620px)] md:h-[min(82vh,700px)] lg:h-[min(85vh,820px)] xl:h-[min(86vh,900px)] overflow-hidden bg-purple-900/20"
            >
              {mapSrc ? (
                // External SVG URLs from env + runtime onError fallback
                // eslint-disable-next-line @next/next/no-img-element -- remote SVG, dynamic src swap
                <img
                  ref={mapImgRef}
                  src={mapSrc}
                  alt="India Map"
                  className="pointer-events-none absolute inset-0 h-full w-full select-none object-contain object-center"
                  style={{
                    filter: "brightness(0.95) contrast(1.2) saturate(1.3) hue-rotate(80deg)",
                    opacity: 0.9,
                  }}
                  onError={(e) => {
                    const el = e.target as HTMLImageElement;
                    if (
                      PUBLIC_INDIA_MAP_FALLBACK_SVG_URL &&
                      el.src !== PUBLIC_INDIA_MAP_FALLBACK_SVG_URL
                    ) {
                      el.src = PUBLIC_INDIA_MAP_FALLBACK_SVG_URL;
                    }
                  }}
                />
              ) : (
                <div className="flex h-full items-center justify-center px-4 text-center text-sm text-white/70">
                  Set NEXT_PUBLIC_INDIA_MAP_SVG_URL (and optional fallback) in .env.local for the map image.
                </div>
              )}

              {mapInset &&
                pins.map((pin) => {
                const left = mapInset.left + (pin.x / 100) * mapInset.w;
                const top = mapInset.top + (pin.y / 100) * mapInset.h;
                const isActive = visiblePins.has(pin.id);
                return (
                <div
                  key={pin.id}
                  className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
                  style={{
                    left: `${left}%`,
                    top: `${top}%`,
                  }}
                >
                  <div className={`pin-container ${isActive ? "pin-visible" : "pin-hidden"}`}>
                    <svg
                      width="24"
                      height="32"
                      viewBox="0 0 24 32"
                      className="pin-icon"
                      aria-hidden
                    >
                      <path
                        d="M12 0C5.373 0 0 5.373 0 12c0 8.5 12 20 12 20s12-11.5 12-20C24 5.373 18.627 0 12 0zm0 17c-2.757 0-5-2.243-5-5s2.243-5 5-5 5 2.243 5 5-2.243 5-5 5z"
                        fill="#ef4444"
                        className="pin-glow"
                      />
                    </svg>
                  </div>

                  <div
                    className={`pin-label absolute bottom-full left-1/2 z-20 mb-1 w-max max-w-none -translate-x-1/2 transition-opacity duration-300 sm:mb-2 ${
                      isActive ? "opacity-100" : "pointer-events-none opacity-0"
                    }`}
                    aria-hidden={!isActive}
                  >
                    <div className="pin-label__box rounded-lg border border-purple-200 bg-white px-2.5 py-1.5 text-center text-[10px] font-semibold text-purple-900 shadow-lg xs:text-xs sm:px-3 sm:py-1.5">
                      <div className="font-bold whitespace-nowrap">{pin.state}</div>
                      <div className="mt-0.5 text-[9px] whitespace-nowrap xs:text-[10px]">{pin.label}</div>
                    </div>
                    <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-white" aria-hidden />
                  </div>
                </div>
                );
              })}
            </div>

            <div className="mt-6 text-center sm:mt-8">
              <p className="theme-gradient-bg inline-block max-w-full rounded-lg border border-purple-600/50 px-3 py-2 text-sm font-bold leading-snug text-white backdrop-blur-sm xs:px-4 xs:py-2.5 xs:text-base sm:px-6 sm:py-3 sm:text-lg md:text-xl lg:text-2xl">
                India&apos;s Trusted Loan & Insurance Partner Platform
              </p>
            </div>
      </section>

      <style jsx global>{`
        .pin-container {
          transition: opacity 0.3s ease, transform 0.3s ease;
        }

        .pin-hidden {
          opacity: 0;
          transform: scale(0.85);
        }

        .pin-visible {
          opacity: 1;
          transform: scale(1);
        }

        .pin-icon {
          filter: drop-shadow(0 0 8px rgba(239, 68, 68, 0.6));
          animation: pinGlow 2s ease-in-out infinite;
        }

        @keyframes pinGlow {
          0%, 100% {
            filter: drop-shadow(0 0 8px rgba(239, 68, 68, 0.6));
          }
          50% {
            filter: drop-shadow(0 0 12px rgba(239, 68, 68, 0.9));
          }
        }

        .pin-label__box {
          overflow-wrap: normal;
          word-break: normal;
          white-space: nowrap;
        }
      `}</style>
    </>
  );
}
