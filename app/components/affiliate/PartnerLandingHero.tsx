"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import PartnerAdvisorHero from "@/app/components/affiliate/PartnerAdvisorHero";
import {
  partnerCodeFromPath,
  partnerCodeFromShareUrl,
} from "@/app/lib/affiliate/links";

/** Hero on partner URLs: agent page `/r/CODE` and `/products/:slug/?ref=CODE`. */
export default function PartnerLandingHero() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const code =
    partnerCodeFromPath(pathname) ||
    partnerCodeFromShareUrl(pathname, searchParams.get("ref"));
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(Boolean(code));

  useEffect(() => {
    if (!code) {
      setName("");
      setLoading(false);
      return;
    }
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

  return <PartnerAdvisorHero name={name} loading={loading} />;
}
