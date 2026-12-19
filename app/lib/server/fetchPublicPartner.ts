import "server-only";

import { CANONICAL_SITE_ORIGIN } from "@/app/config/publicEnv";
import { normalizeAffiliateCode } from "@/app/lib/affiliate/code";
import { nestApiBase } from "@/app/lib/server/nestBase";

export type PublicPartner = {
  code: string;
  name: string;
};

type PartnerLookup = PublicPartner | null | "unavailable";

function parsePartner(code: string, body: unknown): PublicPartner | null {
  const data = body && typeof body === "object" ? (body as { success?: boolean; data?: { name?: string } }) : {};
  const name = String(data.data?.name ?? "").trim();
  if (data.success === false || name.length < 2) return null;
  return { code, name };
}

async function lookupNest(base: string, code: string): Promise<PartnerLookup> {
  try {
    const res = await fetch(`${base}/api/users/public/partner/${encodeURIComponent(code)}`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (res.status === 404) return null;
    if (!res.ok) return "unavailable";
    return parsePartner(code, await res.json().catch(() => ({})));
  } catch {
    return "unavailable";
  }
}

/** Local Nest down: reuse the live public BFF. Production already is that origin. */
async function lookupLiveSite(code: string): Promise<PartnerLookup> {
  if (process.env.NODE_ENV === "production") return "unavailable";
  try {
    const res = await fetch(`${CANONICAL_SITE_ORIGIN}/api/affiliate/${encodeURIComponent(code)}`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (res.status === 404) return null;
    if (!res.ok) return "unavailable";
    return parsePartner(code, await res.json().catch(() => ({})));
  } catch {
    return "unavailable";
  }
}

/**
 * Public partner name for share links.
 * `null` = unknown/inactive code. `"unavailable"` = API unreachable.
 */
export async function fetchPublicPartner(raw: string): Promise<PartnerLookup> {
  const code = normalizeAffiliateCode(raw);
  if (!code) return null;

  const primary = nestApiBase();
  const first = primary ? await lookupNest(primary, code) : "unavailable";
  if (first !== "unavailable") return first;

  return lookupLiveSite(code);
}
