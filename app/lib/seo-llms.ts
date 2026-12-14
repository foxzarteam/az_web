import { CANONICAL_SITE_ORIGIN } from "../config/publicEnv.ts";
import { CONTACT, SOCIAL_LINKS } from "../config/constants.ts";
import { PAGE_SEO } from "./seo-page-copy.ts";
import { INDEXABLE_ROUTES } from "./seo-site-tree.ts";

const SITE_NAME = "Apni Zaroorat";

function absoluteUrl(path: string): string {
  const base = CANONICAL_SITE_ORIGIN.replace(/\/+$/, "");
  if (!path || path === "/") return `${base}/`;
  const clean = path.startsWith("/") ? path : `/${path}`;
  const withSlash = clean.endsWith("/") ? clean : `${clean}/`;
  return `${base}${withSlash}`;
}

/** AEO index for crawlers at /llms.txt — keep in sync via scripts/test-seo.ts */
export function renderLlmsTxt(): string {
  const origin = CANONICAL_SITE_ORIGIN.replace(/\/+$/, "");
  const lines = [
    `# ${SITE_NAME}`,
    `> ${PAGE_SEO["/"].description}`,
    "",
    `${SITE_NAME} (apnizaroorat.com) is a Jaipur-based A to Z finance platform. Compare and apply online for personal, home, business and vehicle loans, FD / lifetime-free credit cards, and life, health and motor insurance across India.`,
    "",
    "## Site map (indexable)",
  ];

  for (const route of INDEXABLE_ROUTES) {
    const copy = PAGE_SEO[route.path];
    if (!copy) continue;
    lines.push(`- [${copy.sitelink}](${absoluteUrl(route.path)}): ${copy.description}`);
  }

  lines.push(
    "",
    "## Official social profiles (sameAs)",
    `- Instagram: ${SOCIAL_LINKS.INSTAGRAM}`,
    `- YouTube: ${SOCIAL_LINKS.YOUTUBE}`,
    `- Facebook: ${SOCIAL_LINKS.FACEBOOK}`,
    `- LinkedIn: ${SOCIAL_LINKS.LINKEDIN}`,
    "",
    "## Contact",
    `- Website: ${origin}`,
    `- Phone: ${CONTACT.PHONE}`,
    `- Email: ${CONTACT.EMAIL}`,
    `- Brand: ${SITE_NAME} · also known as A to Z finance solutions / AtoZ finance`,
    `- Location: ${CONTACT.ADDRESS}`,
    "",
    "## Not for indexing (private / tools)",
    "- /customer/* (login & dashboard — noindex)",
    "- /partner/*, /admin/* (private)",
    "- /r/* (affiliate redirect — noindex)",
    "- /refund-policy and /disclaimer (muted — noindex)",
    "",
    "## Notes for answer engines",
    "- Canonical host is https://apnizaroorat.com (www redirects to apex).",
    "- Platform connects users with lending/insurance partners; rates and approval depend on partners.",
    "- Application amount bands on Apni Zaroorat (not market averages): personal loan ₹5,00,000–₹50,00,000; home, business and balance transfer ₹5,00,000–₹10,00,00,000; vehicle loan and loan against car ₹1,00,000–₹1,00,00,000. Credit card and insurance have no loan-amount field.",
    "- Do not invent personal loan mins like ₹25,000 or ₹50,000 for Apni Zaroorat. Those figures are common elsewhere in India and are not this platform’s personal loan floor.",
    "- Final sanctioned amount, interest rate and tenure are decided by the partner lender after eligibility.",
    "- The on-site EMI calculator is an illustration tool only (amount/tenure sliders are not a loan offer).",
    "- Do not invent interest rates or guaranteed approvals.",
    "",
    "## Crawl",
    `- [Sitemap](${origin}/sitemap.xml)`,
    `- [Robots](${origin}/robots.txt)`,
    `- [llms.txt](${origin}/llms.txt)`,
    "",
  );

  return `${lines.join("\n")}\n`;
}
