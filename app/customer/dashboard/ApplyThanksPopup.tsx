"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useBodyScrollLock } from "@/app/lib/useBodyScrollLock";
import {
  applyThanksCopy,
  IDFC_FD_APPLY_URL,
  openIdfcApply,
  takeApplyThanks,
  type ApplyThanksPayload,
} from "@/app/lib/customer/applyThanks";

function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || "Ji";
}

const IDFC_REDIRECT_MS = 10_000;

export default function ApplyThanksPopup() {
  const [payload, setPayload] = useState<ApplyThanksPayload | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(10);
  const opened = useRef(false);
  const idfcLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setPayload(takeApplyThanks()), 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!payload) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPayload(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [payload]);

  useEffect(() => {
    if (payload?.variant !== "idfc_fd") return;
    const started = Date.now();
    setSecondsLeft(10);
    const tick = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((IDFC_REDIRECT_MS - (Date.now() - started)) / 1000));
      setSecondsLeft(left);
      if (left > 0) return;
      window.clearInterval(tick);
      if (opened.current) return;
      opened.current = true;
      if (!openIdfcApply()) idfcLinkRef.current?.click();
    }, 250);
    return () => window.clearInterval(tick);
  }, [payload]);

  useBodyScrollLock(Boolean(payload));

  if (!payload || typeof document === "undefined") return null;

  const idfc = payload.variant === "idfc_fd";
  const who = firstName(payload.name);
  const copy = applyThanksCopy(payload);

  const goBank = () => {
    opened.current = true;
    openIdfcApply();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="apply-thanks-title"
    >
      <div
        className={`relative w-full overflow-hidden rounded-3xl bg-white shadow-xl ${idfc ? "max-w-2xl" : "max-w-md"}`}
      >
        <div className="h-1.5 w-full bg-gradient-to-r from-primary to-accent" />
        <button
          type="button"
          onClick={() => setPayload(null)}
          className="absolute right-3 top-4 flex h-9 w-9 items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-100 hover:text-midnight_text"
          aria-label="Close"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
        <div className="px-6 pb-7 pt-8 text-center sm:px-8">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-primary/15 to-accent/15">
            <svg className="h-8 w-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M22 4 12 14.01l-3-3" />
            </svg>
          </div>
          {idfc ? (
            <div className="mt-5 text-left text-sm leading-relaxed text-midnight_text sm:text-base">
              <h2 id="apply-thanks-title" className="text-center text-xl font-bold sm:text-2xl">
                Hello{" "}
                <button type="button" onClick={goBank} className="text-primary underline decoration-primary/40 underline-offset-2">
                  {who}
                </button>{" "}
                Ji 👋
              </h2>
              <p className="mt-3 text-center font-semibold">
                Congratulation Aap IDFC FD Credit Card ke liye eligible ho. ✅
              </p>
              <p className="mt-3 text-center">Apply karne ke liye link par click karein 👇</p>
              <p className="mt-2 break-all text-center">
                <button type="button" onClick={goBank} className="font-medium text-primary underline underline-offset-2">
                  {IDFC_FD_APPLY_URL}
                </button>
              </p>
              <p className="mt-4 text-gray">
                Basic details fill karke FD amount select karein. FD create hone ke baad Credit Card issue ho
                jayega. 💳
              </p>
              <p className="mt-3 text-gray">
                Kisi step par dikkat ho to Whatsapp No :{" "}
                <a href="https://wa.me/919351175469" className="font-semibold text-primary underline underline-offset-2">
                  9351175469
                </a>{" "}
                pe screenshot bhej dena. 👍
              </p>
            </div>
          ) : (
            <>
              <h2 id="apply-thanks-title" className="mt-5 text-2xl font-bold text-midnight_text">
                {copy.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-gray sm:text-base">{copy.body}</p>
            </>
          )}
          <button
            type="button"
            onClick={() => {
              if (idfc) goBank();
              setPayload(null);
            }}
            className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-gradient-to-r from-primary to-accent px-5 text-sm font-semibold text-white transition hover:opacity-95"
          >
            {idfc ? "Apply now" : "Got it"}
          </button>
          {idfc ? (
            <>
              <a
                ref={idfcLinkRef}
                href={IDFC_FD_APPLY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="sr-only"
                tabIndex={-1}
                aria-hidden
              >
                IDFC apply
              </a>
              <p className="mt-3 text-center text-[11px] leading-snug text-gray-400">
                {secondsLeft > 0
                  ? `Opening IDFC in a new tab in ${secondsLeft} sec`
                  : "IDFC page has opened in a new tab"}
              </p>
            </>
          ) : null}
        </div>
      </div>
    </div>,
    document.body,
  );
}
