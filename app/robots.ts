import type { MetadataRoute } from "next";
import { PUBLIC_SITE_URL } from "@/app/config/constants";

/**
 * Open marketing crawl. Private / non-index pages blocked.
 * Host + sitemap use canonical PUBLIC_SITE_URL (apex in production).
 */
export default function robots(): MetadataRoute.Robots {
  const base = PUBLIC_SITE_URL.replace(/\/+$/, "");

  const disallow = [
    "/admin/",
    "/admin",
    "/partner/",
    "/partner",
    "/api/",
    "/customer/",
    "/customer",
    "/r/",
    "/apply/",
    "/refund-policy",
    "/refund-policy/",
    "/disclaimer",
    "/disclaimer/",
  ];

  // Keep marketing + AEO files open for Google and answer-engine crawlers.
  const allow = ["/", "/llms.txt", "/llms-full.txt", "/sitemap.xml"];

  return {
    rules: [
      {
        userAgent: "*",
        allow,
        disallow,
      },
      {
        userAgent: "Googlebot",
        allow,
        disallow,
      },
      {
        userAgent: "Googlebot-Image",
        allow,
        disallow,
      },
      {
        userAgent: "GPTBot",
        allow,
        disallow,
      },
      {
        userAgent: "ChatGPT-User",
        allow,
        disallow,
      },
      {
        userAgent: "Google-Extended",
        allow,
        disallow,
      },
      {
        userAgent: "PerplexityBot",
        allow,
        disallow,
      },
      {
        userAgent: "ClaudeBot",
        allow,
        disallow,
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
