/** Page keywords for Bing / tools. Google ranking uses title + description + on-page copy. */

const BRAND = ["Apni Zaroorat", "apnizaroorat", "apnizaroorat.com", "A to Z finance"];

const BY_PATH: Record<string, string[]> = {
  "/": [
    "personal loan online India",
    "apply personal loan Jaipur",
    "home loan online",
    "vehicle loan online",
    "business loan online",
    "FD credit card India",
    "insurance online India",
    "EMI calculator",
    "loan eligibility check",
  ],
  "/products": [
    "loan products India",
    "personal loan",
    "home loan",
    "vehicle loan",
    "business loan",
    "insurance plans",
    "credit card apply online",
  ],
  "/products/loans": [
    "apply loan online India",
    "personal home vehicle business loan",
    "loan eligibility",
    "digital loan application",
  ],
  "/products/personal-loan": [
    "personal loan online",
    "personal loan from 50000",
    "personal loan up to 50 lakh",
    "apply personal loan India",
    "instant personal loan",
    "personal loan eligibility",
  ],
  "/products/home-loan": [
    "home loan online India",
    "home loan eligibility",
    "housing loan apply",
    "home loan Jaipur",
  ],
  "/products/vehicle-loan": [
    "vehicle loan online",
    "car loan apply India",
    "two wheeler loan",
    "commercial vehicle loan",
  ],
  "/used-car-loan": [
    "used car loan apply online",
    "used car loan India",
    "second hand car loan",
    "old car loan",
    "loan against used car",
  ],
  "/products/business-loan": [
    "business loan online India",
    "SME loan",
    "business loan eligibility",
    "unsecured business loan",
  ],
  "/products/insurance": [
    "life insurance online",
    "health insurance India",
    "motor insurance",
    "apply insurance online",
  ],
  "/products/credit-card": [
    "FD credit card India",
    "apply credit card online",
    "secured credit card",
    "lifetime free credit card",
    "IDFC FD credit card",
  ],
  "/check-eligibility": [
    "personal loan eligibility check",
    "loan eligibility calculator",
    "check loan eligibility online",
  ],
  "/emi-calculator": [
    "personal loan EMI calculator",
    "EMI calculator India",
    "loan EMI calculator",
  ],
  "/tax-saving-calculator": [
    "tax saving calculator",
    "new vs old tax regime",
    "income tax calculator India",
    "80C calculator",
  ],
  "/banking-partners": [
    "loan banking partners",
    "personal loan banks India",
    "NBFC partners",
  ],
  "/about": ["about Apni Zaroorat", "A to Z finance Jaipur", "loan company Jaipur"],
  "/contact": ["contact Apni Zaroorat", "loan support Jaipur", "Apni Zaroorat phone"],
  "/become-partner": [
    "loan DSA partner",
    "become loan partner India",
    "insurance partner program",
  ],
  "/terms-and-conditions": ["Apni Zaroorat terms"],
  "/privacy-policy": ["Apni Zaroorat privacy policy"],
  "/refund-policy": ["Apni Zaroorat refund policy"],
  "/disclaimer": ["Apni Zaroorat disclaimer"],
};

function unique(items: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of items) {
    const value = raw.trim();
    if (!value) continue;
    const key = value.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(value);
  }
  return out;
}

export function normalizeKeywordPath(path: string): string {
  if (!path || path === "/") return "/";
  const clean = path.startsWith("/") ? path : `/${path}`;
  return clean.replace(/\/+$/, "") || "/";
}

export function keywordsForPath(path: string, extra?: string | string[]): string[] {
  const key = normalizeKeywordPath(path);
  const extraList = Array.isArray(extra) ? extra : extra ? extra.split(",") : [];
  return unique([...(BY_PATH[key] ?? []), ...extraList, ...BRAND]);
}
