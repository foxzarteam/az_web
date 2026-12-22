/**
 * Client-safe public site config. Env vars (NEXT_PUBLIC_*) override these defaults.
 * Re-exported from @/app/config/constants. See env.local.example for keys.
 */

function trimTrailingSlashes(s: string): string {
  return s.replace(/\/+$/, "");
}

/** Strips accidental wrapping quotes from .env values */
function normalizeEnvValue(s: string): string {
  let v = s.trim();
  if (
    (v.startsWith('"') && v.endsWith('"')) ||
    (v.startsWith("'") && v.endsWith("'"))
  ) {
    v = v.slice(1, -1).trim();
  }
  return v;
}

/**
 * Canonical production origin (apex, https, no www, no trailing slash).
 * Must match GSC property + sitemap host.
 */
export const CANONICAL_SITE_ORIGIN = "https://apnizaroorat.com";

/**
 * Lead/API origin (no trailing slash).
 * Local `next dev` → Nest in `server/` on port 3001.
 * Production fallback if NEXT_PUBLIC_API_URL is unset at build time.
 */
const DEFAULT_PUBLIC_API_BASE = "https://server-nu-bay-20.vercel.app";
/** Catalog only, when the local API is not running. */
export const PUBLIC_API_FALLBACK_ORIGIN = DEFAULT_PUBLIC_API_BASE;
const LOCAL_NEST_API_BASE = "http://localhost:3001";
const LOCAL_NEXT_SITE_ORIGIN = "http://localhost:3000";

const DEFAULT_CONTACT_EMAIL = "info@apnizaroorat.com";

/** Office address shown on the contact page and linked from the map. */
export const DEFAULT_CONTACT_ADDRESS = "Hawa Mahal Rd, Pink City, Jaipur Rajasthan";

const DEFAULT_GOOGLE_MAPS_EMBED_URL =
  "https://www.google.com/maps?q=Hawa+Mahal+Rd,+Pink+City,+Jaipur+Rajasthan&hl=en&z=16&output=embed";

const DEFAULT_INDIA_MAP_SVG_URL = "https://simplemaps.com/static/svg/country/in/admin1/in.svg";

const DEFAULT_INDIA_MAP_FALLBACK_SVG_URL =
  "https://upload.wikimedia.org/wikipedia/commons/4/41/India_states_and_union_territories_map.svg";

function resolvePublicApiBaseUrl(): string {
  let raw = normalizeEnvValue(process.env.NEXT_PUBLIC_API_URL ?? "");
  if (!raw) {
    if (process.env.NODE_ENV !== "production") return LOCAL_NEST_API_BASE;
    return trimTrailingSlashes(DEFAULT_PUBLIC_API_BASE);
  }
  if (!/^https?:\/\//i.test(raw)) raw = `https://${raw}`;
  return trimTrailingSlashes(raw);
}

export const PUBLIC_API_BASE_URL = resolvePublicApiBaseUrl();

/**
 * Collapse to canonical public origin for SEO.
 * - Force https for production domains
 * - Strip www. so sitemap / OG / GSC stay one host
 * - Leave localhost / Vercel preview hosts alone
 */
export function normalizePublicSiteUrl(raw: string): string {
  const cleaned = trimTrailingSlashes(normalizeEnvValue(raw));
  if (!cleaned) return cleaned;

  try {
    const withProto = /^https?:\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`;
    const u = new URL(withProto);
    const host = u.hostname.toLowerCase();

    if (host === "localhost" || host === "127.0.0.1" || host.endsWith(".vercel.app")) {
      return trimTrailingSlashes(`${u.protocol}//${u.host}`);
    }

    if (host === "www.apnizaroorat.com" || host === "apnizaroorat.com") {
      return CANONICAL_SITE_ORIGIN;
    }

    const apex = host.startsWith("www.") ? host.slice(4) : host;
    return `https://${apex}`;
  } catch {
    return cleaned;
  }
}

/**
 * Canonical front-end site origin (no trailing slash).
 * Resolution order:
 * 1. NEXT_PUBLIC_SITE_URL (normalized)
 * 2. Production (VERCEL_ENV=production) → fixed brand apex
 * 3. VERCEL_URL (preview)
 * 4. localhost
 */
function resolvePublicSiteUrl(): string {
  const explicit = normalizePublicSiteUrl(process.env.NEXT_PUBLIC_SITE_URL ?? "");
  if (explicit) return explicit;

  if (process.env.VERCEL_ENV === "production") {
    return CANONICAL_SITE_ORIGIN;
  }

  const vercel = (process.env.VERCEL_URL ?? "").trim();
  if (vercel) {
    const origin = vercel.startsWith("http://") || vercel.startsWith("https://")
      ? vercel
      : `https://${vercel}`;
    return normalizePublicSiteUrl(origin);
  }

  return LOCAL_NEXT_SITE_ORIGIN;
}

export const PUBLIC_SITE_URL = resolvePublicSiteUrl();

export const PUBLIC_CONTACT_EMAIL =
  normalizeEnvValue(process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "").trim() || DEFAULT_CONTACT_EMAIL;

export const PUBLIC_CONTACT_ADDRESS =
  normalizeEnvValue(process.env.NEXT_PUBLIC_CONTACT_ADDRESS ?? "").trim() || DEFAULT_CONTACT_ADDRESS;

/** Opens Google Maps for directions to the office address. */
export const PUBLIC_GOOGLE_MAPS_DIRECTIONS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(PUBLIC_CONTACT_ADDRESS)}`;

/**
 * Site-wide support number (footer, contact page).
 * Intentionally not read from NEXT_PUBLIC_* so static export / stale CI env
 * cannot leave the wrong number on /contact.
 */
const SITE_CONTACT_PHONE_NATIONAL = "9251283215";
/** Display: +91 prefix and spaced local number */
export const PUBLIC_CONTACT_PHONE = `+91 ${SITE_CONTACT_PHONE_NATIONAL.slice(0, 5)} ${SITE_CONTACT_PHONE_NATIONAL.slice(5)}`;
/** Use in `href={\`tel:${...}\`}` (E.164-style, no spaces) */
export const PUBLIC_CONTACT_PHONE_TEL = `+91${SITE_CONTACT_PHONE_NATIONAL}`;

export const PUBLIC_GOOGLE_MAPS_EMBED_URL =
  normalizeEnvValue(process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_URL ?? "").trim() ||
  DEFAULT_GOOGLE_MAPS_EMBED_URL;

export const PUBLIC_INDIA_MAP_SVG_URL =
  normalizeEnvValue(process.env.NEXT_PUBLIC_INDIA_MAP_SVG_URL ?? "").trim() || DEFAULT_INDIA_MAP_SVG_URL;

export const PUBLIC_INDIA_MAP_FALLBACK_SVG_URL =
  normalizeEnvValue(process.env.NEXT_PUBLIC_INDIA_MAP_FALLBACK_SVG_URL ?? "").trim() ||
  DEFAULT_INDIA_MAP_FALLBACK_SVG_URL;

function marketingId(raw: string, pattern: RegExp): string {
  const v = normalizeEnvValue(raw).trim();
  return pattern.test(v) ? v : "";
}

/** Optional Google Tag Manager container, e.g. GTM-XXXXXXX */
export const PUBLIC_GTM_ID = marketingId(process.env.NEXT_PUBLIC_GTM_ID ?? "", /^GTM-[A-Z0-9]+$/i);

/** Optional Google Ads account, e.g. AW-123456789 */
export const PUBLIC_GOOGLE_ADS_ID = marketingId(
  process.env.NEXT_PUBLIC_GOOGLE_ADS_ID ?? "",
  /^AW-[0-9]+$/,
);

/** Optional Ads conversion label used with PUBLIC_GOOGLE_ADS_ID */
export const PUBLIC_ADS_CONVERSION_LABEL = marketingId(
  process.env.NEXT_PUBLIC_ADS_CONVERSION_LABEL ?? "",
  /^[A-Za-z0-9_-]+$/,
);

/** Optional Meta Pixel ID for our own ads (digits only). Skip if GTM already fires the pixel. */
export const PUBLIC_META_PIXEL_ID = marketingId(process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "", /^\d{8,20}$/);
