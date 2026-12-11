import type { NextConfig } from "next";

/**
 * Do not use `output: "export"` while `/admin` exists: admin needs Route Handlers (`/api/admin/*`)
 * and `cookies()` for sessions, which static export cannot provide.
 * Deploy with `next build && next start` (Node), or Vercel / similar. For static-only hosting,
 * use a separate deployment for the marketing site or drop the admin app from that build.
 */
const nextConfig: NextConfig = {
  /** Helps hosts that expect `/about/` → `about/index.html` style URLs. */
  trailingSlash: true,
  /**
   * Next's built-in slash 308 would turn Meta's POST /api/whatsapp/webhook into a
   * redirect with no body. Do not re-add slash 308s in middleware — that looped
   * public pages (ERR_TOO_MANY_REDIRECTS on /banking-partners).
   */
  skipTrailingSlashRedirect: true,
  experimental: {
    middlewareClientMaxBodySize: "300mb",
  },
  poweredByHeader: false,
  compress: true,
  async redirects() {
    return [
      // Host-level www → apex is handled in middleware.ts (308).
      // Prefer one-hop permanent redirects to final trailing-slash URLs (helps Google sitelinks).
      {
        source: "/balance-transfertopup",
        destination: "/products/balance-transfer-topup/",
        statusCode: 301,
      },
      {
        source: "/balance-transfertopup/",
        destination: "/products/balance-transfer-topup/",
        statusCode: 301,
      },
      {
        source: "/balance-transfer-topup",
        destination: "/products/balance-transfer-topup/",
        statusCode: 301,
      },
      {
        source: "/balance-transfer-topup/",
        destination: "/products/balance-transfer-topup/",
        statusCode: 301,
      },
      {
        source: "/checkeligibility",
        destination: "/check-eligibility/",
        statusCode: 301,
      },
      {
        source: "/checkeligibility/",
        destination: "/check-eligibility/",
        statusCode: 301,
      },
      {
        source: "/privacypolicy",
        destination: "/privacy-policy/",
        statusCode: 301,
      },
      {
        source: "/privacypolicy/",
        destination: "/privacy-policy/",
        statusCode: 301,
      },
      {
        source: "/banking-partners",
        destination: "/lending-network/",
        statusCode: 301,
      },
      {
        source: "/banking-partners/",
        destination: "/lending-network/",
        statusCode: 301,
      },
      {
        source: "/services",
        destination: "/products/",
        permanent: true,
      },
      {
        source: "/services/",
        destination: "/products/",
        permanent: true,
      },
      {
        source: "/services/personal-loan",
        destination: "/products/personal-loan/",
        permanent: true,
      },
      {
        source: "/services/personal-loan/",
        destination: "/products/personal-loan/",
        permanent: true,
      },
      {
        source: "/services/insurance",
        destination: "/products/insurance/",
        permanent: true,
      },
      {
        source: "/services/insurance/",
        destination: "/products/insurance/",
        permanent: true,
      },
      {
        source: "/services/:path*",
        destination: "/products/:path*",
        permanent: true,
      },
      {
        source: "/admin/dashboard/services/:path*",
        destination: "/admin/dashboard/products/:path*",
        permanent: true,
      },
      {
        source: "/personal-loan",
        destination: "/products/personal-loan/",
        permanent: true,
      },
      {
        source: "/personal-loan/",
        destination: "/products/personal-loan/",
        permanent: true,
      },
      {
        source: "/insurance",
        destination: "/products/insurance/",
        permanent: true,
      },
      {
        source: "/insurance/",
        destination: "/products/insurance/",
        permanent: true,
      },
      {
        source: "/used-car-loan",
        destination: "/products/loan-against-car/",
        permanent: true,
      },
      {
        source: "/used-car-loan/",
        destination: "/products/loan-against-car/",
        permanent: true,
      },
      {
        source: "/products/car-loan",
        destination: "/products/vehicle-loan/",
        permanent: true,
      },
      {
        source: "/products/car-loan/",
        destination: "/products/vehicle-loan/",
        permanent: true,
      },
      {
        source: "/vehicle",
        destination: "/products/vehicle/",
        permanent: true,
      },
      {
        source: "/vehicle/",
        destination: "/products/vehicle/",
        permanent: true,
      },
      {
        source: "/tax-saving-calculator/:city",
        destination: "/tax-saving-calculator/",
        permanent: true,
      },
      {
        source: "/tax-saving-calculator/:city/",
        destination: "/tax-saving-calculator/",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Strict-Transport-Security",
            value: "max-age=15552000; includeSubDomains",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
      {
        source: "/images/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/city/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/vdo/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=604800, stale-while-revalidate=86400",
          },
        ],
      },
      {
        source: "/_next/static/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/_next/image",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/sitemap.xml",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=0, s-maxage=300, must-revalidate",
          },
        ],
      },
      {
        source: "/robots.txt",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=0, s-maxage=300, must-revalidate",
          },
        ],
      },
      // Public HTML docs: short CDN TTL so new titles/meta appear after deploy
      {
        source: "/",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=0, s-maxage=300, stale-while-revalidate=600",
          },
        ],
      },
      {
        source: "/about/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=0, s-maxage=300, stale-while-revalidate=600",
          },
        ],
      },
      {
        source: "/contact/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=0, s-maxage=300, stale-while-revalidate=600",
          },
        ],
      },
      {
        source: "/become-partner/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=0, s-maxage=300, stale-while-revalidate=600",
          },
        ],
      },
      {
        source: "/products/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=0, s-maxage=300, stale-while-revalidate=600",
          },
        ],
      },
      {
        source: "/lending-network/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=0, s-maxage=300, stale-while-revalidate=600",
          },
        ],
      },
      {
        source: "/terms-and-conditions/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=0, s-maxage=300, stale-while-revalidate=600",
          },
        ],
      },
      {
        source: "/privacy-policy/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=0, s-maxage=300, stale-while-revalidate=600",
          },
        ],
      },
      {
        source: "/refund-policy/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=0, s-maxage=300, stale-while-revalidate=600",
          },
        ],
      },
      {
        source: "/disclaimer/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=0, s-maxage=300, stale-while-revalidate=600",
          },
        ],
      },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
    /** Keep in sync with any `quality={…}` props — mismatch causes hydration srcSet diffs. */
    qualities: [75, 85],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
      {
        protocol: "https",
        hostname: "upload.wikimedia.org",
        pathname: "/wikipedia/**",
      },
    ],
  },
  compiler: {
    removeConsole:
      process.env.NODE_ENV === "production"
        ? { exclude: ["error", "warn"] }
        : false,
  },
};

export default nextConfig;
