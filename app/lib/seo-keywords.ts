/** Page keywords (Bing/tools + metadata). Google weights title + description + on-page. */

const BRAND = ["Apni Zaroorat", "apnizaroorat", "apnizaroorat.com", "A to Z finance"];

const BY_PATH: Record<string, string[]> = {
  "/": [
    "apply loan online",
    "apply credit card online",
    "buy insurance online India",
    "quick eligibility check",
    "finance platform in India",
  ],
  "/products": [
    "financial products in India",
    "compare loans and credit cards",
    "loans credit cards insurance online",
    "personal home vehicle business loan",
    "Apni Zaroorat products",
  ],
  "/products/loans": [
    "compare loans online India",
    "apply loan online",
    "loans from banks and NBFCs",
    "quick loan eligibility check",
    "loan interest rate and EMI",
    "Apni Zaroorat loans",
  ],
  "/products/personal-loan": [
    "apply personal loan online",
    "personal loan up to 50 lakh",
    "personal loan in India",
    "personal loan eligibility check",
    "compare personal loans",
    "personal loan EMI",
  ],
  "/products/home-loan": [
    "apply home loan online",
    "home loan in India",
    "compare home loans",
    "home loan eligibility check",
    "home loan interest rate India",
    "construction loan",
  ],
  "/products/balance-transfer-topup": [
    "home loan balance transfer online",
    "LAP balance transfer",
    "home loan top up",
    "compare balance transfer offers",
    "balance transfer eligibility India",
  ],
  "/products/vehicle-loan": [
    "vehicle loan online",
    "apply car loan online",
    "used car loan India",
    "taxi loan",
    "commercial vehicle loan",
    "tractor loan",
    "compare vehicle loans",
  ],
  "/products/loan-against-car": [
    "loan against car",
    "loan against car eligibility",
    "loan against car online",
    "loan on existing car India",
    "car hypothecation loan",
    "compare loan against car",
  ],
  "/products/business-loan": [
    "business loan in India",
    "apply business loan online",
    "MSME business loan",
    "working capital loan",
    "unsecured business loan",
    "compare business loans",
  ],
  "/products/insurance": [
    "compare insurance online",
    "term life insurance India",
    "health insurance online",
    "car insurance renewal",
    "commercial vehicle insurance",
    "quick insurance quote",
  ],
  "/products/credit-card": [
    "apply credit card online",
    "credit card in India",
    "lifetime free credit card",
    "FD credit card",
    "compare credit cards",
    "credit card eligibility check",
  ],
  "/check-eligibility": [
    "quick loan eligibility check",
    "check loan eligibility online",
    "how much loan can I get",
    "loan eligibility calculator India",
    "free eligibility check",
  ],
  "/emi-calculator": [
    "EMI calculator online",
    "quick EMI calculator",
    "personal loan EMI calculator",
    "home loan EMI calculator India",
    "car loan EMI calculator",
  ],
  "/tax-saving-calculator": [
    "income tax calculator India",
    "tax calculator online",
    "FY 2026-27 tax calculator",
    "compare old vs new tax regime",
    "80C deduction calculator",
  ],
  "/lending-network": [
    "lending partners in India",
    "bank and NBFC partners",
    "partner lenders",
    "trusted loan partners",
    "Apni Zaroorat lending network",
  ],
  "/about": [
    "about Apni Zaroorat",
    "finance platform in India",
    "loan aggregation platform Jaipur",
    "compare loans cards insurance online",
  ],
  "/contact": [
    "contact Apni Zaroorat",
    "loan support in India",
    "credit card help",
    "insurance support online",
    "DSA partnership inquiry",
  ],
  "/become-partner": [
    "become DSA partner in India",
    "DSA partner apply online",
    "loan referral partner",
    "DSA partner program",
    "earn commission loan referral",
  ],
  "/terms-and-conditions": ["Apni Zaroorat terms and conditions", "website terms of use"],
  "/privacy-policy": ["Apni Zaroorat privacy policy", "data protection", "personal data privacy"],
  "/partner-terms": ["Apni Zaroorat partner terms", "DSA partner terms", "partner agreement"],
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
