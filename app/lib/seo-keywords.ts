/** Page keywords for Bing / tools. Google ranking uses title + description + on-page copy. */

const BRAND = ["Apni Zaroorat", "apnizaroorat", "apnizaroorat.com", "A to Z finance"];

const BY_PATH: Record<string, string[]> = {
  "/": [
    "apply loan online India",
    "personal loan",
    "home loan",
    "business loan",
    "car loan",
    "FD credit card",
    "insurance India",
    "loan eligibility",
    "EMI calculator",
  ],
  "/products": [
    "loans credit cards insurance",
    "personal loan",
    "home loan",
    "vehicle loan",
    "business loan",
    "lifetime free credit card",
    "insurance plans India",
  ],
  "/products/loans": [
    "compare loans online India",
    "personal home vehicle business loan",
    "apply loan online",
    "loan eligibility",
  ],
  "/products/personal-loan": [
    "personal loan online",
    "personal loan from 5 lakh",
    "personal loan up to 50 lakh",
    "apply personal loan India",
    "personal loan eligibility",
    "instant personal loan",
  ],
  "/products/home-loan": [
    "home loan online India",
    "home loan eligibility",
    "home loan interest rates",
    "housing loan apply",
  ],
  "/products/balance-transfer-topup": [
    "home loan balance transfer",
    "LAP balance transfer",
    "home loan top up",
    "loan against property balance transfer",
    "balance transfer top-up loan",
    "balance transfer eligibility",
  ],
  "/products/vehicle-loan": [
    "vehicle loan online",
    "car loan India",
    "taxi loan",
    "tractor loan",
    "commercial vehicle loan",
  ],
  "/products/loan-against-car": [
    "loan against car online",
    "loan against existing car",
    "car loan against vehicle",
    "loan against car 150 percent",
  ],
  "/products/business-loan": [
    "business loan online India",
    "MSME loan",
    "collateral free business loan",
    "working capital loan",
  ],
  "/products/insurance": [
    "life insurance online",
    "health insurance India",
    "car insurance",
    "bike insurance",
    "motor insurance quotes",
  ],
  "/products/credit-card": [
    "FD credit card",
    "lifetime free credit card",
    "HDFC IDFC Axis credit card",
    "secured credit card no income proof",
    "CIBIL score credit card",
  ],
  "/check-eligibility": [
    "check loan eligibility free",
    "loan eligibility no CIBIL impact",
    "how much loan can I get",
  ],
  "/emi-calculator": [
    "loan EMI calculator",
    "free EMI calculator India",
    "monthly EMI calculator",
  ],
  "/tax-saving-calculator": [
    "income tax calculator FY 2026-27",
    "new vs old tax regime",
    "80C 80D HRA NPS calculator",
  ],
  "/lending-network": [
    "lending network",
    "NBFC partners India",
    "loan insurance partners",
  ],
  "/about": ["about Apni Zaroorat", "A to Z finance Jaipur", "apnizaroorat.com"],
  "/contact": ["contact Apni Zaroorat", "loan support Jaipur", "partner support"],
  "/become-partner": [
    "loan insurance partner",
    "DSA partner India",
    "earn commission loans",
  ],
  "/terms-and-conditions": ["Apni Zaroorat terms and conditions"],
  "/privacy-policy": ["Apni Zaroorat privacy policy", "data protection"],
  "/partner-terms": ["Apni Zaroorat partner terms", "DSA partner terms"],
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
