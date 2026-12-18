"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { Fraunces, Source_Sans_3 } from "next/font/google";
import { normalizeAffiliateCode } from "@/app/lib/affiliate/code";
import { readAffiliateCode } from "@/app/lib/affiliate/refCookie";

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

function codeFromPath(pathname: string): string {
  const match = pathname.match(/^\/r\/([A-Za-z0-9]{6,12})\/?$/i);
  if (!match) return "";
  return normalizeAffiliateCode(match[1]) ?? "";
}

/** Partner share hub + product/public apply pages (not the plain /products/ hub). */
function resolvePartnerHeroCode(pathname: string): string {
  const fromPath = codeFromPath(pathname);
  if (fromPath) return fromPath;

  const path = (pathname.split("?")[0] || "/").replace(/\/+$/, "") || "/";
  if (path === "/products") return "";
  if (path.startsWith("/apply/")) return readAffiliateCode();
  if (!path.startsWith("/products/")) return "";

  return readAffiliateCode();
}

export default function PartnerLandingHero() {
  const pathname = usePathname();
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const next = resolvePartnerHeroCode(pathname);
    setCode(next);
    if (!next) {
      setName("");
      setLoading(false);
    }
  }, [pathname]);

  useEffect(() => {
    if (!code) return;
    let cancelled = false;
    setLoading(true);
    void (async () => {
      try {
        const res = await fetch(`/api/affiliate/${encodeURIComponent(code)}`, {
          headers: { Accept: "application/json" },
          cache: "no-store",
        });
        const body = (await res.json().catch(() => ({}))) as {
          success?: boolean;
          data?: { name?: string };
        };
        if (cancelled) return;
        const next = String(body.data?.name ?? "").trim();
        setName(res.ok && body.success !== false && next ? next : "");
      } catch {
        if (!cancelled) setName("");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [code]);

  const visible = useMemo(() => Boolean(code) && (loading || Boolean(name)), [code, loading, name]);
  if (!visible) return null;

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
          <div className="h-9 w-44 animate-pulse rounded-lg bg-white/25 sm:h-11 sm:w-56" aria-hidden />
        ) : (
          <>
            <p
              className={`${bodyFont.className} partner-hero-eyebrow mb-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-white/80 sm:mb-2 sm:text-xs`}
            >
              Your advisor
            </p>
            <h1
              className={`${displayFont.className} partner-hero-name max-w-4xl text-balance text-3xl font-semibold leading-tight text-white sm:text-4xl md:text-5xl`}
            >
              <span className="partner-hero-name-shine partner-hero-heartbeat">{name}</span>
            </h1>
            <p
              className={`${bodyFont.className} partner-hero-role mt-1.5 max-w-xl text-sm font-semibold tracking-wide text-white/90 sm:mt-2 sm:text-base`}
            >
              Loan &amp; insurance Expert advisor
            </p>
          </>
        )}
      </div>
    </section>
  );
}
