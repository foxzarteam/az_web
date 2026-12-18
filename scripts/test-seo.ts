/**
 * SEO/AEO contract: indexable copy, unique titles, sitelinks, llms.txt.
 * Run with Node's type stripper.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PAGE_SEO } from "../app/lib/seo-page-copy.ts";
import { INDEXABLE_ROUTES, SITELINK_PAGES } from "../app/lib/seo-site-tree.ts";
import { renderLlmsFullTxt, renderLlmsTxt } from "../app/lib/seo-llms.ts";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const copyKeys = Object.keys(PAGE_SEO).sort();
const routePaths = INDEXABLE_ROUTES.map((route) => route.path).sort();

assert.deepEqual(copyKeys, routePaths, "PAGE_SEO keys must match INDEXABLE_ROUTES paths");

const titles = new Set<string>();
const descriptions = new Set<string>();
for (const route of INDEXABLE_ROUTES) {
  const copy = PAGE_SEO[route.path];
  assert.ok(copy.title.trim() === copy.title, `title trim ${route.path}`);
  assert.ok(copy.description.trim() === copy.description, `description trim ${route.path}`);
  assert.ok(copy.title.length >= 20 && copy.title.length <= 70, `title length ${route.path}: ${copy.title.length}`);
  assert.ok(
    copy.description.length >= 70 && copy.description.length <= 155,
    `description length ${route.path}: ${copy.description.length}`,
  );
  assert.equal(titles.has(copy.title), false, `duplicate title: ${copy.title}`);
  assert.equal(descriptions.has(copy.description), false, `duplicate description: ${copy.description}`);
  titles.add(copy.title);
  descriptions.add(copy.description);
}

const sitelinkNames = SITELINK_PAGES.map((page) => page.name);
const uniqueSitelinks = new Set(sitelinkNames);
assert.equal(sitelinkNames.length, uniqueSitelinks.size, "SITELINK_PAGES names must be unique");

const llmsPath = path.join(root, "public", "llms.txt");
const llmsDisk = readFileSync(llmsPath, "utf8");
const llmsExpected = renderLlmsTxt();
assert.equal(llmsDisk, llmsExpected, "public/llms.txt must match renderLlmsTxt()");

const llmsFullPath = path.join(root, "public", "llms-full.txt");
const llmsFullDisk = readFileSync(llmsFullPath, "utf8");
const llmsFullExpected = renderLlmsFullTxt();
assert.equal(llmsFullDisk, llmsFullExpected, "public/llms-full.txt must match renderLlmsFullTxt()");

for (const route of INDEXABLE_ROUTES) {
  const slug = route.path === "/" ? "https://apnizaroorat.com/" : route.path;
  assert.ok(llmsDisk.includes(slug), `llms.txt missing ${slug}`);
  assert.ok(llmsFullDisk.includes(slug), `llms-full.txt missing ${slug}`);
}

assert.ok(llmsDisk.includes("/llms-full.txt"), "llms.txt should link llms-full.txt");
assert.ok(llmsFullDisk.includes("₹1,00,000"), "llms-full.txt should include ₹1L floor");

console.log("test-seo: ok");
