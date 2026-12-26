import "server-only";
import { PUBLIC_API_BASE_URL } from "@/app/config/publicEnv";
import { adminInternalHeadersFromSession } from "@/app/lib/admin/adminInternalKey";
import { fetchAdminServices } from "@/app/lib/admin/fetchServices";
import { serviceRowsToActiveOptions, type PartnerServiceOption } from "@/app/lib/admin/partnerServiceOptions";

export type AdminPartnerRow = Record<string, unknown>;
export type { PartnerServiceOption };

/** All active products from DB (admin products table), not the public-site slug list. */
export async function fetchActiveServiceOptions(): Promise<PartnerServiceOption[]> {
  const rows = await fetchAdminServices();
  return serviceRowsToActiveOptions(rows);
}

export type FetchAdminPartnersResult = {
  partners: AdminPartnerRow[];
  error: string | null;
};

export async function fetchAdminPartners(): Promise<FetchAdminPartnersResult> {
  const base = PUBLIC_API_BASE_URL.trim().replace(/\/+$/, "");
  if (!base) {
    return {
      partners: [],
      error: "NEXT_PUBLIC_API_URL is missing on the host. Set it to your Nest API URL (not localhost).",
    };
  }

  const url = `${base}/api/partners/admin/all`;
  const headers = await adminInternalHeadersFromSession();
  if (!headers) {
    return { partners: [], error: "Unauthorized" };
  }

  try {
    const res = await fetch(url, {
      headers,
      cache: "no-store",
    });

    const body = (await res.json().catch(() => ({}))) as {
      success?: boolean;
      data?: AdminPartnerRow[];
      message?: string;
      error?: string;
    };

    if (!res.ok) {
      if (res.status === 401) {
        return { partners: [], error: "Could not load products. Please sign in again." };
      }
      return { partners: [], error: "Could not load products. Please try again." };
    }

    if (!body.success || !Array.isArray(body.data)) {
      return { partners: [], error: "Could not load products. Please try again." };
    }

    return { partners: body.data, error: null };
  } catch {
    return {
      partners: [],
      error: "Could not load products. Please try again.",
    };
  }
}
