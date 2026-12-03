"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CheckKycStatusButton() {
  const router = useRouter();
  const [checking, setChecking] = useState(false);

  return (
    <button
      type="button"
      disabled={checking}
      onClick={() => {
        setChecking(true);
        router.refresh();
        setTimeout(() => setChecking(false), 800);
      }}
      className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-500/30 transition hover:from-emerald-600 hover:to-green-700 hover:shadow-emerald-600/40 disabled:cursor-wait disabled:opacity-70"
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden>
        <path d="M20 6 9 17l-5-5" />
      </svg>
      {checking ? "Checking…" : "Check status"}
    </button>
  );
}
