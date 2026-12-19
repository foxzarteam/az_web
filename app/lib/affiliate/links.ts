import { PUBLIC_SITE_URL } from "@/app/config/constants";
import { normalizeAffiliateCode } from "@/app/lib/affiliate/code";

/** Public products that accept partner share `?ref=CODE`. */
export const PUBLIC_APPLY_SLUGS = [
  "personal-loan",
  "home-loan",
  "vehicle-loan",
  "business-loan",
  "balance-transfer-topup",
  "loan-against-car",
  "credit-card",
  "insurance",
] as const;

export type PublicApplySlug = (typeof PUBLIC_APPLY_SLUGS)[number];

const PUBLIC_APPLY_SLUG_SET = new Set<string>(PUBLIC_APPLY_SLUGS);

export function cleanProductSlug(raw: string): string {
  const value = String(raw ?? "").trim();
  const noHash = value.split("#")[0] || "";
  const pathPart = (noHash.split("?")[0] || "").replace(/\/+$/, "");
  const chunk = pathPart.includes("/")
    ? pathPart.split("/").filter(Boolean).pop() || ""
    : pathPart;
  return chunk.trim().toLowerCase().replace(/_/g, "-");
}

export function isPublicApplySlug(slug: string): slug is PublicApplySlug {
  return PUBLIC_APPLY_SLUG_SET.has(cleanProductSlug(slug));
}

export function firstSearchParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return String(value[0] ?? "");
  return String(value ?? "");
}

function pathOnly(pathname: string): string {
  return (pathname.split("?")[0] || "/").replace(/\/+$/, "") || "/";
}

/** Partner hub URL: `/r/CODE`. */
export function partnerCodeFromPath(pathname: string): string {
  const match = pathOnly(pathname).match(/^\/r\/([A-Za-z0-9]{6,12})$/i);
  return match ? (normalizeAffiliateCode(match[1]) ?? "") : "";
}

export function isPartnerLandingPath(pathname: string): boolean {
  return Boolean(partnerCodeFromPath(pathname));
}

function shareSlugFromPath(pathname: string): string {
  const path = pathOnly(pathname);
  if (path.startsWith("/products/")) return path.slice("/products/".length);
  if (path.startsWith("/apply/")) return path.slice("/apply/".length);
  return "";
}

/** Partner share URL: `/products/:slug/?ref=CODE`. Old `/apply/:slug/?ref=` still accepted. */
export function partnerCodeFromShareUrl(
  pathname: string,
  ref: string | null | undefined,
): string {
  const slug = shareSlugFromPath(pathname);
  if (!isPublicApplySlug(slug)) return "";
  return normalizeAffiliateCode(ref ?? "") ?? "";
}

/** @deprecated Use partnerCodeFromShareUrl. */
export const partnerCodeFromApplyUrl = partnerCodeFromShareUrl;

/**
 * Partner code from the current browser URL only.
 * `/r/CODE` or `/products/:slug/?ref=CODE`. Other pages return "".
 */
export function readAffiliateCode(): string {
  if (typeof window === "undefined") return "";
  const path = window.location.pathname || "";
  const fromPath = partnerCodeFromPath(path);
  if (fromPath) return fromPath;
  try {
    const ref = new URLSearchParams(window.location.search).get("ref");
    return partnerCodeFromShareUrl(path, ref);
  } catch {
    return "";
  }
}

function siteOrigin(): string {
  return PUBLIC_SITE_URL.replace(/\/+$/, "") || "http://localhost:3000";
}

export function affiliateShareUrl(code: string): string {
  const c = normalizeAffiliateCode(code);
  if (!c) return "";
  return `${siteOrigin()}/r/${encodeURIComponent(c)}/`;
}

export function publicProductSharePath(productSlug: string, referralCode?: string): string {
  const slug = cleanProductSlug(productSlug);
  if (!slug) return "/products/";
  const code = normalizeAffiliateCode(referralCode ?? "") ?? "";
  if (code) return `/products/${encodeURIComponent(slug)}/?ref=${encodeURIComponent(code)}`;
  return `/products/${encodeURIComponent(slug)}/`;
}

/** Partner/admin share → product page with referral (`/products/:slug/?ref=`). */
export function affiliateProductShareUrl(code: string, productSlug: string): string {
  const c = normalizeAffiliateCode(code);
  const slug = cleanProductSlug(productSlug);
  if (!c || !isPublicApplySlug(slug)) return "";
  return `${siteOrigin()}${publicProductSharePath(slug, c)}`;
}

/**
 * Hub "Apply Now" href.
 * With a partner code → `/products/:slug/?ref=`.
 * Without a code → `/products/:slug/`.
 */
export function publicProductApplyHref(productHref: string, referralCode?: string): string {
  return publicProductSharePath(productHref, referralCode);
}

/** Full navigation — partner `/r/CODE` keeps `?ref=`; `/products` stays on product URLs. */
export function goToPublicProductApply(productHref: string): void {
  if (typeof window === "undefined") return;
  if (isPartnerLandingPath(window.location.pathname || "")) {
    window.location.assign(publicProductApplyHref(productHref, readAffiliateCode()));
    return;
  }
  const slug = cleanProductSlug(productHref);
  window.location.assign(slug ? `/products/${encodeURIComponent(slug)}/` : "/products/");
}

export function affiliateQrSrc(shareUrl: string, size = 180): string {
  if (!shareUrl) return "";
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&margin=8&data=${encodeURIComponent(shareUrl)}`;
}
