/** Page keywords (Bing/tools + metadata). Google weights title + description + on-page. */

const BRAND = ["Apni Zaroorat", "apnizaroorat", "apnizaroorat.com", "A to Z finance"];

const BY_PATH: Record<string, string[]> = {
  "/": [
    "apply loan online",
    "apply credit card online",
    "buy insurance online India",
    "quick eligibility check",
    "finance platform in India",
    "loan apply online Jaipur",
    "NBFC loan partner India",
    "instant eligibility check loan",
  ],
  "/products": [
    "financial products in India",
    "compare loans and credit cards",
    "loans credit cards insurance online",
    "personal home vehicle business loan",
    "Apni Zaroorat products",
    "apply financial products online",
    "loan credit card insurance hub",
  ],
  "/products/loans": [
    "compare loans online India",
    "apply loan online",
    "loans from banks and NBFCs",
    "quick loan eligibility check",
    "loan interest rate and EMI",
    "Apni Zaroorat loans",
    "secured and unsecured loans India",
    "personal home vehicle business loan apply",
  ],
  "/products/personal-loan": [
    "apply personal loan online",
    "personal loan up to 50 lakh",
    "personal loan in India",
    "personal loan eligibility check",
    "compare personal loans",
    "personal loan EMI",
    "unsecured personal loan India",
    "personal loan 1 lakh to 50 lakh",
    "salary personal loan apply",
  ],
  "/products/home-loan": [
    "apply home loan online",
    "home loan in India",
    "compare home loans",
    "home loan eligibility check",
    "home loan interest rate India",
    "construction loan",
    "housing loan apply online",
    "home loan up to 1 crore",
  ],
  "/products/balance-transfer-topup": [
    "home loan balance transfer online",
    "LAP balance transfer",
    "home loan top up",
    "compare balance transfer offers",
    "balance transfer eligibility India",
    "home loan refinance India",
    "LAP top up loan",
  ],
  "/products/vehicle-loan": [
    "vehicle loan online",
    "apply car loan online",
    "used car loan India",
    "taxi loan",
    "commercial vehicle loan",
    "tractor loan",
    "compare vehicle loans",
    "new car loan India",
    "two wheeler commercial vehicle finance",
  ],
  "/products/loan-against-car": [
    "loan against car",
    "loan against car eligibility",
    "loan against car online",
    "loan on existing car India",
    "car hypothecation loan",
    "compare loan against car",
    "pledge car for loan",
    "refinance existing car",
  ],
  "/products/business-loan": [
    "business loan in India",
    "apply business loan online",
    "MSME business loan",
    "working capital loan",
    "unsecured business loan",
    "compare business loans",
    "startup business loan India",
    "machinery loan MSME",
  ],
  "/products/insurance": [
    "compare insurance online",
    "term life insurance India",
    "health insurance online",
    "car insurance renewal",
    "commercial vehicle insurance",
    "quick insurance quote",
    "buy health insurance India",
    "motor insurance apply online",
  ],
  "/products/credit-card": [
    "apply credit card online",
    "credit card in India",
    "lifetime free credit card",
    "FD credit card",
    "compare credit cards",
    "credit card eligibility check",
    "secured credit card against FD",
    "first credit card apply India",
  ],
  "/check-eligibility": [
    "quick loan eligibility check",
    "check loan eligibility online",
    "how much loan can I get",
    "loan eligibility calculator India",
    "free eligibility check",
    "personal loan eligibility without CIBIL impact",
    "income based loan eligibility",
  ],
  "/emi-calculator": [
    "EMI calculator online",
    "quick EMI calculator",
    "personal loan EMI calculator",
    "home loan EMI calculator India",
    "car loan EMI calculator",
    "loan EMI and interest calculator",
    "monthly EMI planner",
  ],
  "/tax-saving-calculator": [
    "income tax calculator India",
    "tax calculator online",
    "FY 2026-27 tax calculator",
    "compare old vs new tax regime",
    "80C deduction calculator",
    "new vs old tax regime calculator",
    "income tax estimate India",
  ],
  "/lending-network": [
    "lending partners in India",
    "bank and NBFC partners",
    "partner lenders",
    "trusted loan partners",
    "Apni Zaroorat lending network",
    "RBI regulated loan partners",
    "housing finance company partners",
  ],
  "/about": [
    "about Apni Zaroorat",
    "finance platform in India",
    "loan aggregation platform Jaipur",
    "compare loans cards insurance online",
    "DSA loan facilitation Jaipur",
    "A to Z finance solutions",
  ],
  "/contact": [
    "contact Apni Zaroorat",
    "loan support in India",
    "credit card help",
    "insurance support online",
    "DSA partnership inquiry",
    "Apni Zaroorat customer care",
    "Jaipur loan helpdesk",
  ],
  "/become-partner": [
    "become DSA partner in India",
    "DSA partner apply online",
    "loan referral partner",
    "DSA partner program",
    "earn commission loan referral",
    "loan agent partner India",
    "insurance referral partner",
  ],
  "/terms-and-conditions": [
    "Apni Zaroorat terms and conditions",
    "website terms of use",
    "loan platform terms India",
  ],
  "/privacy-policy": [
    "Apni Zaroorat privacy policy",
    "data protection",
    "personal data privacy",
    "loan application data privacy",
  ],
  "/partner-terms": [
    "Apni Zaroorat partner terms",
    "DSA partner terms",
    "partner agreement",
    "DSA payout terms",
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
