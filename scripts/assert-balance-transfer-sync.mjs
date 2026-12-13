import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const web = readFileSync(join(root, "az_web", "app", "lib", "leads", "balanceTransferOptions.ts"), "utf8");
const api = readFileSync(join(root, "server", "src", "leads", "balance-transfer-apply.ts"), "utf8");

const shared = [
  "Home Loan",
  "Loan Against Property (LAP)",
  "HDFC Bank",
  "Cholamandalam",
  "Other Bank / NBFC",
  "Minimum remaining loan balance is ₹15 lakh.",
  "At least 12 months of EMIs must already be paid.",
  "2 or more late payments or bounces do not meet the minimum eligibility.",
  "Minimum monthly income is ₹35,000.",
  "All EMIs Paid on Time (0 Bounces)",
  "^[A-Za-z0-9][A-Za-z0-9 .&/'()-]{1,79}$",
];

const pins = readFileSync(join(root, "az_web", "app", "lib", "leads", "leadForm.ts"), "utf8");
if (!pins.includes("^[1-9][0-9]{5}$") || !api.includes("^[1-9][0-9]{5}$")) {
  console.error("Balance transfer pincode rule drifted from the Indian pincode pattern.");
  process.exit(1);
}

for (const text of shared) {
  if (!web.includes(text) || !api.includes(text)) {
    console.error(`Balance transfer rule drifted: ${text}`);
    process.exit(1);
  }
}

console.log("balance transfer rules in sync");
