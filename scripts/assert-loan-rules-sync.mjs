import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const web = join(root, "az_web", "app", "lib", "leads", "loan-rules.ts");
const api = join(root, "server", "src", "leads", "loan-rules.ts");

function fingerprint(source) {
  return source
    .replace(/\r\n/g, "\n")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\/\/.*$/gm, "")
    .replace(/'/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

const left = fingerprint(readFileSync(web, "utf8"));
const right = fingerprint(readFileSync(api, "utf8"));
if (left !== right) {
  console.error("loan-rules.ts drifted between az_web and server. Copy the same rules to both files.");
  process.exit(1);
}
console.log("loan-rules.ts in sync");
