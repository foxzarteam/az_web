/**
 * Keep apply amount floors/ceilings aligned between web and API.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const webPath = join(root, "az_web", "app", "lib", "leads", "loanAmountLimits.ts");
const apiPath = join(root, "server", "src", "wallet", "loan-amount.ts");

const KEYS = [
  "PERSONAL_LOAN_AMOUNT_MIN",
  "PERSONAL_LOAN_AMOUNT_MAX",
  "HOME_LOAN_AMOUNT_MIN",
  "HOME_LOAN_AMOUNT_MAX",
  "VEHICLE_LOAN_AMOUNT_MIN",
  "VEHICLE_LOAN_AMOUNT_MAX",
];

function readConsts(source) {
  const out = {};
  for (const key of KEYS) {
    const m = source.match(new RegExp(`export const ${key}\\s*=\\s*([0-9_]+)`));
    if (!m) throw new Error(`Missing ${key}`);
    out[key] = Number(String(m[1]).replace(/_/g, ""));
  }
  return out;
}

const webConsts = readConsts(readFileSync(webPath, "utf8"));
const apiConsts = readConsts(readFileSync(apiPath, "utf8"));

for (const key of KEYS) {
  if (webConsts[key] !== apiConsts[key]) {
    console.error(`loan amount drift: ${key} web=${webConsts[key]} api=${apiConsts[key]}`);
    process.exit(1);
  }
}

console.log("loan amount limits in sync", webConsts);
