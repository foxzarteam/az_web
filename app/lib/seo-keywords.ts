/** High-intent page keywords (Bing/tools + metadata). Google weights title + description + on-page. */

const BRAND = ["Apni Zaroorat", "apnizaroorat", "apnizaroorat.com", "A to Z finance"];

const BY_PATH: Record<string, string[]> = {
  "/": [
    "apply loan online India",
    "apply personal loan online",
    "apply home loan online",
    "check loan eligibility",
    "loan EMI calculator",
    "apply credit card online",
    "buy insurance online India",
    "business loan apply online",
    "vehicle loan apply online",
  ],
  "/products": [
    "apply loan online",
    "check eligibility loans",
    "apply credit card online India",
    "buy insurance online",
    "personal loan apply",
    "home loan apply",
    "business loan apply",
  ],
  "/products/loans": [
    "apply loan online India",
    "check loan eligibility online",
    "compare personal home vehicle business loan",
    "apply business loan online",
    "best loan offers banks NBFC",
    "loan interest rate EMI",
  ],
  "/products/personal-loan": [
    "apply personal loan online",
    "personal loan eligibility check",
    "personal loan ₹1 lakh to ₹50 lakh",
    "personal loan up to 50 lakh India",
    "instant personal loan apply India",
    "personal loan interest rate EMI",
    "salaried personal loan online",
  ],
  "/products/home-loan": [
    "apply home loan online",
    "home loan eligibility check",
    "home loan interest rates India",
    "home loan ₹1 lakh to ₹1 crore",
    "housing loan EMI calculator",
    "home loan balance transfer apply",
    "new home loan apply online",
  ],
  "/products/balance-transfer-topup": [
    "home loan balance transfer apply online",
    "LAP balance transfer eligibility",
    "home loan top up loan apply",
    "balance transfer ₹1 lakh to ₹1 crore",
    "lower EMI balance transfer",
    "loan against property balance transfer",
  ],
  "/products/vehicle-loan": [
    "apply car loan online",
    "car loan eligibility India",
    "used car loan apply",
    "taxi loan apply online",
    "commercial vehicle loan EMI",
    "tractor loan apply",
    "vehicle loan from ₹1 lakh",
  ],
  "/products/loan-against-car": [
    "apply loan against car online",
    "loan against car eligibility",
    "loan against existing car",
    "car hypothecation loan apply",
    "get loan on car without selling",
    "loan against car from ₹1 lakh",
  ],
  "/products/business-loan": [
    "apply business loan online",
    "MSME business loan eligibility",
    "business loan ₹1 lakh to ₹1 crore",
    "working capital loan apply India",
    "unsecured business loan online",
    "startup business loan apply",
  ],
  "/products/insurance": [
    "buy life insurance online",
    "buy health insurance online India",
    "car insurance renew online",
    "compare insurance plans apply",
    "term insurance quote online",
  ],
  "/products/credit-card": [
    "apply credit card online India",
    "apply FD credit card",
    "lifetime free credit card apply",
    "credit card eligibility check",
    "secured credit card apply online",
  ],
  "/check-eligibility": [
    "check loan eligibility online free",
    "how much loan can I get",
    "loan eligibility calculator India",
    "soft eligibility check no hard CIBIL",
    "apply after eligibility check",
  ],
  "/emi-calculator": [
    "loan EMI calculator online free",
    "personal loan EMI calculator",
    "home loan EMI calculator India",
    "calculate EMI interest tenure",
    "monthly EMI calculator",
  ],
  "/tax-saving-calculator": [
    "income tax calculator online India",
    "FY 2026-27 tax calculator",
    "old vs new tax regime calculator",
    "tax saving calculator 80C",
  ],
  "/lending-network": [
    "banks to apply loan online India",
    "NBFC loan partners",
    "apply with partner lenders",
  ],
  "/about": [
    "apply finance products online India",
    "loan aggregation platform Jaipur",
    "Apni Zaroorat apply loan",
  ],
  "/contact": [
    "help apply loan online",
    "loan application support India",
    "contact for credit card apply",
  ],
  "/become-partner": [
    "become DSA partner earn commission",
    "loan referral partner India",
    "DSA apply loan leads payout",
  ],
  "/terms-and-conditions": [
    "terms apply loan online",
    "Apni Zaroorat application terms",
  ],
  "/privacy-policy": [
    "privacy apply loan online KYC",
    "data protection loan application",
  ],
  "/partner-terms": [
    "DSA partner loan referral terms",
    "partner agreement apply loan leads",
  ],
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
