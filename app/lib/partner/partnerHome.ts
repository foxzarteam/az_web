import "server-only";
import { redirect } from "next/navigation";
import { adminInternalHeadersFromSession } from "@/app/lib/admin/adminInternalKey";
import { clearAdminSessionCookie } from "@/app/lib/admin/session";
import { nestApiBase } from "@/app/lib/server/nestBase";
import { normalizePartnerKycStatus, partnerPathForKyc, type PartnerKycStatus } from "./kyc";

type KycLookup = PartnerKycStatus | "signed_out" | null;

async function lookupPartnerKycStatus(): Promise<KycLookup> {
  const headers = await adminInternalHeadersFromSession();
  const base = nestApiBase();
  if (!headers || !base) return null;
  try {
    const res = await fetch(`${base}/api/users/agent/kyc-status`, {
      headers,
      cache: "no-store",
    });
    if (res.status === 401 || res.status === 403 || res.status === 404) return "signed_out";
    const data = (await res.json().catch(() => ({}))) as {
      data?: { kyc_status?: string };
    };
    if (!res.ok) return null;
    return normalizePartnerKycStatus(data.data?.kyc_status);
  } catch {
    return null;
  }
}

async function bounceDeletedPartner(): Promise<never> {
  await clearAdminSessionCookie();
  redirect("/partner/login");
}

/** Live KYC. Deleted/inactive partners are signed out. `null` = status API unreachable. */
export async function fetchPartnerKycStatus(): Promise<PartnerKycStatus | null> {
  const status = await lookupPartnerKycStatus();
  if (status === "signed_out") return bounceDeletedPartner();
  return status;
}

export async function partnerHomePath(): Promise<string> {
  return partnerPathForKyc(await fetchPartnerKycStatus()) ?? "/partner/dashboard";
}
