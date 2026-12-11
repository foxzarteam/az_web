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
    "/refund-policy",
    "/refund-policy/",
    "/disclaimer",
    "/disclaimer/",
  ];

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/llms.txt", "/sitemap.xml"],
        disallow,
      },
      {
        userAgent: "Googlebot",
        allow: ["/", "/llms.txt", "/sitemap.xml"],
        disallow,
      },
      {
        userAgent: "Googlebot-Image",
        allow: ["/", "/llms.txt", "/sitemap.xml"],
        disallow,
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
