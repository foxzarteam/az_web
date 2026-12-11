import { PAGE_SEO } from "./seo-page-copy.ts";

export type SiteTreeNode = {
  name: string;
  path: string;
  description: string;
  children?: SiteTreeNode[];
};

function node(path: string, children?: SiteTreeNode[]): SiteTreeNode {
  const copy = PAGE_SEO[path];
  return {
    name: copy.sitelink,
    path,
    description: copy.description,
    ...(children?.length ? { children } : {}),
  };
}

/** Canonical site tree for sitelinks, JSON-LD, footer map. */
export const SITE_TREE: SiteTreeNode[] = [
  node("/"),
  node("/products", [
    node("/products/personal-loan"),
    node("/products/home-loan"),
    node("/products/balance-transfer-topup"),
    node("/products/vehicle-loan"),
    node("/products/loan-against-car"),
    node("/products/business-loan"),
    node("/products/loans"),
    node("/products/insurance"),
    node("/products/credit-card"),
  ]),
  node("/lending-network"),
  {
    name: "Tools",
    path: "/emi-calculator",
    description: PAGE_SEO["/emi-calculator"].description,
    children: [
      node("/emi-calculator"),
      node("/check-eligibility"),
      node("/tax-saving-calculator"),
    ],
  },
  {
    name: PAGE_SEO["/about"].sitelink,
    path: "/about",
    description: PAGE_SEO["/about"].description,
    children: [node("/about"), node("/contact"), node("/become-partner")],
  },
];

function flattenSiteTree(nodes: SiteTreeNode[]): SiteTreeNode[] {
  const out: SiteTreeNode[] = [];
  for (const nodeItem of nodes) {
    const samePathAsChild = nodeItem.children?.some((child) => child.path === nodeItem.path);
    if (!samePathAsChild && (nodeItem.path !== "/" || nodeItem.name !== "Home")) {
      out.push(nodeItem);
    }
    if (nodeItem.children?.length) {
      out.push(...flattenSiteTree(nodeItem.children));
    }
  }
  return out;
}

export const INDEXABLE_ROUTES = [
  { path: "/", changeFrequency: "daily" as const, priority: 1 },
  { path: "/products", changeFrequency: "daily" as const, priority: 0.99 },
  { path: "/products/loans", changeFrequency: "daily" as const, priority: 0.98 },
  { path: "/products/personal-loan", changeFrequency: "daily" as const, priority: 0.97 },
  { path: "/products/home-loan", changeFrequency: "daily" as const, priority: 0.96 },
  { path: "/products/balance-transfer-topup", changeFrequency: "daily" as const, priority: 0.95 },
  { path: "/products/vehicle-loan", changeFrequency: "daily" as const, priority: 0.96 },
  { path: "/products/loan-against-car", changeFrequency: "daily" as const, priority: 0.95 },
  { path: "/products/business-loan", changeFrequency: "daily" as const, priority: 0.96 },
  { path: "/products/insurance", changeFrequency: "daily" as const, priority: 0.97 },
  { path: "/products/credit-card", changeFrequency: "daily" as const, priority: 0.97 },
  { path: "/check-eligibility", changeFrequency: "daily" as const, priority: 0.96 },
  { path: "/emi-calculator", changeFrequency: "daily" as const, priority: 0.96 },
  { path: "/tax-saving-calculator", changeFrequency: "daily" as const, priority: 0.96 },
  { path: "/lending-network", changeFrequency: "weekly" as const, priority: 0.8 },
  { path: "/about", changeFrequency: "weekly" as const, priority: 0.92 },
  { path: "/contact", changeFrequency: "weekly" as const, priority: 0.92 },
  { path: "/become-partner", changeFrequency: "weekly" as const, priority: 0.9 },
  { path: "/terms-and-conditions", changeFrequency: "monthly" as const, priority: 0.35 },
  { path: "/privacy-policy", changeFrequency: "monthly" as const, priority: 0.35 },
  { path: "/partner-terms", changeFrequency: "monthly" as const, priority: 0.35 },
] as const;

export const SITELINK_PAGES = flattenSiteTree(SITE_TREE);
