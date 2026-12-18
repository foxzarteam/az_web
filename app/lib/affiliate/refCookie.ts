import { PUBLIC_SITE_URL } from "@/app/config/constants";
import { ADMIN_SHARE_CODE, normalizeAffiliateCode } from "@/app/lib/affiliate/code";

export { ADMIN_SHARE_CODE } from "@/app/lib/affiliate/code";

/** Tab session only. Closing the tab clears it. Not a cookie. */
const PARTNER_SESSION_KEY = "az_partner_ref";

function codeFromLocation(): string {
  if (typeof window === "undefined") return "";
  const path = window.location.pathname || "";
  const pathMatch = path.match(/^\/r\/([A-Za-z0-9]{6,12})\/?$/i);
  if (pathMatch) {
    return normalizeAffiliateCode(pathMatch[1]) ?? "";
  }
  try {
    const ref = new URLSearchParams(window.location.search).get("ref");
    return normalizeAffiliateCode(ref ?? "") ?? "";
  } catch {
    return "";
  }
}

function readPartnerSession(): string {
  if (typeof window === "undefined") return "";
  try {
    return normalizeAffiliateCode(sessionStorage.getItem(PARTNER_SESSION_KEY) ?? "") ?? "";
  } catch {
    return "";
  }
}

/**
 * If this tab was opened from a partner link (`/r/CODE` or `?ref=`), remember that code
 * for the rest of the tab. A new partner link in the same tab replaces the previous one.
 */
export function captureAffiliateCodeFromLocation(): string {
  const fromUrl = codeFromLocation();
  if (!fromUrl || typeof window === "undefined") return readPartnerSession();
  try {
    sessionStorage.setItem(PARTNER_SESSION_KEY, fromUrl);
  } catch {
    return fromUrl;
  }
  return fromUrl;
}

/** Partner code for this browser tab. URL updates the session; otherwise the stored tab code. */
export function readAffiliateCode(): string {
  const fromUrl = codeFromLocation();
  if (fromUrl) return captureAffiliateCodeFromLocation();
  return readPartnerSession();
}

export function affiliateShareUrl(code: string): string {
  const c = normalizeAffiliateCode(code);
  if (!c) return "";
  const origin = PUBLIC_SITE_URL.replace(/\/+$/, "") || "http://localhost:3000";
  return `${origin}/r/${encodeURIComponent(c)}/`;
}

function productSlugFromHref(productHrefOrSlug: string): string {
  const raw = String(productHrefOrSlug ?? "").trim();
  const noHash = raw.split("#")[0] || "";
  const pathPart = (noHash.split("?")[0] || "").replace(/\/+$/, "");
  const chunk = pathPart.includes("/") ? pathPart.split("/").filter(Boolean).pop() || "" : pathPart;
  return chunk.trim().toLowerCase().replace(/_/g, "-");
}

/** Partner/admin share → public multistep apply (`/apply/:slug`) with referral. */
export function affiliateProductShareUrl(code: string, productSlug: string): string {
  const c = normalizeAffiliateCode(code);
  const slug = productSlugFromHref(productSlug);
  if (!c || !slug) return "";
  const origin = PUBLIC_SITE_URL.replace(/\/+$/, "") || "http://localhost:3000";
  return `${origin}/apply/${encodeURIComponent(slug)}/?ref=${encodeURIComponent(c)}`;
}

/**
 * Hub "Apply Now" href.
 * Only `/r/CODE` → portal multistep `/apply/:slug`.
 * Plain `/products` → old product page URLs (e.g. `/products/personal-loan/#apply`).
 */
export function publicProductApplyHref(productHref: string, referralCode?: string): string {
  const slug = productSlugFromHref(productHref);
  if (!slug) return "/products/";
  const code = normalizeAffiliateCode(referralCode ?? "") ?? "";
  if (code) return `/apply/${encodeURIComponent(slug)}/?ref=${encodeURIComponent(code)}`;
  return `/products/${encodeURIComponent(slug)}/#apply`;
}

/** Full navigation — multistep only from partner `/r/CODE`; `/products` stays on old URLs. */
export function goToPublicProductApply(productHref: string): void {
  if (typeof window === "undefined") return;
  const onPartnerLanding = /^\/r\/[A-Za-z0-9]{6,12}\/?$/i.test(window.location.pathname || "");
  if (onPartnerLanding) {
    const code = captureAffiliateCodeFromLocation();
    window.location.assign(publicProductApplyHref(productHref, code));
    return;
  }
  // Plain products hub — same destination as before (product page + #apply).
  const slug = productSlugFromHref(productHref);
  window.location.assign(slug ? `/products/${encodeURIComponent(slug)}/#apply` : "/products/");
}

export function affiliateQrSrc(shareUrl: string, size = 180): string {
  if (!shareUrl) return "";
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&margin=8&data=${encodeURIComponent(shareUrl)}`;
}
