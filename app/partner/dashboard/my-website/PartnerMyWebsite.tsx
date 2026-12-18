"use client";

import { useMemo, useState } from "react";
import { ADMIN_BTN_PRIMARY, ADMIN_BTN_SECONDARY, ADMIN_CARD } from "@/app/components/shared/crm/ui";
import { affiliateShareUrl } from "@/app/lib/affiliate/refCookie";

const SHARE_TEXT = `Hi! 👋
Do you need a Loan or Insurance?
Easily apply with Apni Zaroorat using this link 👇`;

export default function PartnerMyWebsite({ code }: { code: string }) {
  const siteUrl = useMemo(() => affiliateShareUrl(code), [code]);
  /** Same-origin path so the panel iframe is never blocked by host mismatch. */
  const iframeSrc = useMemo(() => {
    const c = String(code ?? "").trim().toUpperCase();
    return c ? `/r/${encodeURIComponent(c)}/` : "";
  }, [code]);
  const [sharing, setSharing] = useState(false);
  const [copied, setCopied] = useState(false);

  async function shareSite() {
    if (!siteUrl || sharing) return;
    setSharing(true);
    const text = `${SHARE_TEXT}\n${siteUrl}`;
    try {
      if (typeof navigator.share === "function") {
        try {
          await navigator.share({
            title: "Apni Zaroorat",
            text,
            url: siteUrl,
          });
          return;
        } catch (err) {
          if (err instanceof DOMException && err.name === "AbortError") return;
        }
      }
      try {
        await navigator.clipboard.writeText(siteUrl);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1600);
      } catch {
        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
      }
    } finally {
      setSharing(false);
    }
  }

  if (!siteUrl || !iframeSrc) {
    return (
      <div className={`${ADMIN_CARD} p-6`}>
        <p className="text-sm text-slate-600">Your share link is not ready yet. Open Dashboard once your code is generated.</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-[70vh] flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm text-slate-500">{siteUrl}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={siteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`${ADMIN_BTN_SECONDARY} inline-flex items-center gap-2`}
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
            View
          </a>
          <button
            type="button"
            onClick={() => void shareSite()}
            disabled={sharing}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-semibold text-amber-950 shadow-sm transition hover:bg-amber-300 disabled:opacity-60"
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
            </svg>
            {copied ? "Link copied" : sharing ? "Sharing…" : "Share"}
          </button>
        </div>
      </div>

      <div className={`${ADMIN_CARD} overflow-hidden p-0`}>
        <iframe
          title="My website preview"
          src={iframeSrc}
          className="block h-[min(78vh,860px)] w-full border-0 bg-white"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
    </div>
  );
}
