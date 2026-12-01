import {
  PUBLIC_ADS_CONVERSION_LABEL,
  PUBLIC_GOOGLE_ADS_ID,
  PUBLIC_GTM_ID,
  PUBLIC_META_PIXEL_ID,
} from "@/app/config/publicEnv";
import {
  claimApplyConversion,
  shouldFireAdsGtag,
  shouldFireMetaLead,
} from "@/app/lib/campaignTracking";

const KEY = "az_apply_thanks";

export const IDFC_FD_APPLY_URL =
  "https://my.idfcfirst.bank.in/apply/cc?utm_source=partner&utm_medium=Squarefin&utm_campaign=Squarefin_AZI";

/** Named tab opened during the apply click so the 10s redirect is not treated as a popup. */
const IDFC_FD_TAB = "az_idfc_fd_apply";

export function primeIdfcApplyTab(): Window | null {
  if (typeof window === "undefined") return null;
  try {
    return window.open("about:blank", IDFC_FD_TAB);
  } catch {
    return null;
  }
}

export function openIdfcApply(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const tab = window.open(IDFC_FD_APPLY_URL, IDFC_FD_TAB);
    tab?.focus();
    return Boolean(tab);
  } catch {
    return false;
  }
}

export type ApplyThanksPayload = {
  name: string;
  product: string;
  variant?: "idfc_fd";
};

function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || "ji";
}

export function stashApplyThanks(payload: ApplyThanksPayload & { leadId: string }): void {
  if (typeof sessionStorage === "undefined") return;
  const name = payload.name.trim();
  const product = payload.product.trim();
  const leadId = payload.leadId.trim();
  if (!product || !leadId) return;
  sessionStorage.setItem(
    KEY,
    JSON.stringify({
      name,
      product,
      ...(payload.variant ? { variant: payload.variant } : {}),
    }),
  );
  trackApplyConversion(product);
}

function trackApplyConversion(product: string): void {
  if (typeof window === "undefined") return;
  if (!claimApplyConversion(product, window.sessionStorage)) return;
  const w = window as Window & {
    dataLayer?: Record<string, unknown>[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  };
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push({ event: "apply_success", product });
  if (
    shouldFireAdsGtag({
      gtmId: PUBLIC_GTM_ID,
      adsId: PUBLIC_GOOGLE_ADS_ID,
      label: PUBLIC_ADS_CONVERSION_LABEL,
      gtagReady: typeof w.gtag === "function",
    })
  ) {
    w.gtag?.("event", "conversion", { send_to: `${PUBLIC_GOOGLE_ADS_ID}/${PUBLIC_ADS_CONVERSION_LABEL}` });
  }
  if (
    shouldFireMetaLead({
      gtmId: PUBLIC_GTM_ID,
      pixelId: PUBLIC_META_PIXEL_ID,
      fbqReady: typeof w.fbq === "function",
    })
  ) {
    w.fbq?.("track", "Lead");
  }
}

export function takeApplyThanks(): ApplyThanksPayload | null {
  if (typeof sessionStorage === "undefined") return null;
  const raw = sessionStorage.getItem(KEY);
  sessionStorage.removeItem(KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<ApplyThanksPayload>;
    const name = String(parsed.name ?? "").trim();
    const product = String(parsed.product ?? "").trim();
    if (!product) return null;
    const variant = parsed.variant === "idfc_fd" ? "idfc_fd" : undefined;
    return { name, product, ...(variant ? { variant } : {}) };
  } catch {
    return null;
  }
}

export function applyThanksCopy(payload: ApplyThanksPayload): { title: string; body: string } {
  const who = firstName(payload.name);
  return {
    title: `Thank you, ${who}!`,
    body: `Your ${payload.product} application has been submitted successfully. You can check your application status on your dashboard.`,
  };
}
