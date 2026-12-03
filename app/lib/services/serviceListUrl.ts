import { PUBLIC_API_BASE_URL } from "@/app/config/publicEnv";

/** GET list for `public.category` (active rows) — same path server + browser. */
export function getPublicServicesListUrl(): string {
  return `${PUBLIC_API_BASE_URL.replace(/\/+$/, "")}/api/services`;
}
