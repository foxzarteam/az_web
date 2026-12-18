"use client";

import { useState } from "react";
import { affiliateProductShareUrl } from "@/app/lib/affiliate/refCookie";

type Props = {
  code: string;
  productSlug: string;
  productTitle: string;
  className?: string;
};

export default function ProductShareButton({
  code,
  productSlug,
  productTitle,
  className = "",
}: Props) {
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const shareUrl = affiliateProductShareUrl(code, productSlug);

  async function share() {
    if (!shareUrl || busy) return;
    setBusy(true);
    const text = `Hi! Apply for ${productTitle} with Apni Zaroorat 👇\n${shareUrl}`;
    try {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        try {
          await navigator.share({
            title: `${productTitle} | Apni Zaroorat`,
            text,
            url: shareUrl,
          });
          return;
        } catch (err) {
          if (err instanceof DOMException && err.name === "AbortError") return;
        }
      }
      try {
        await navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
      } catch {
        const wa = `https://wa.me/?text=${encodeURIComponent(text)}`;
        window.open(wa, "_blank", "noopener,noreferrer");
      }
    } finally {
      setBusy(false);
    }
  }

  if (!shareUrl) return null;

  return (
    <button
      type="button"
      onClick={() => void share()}
      disabled={busy}
      className={
        className ||
        "mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-[#4236FB]/40 hover:bg-slate-50 disabled:opacity-60"
      }
    >
      <svg
        viewBox="0 0 24 24"
        width="16"
        height="16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <circle cx="18" cy="5" r="3" />
        <circle cx="6" cy="12" r="3" />
        <circle cx="18" cy="19" r="3" />
        <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
      </svg>
      {copied ? "Link copied" : busy ? "Opening…" : "Share Now"}
    </button>
  );
}
