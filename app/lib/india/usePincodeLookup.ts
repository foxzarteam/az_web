"use client";

import { useEffect, useState } from "react";

export type PincodeLookup = {
  city: string;
  state: string;
  area: string;
};

export function usePincodeLookup(pincode: string): {
  looking: boolean;
  hint: string;
  fill: PincodeLookup | null;
} {
  const [looking, setLooking] = useState(false);
  const [hint, setHint] = useState("");
  const [fill, setFill] = useState<PincodeLookup | null>(null);

  useEffect(() => {
    if (!/^[1-9]\d{5}$/.test(pincode)) {
      setHint("");
      setLooking(false);
      setFill(null);
      return;
    }
    const ac = new AbortController();
    const timer = window.setTimeout(() => {
      setLooking(true);
      void (async () => {
        try {
          const res = await fetch(`/api/pincode/${pincode}`, { signal: ac.signal });
          const data = (await res.json()) as {
            ok?: boolean;
            city?: string;
            state?: string;
            area?: string;
            error?: string;
          };
          if (ac.signal.aborted) return;
          if (!data.ok) {
            setFill(null);
            setHint(data.error === "Pincode not found" ? "Pincode not found" : "Could not look up pincode");
            return;
          }
          const next = {
            city: String(data.city ?? "").trim(),
            state: String(data.state ?? "").trim(),
            area: String(data.area || data.city || "").trim(),
          };
          setFill(next);
          setHint(next.area);
        } catch (err) {
          if (err instanceof DOMException && err.name === "AbortError") return;
          setFill(null);
          setHint("Could not look up pincode");
        } finally {
          if (!ac.signal.aborted) setLooking(false);
        }
      })();
    }, 280);
    return () => {
      window.clearTimeout(timer);
      ac.abort();
    };
  }, [pincode]);

  return { looking, hint, fill };
}
