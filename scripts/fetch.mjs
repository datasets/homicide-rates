// Download UNODC's "Victims of intentional homicide" report (Total/Total/Total rows, counts and
// rates, all sexes) from the Data Portal's open API into archive/, and record each file in
// archive/sources.json.
//   node scripts/fetch.mjs        (no dependencies; Node 18+)
//
// The data API is required. The portal page and the UN terms-of-use page are archived for
// provenance and may fail (e.g. on a GitHub runner): the archived copy is then kept.
// Archived pages have their <script> blocks emptied (analytics ids, Drupal config hashes).
import { writeFileSync, readFileSync, existsSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const ARCHIVE = join(ROOT, "archive");
const UA = "datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)";
const API = "https://data.unodc.org/api/dataset/v1/reports/hom-victim/data";
const QUERY = "indicator=Victims%20of%20intentional%20homicide&dimension=Total&category=Total&age=Total&limit=10000";
const PAGES = [
  ["https://data.unodc.org/datareport/hom-victim", "unodc-portal-page.html"],
  ["https://data.unodc.org/api/dataset/reports/hom-victim", "unodc-api-page.html"],
  ["https://www.unodc.org/unodc/legal.html", "unodc-terms-of-use.html"],
];
const sha = (b) => createHash("sha256").update(b).digest("hex");
const retrieved = new Date().toISOString().slice(0, 10);
mkdirSync(ARCHIVE, { recursive: true });
const srcPath = join(ARCHIVE, "sources.json");
const previous = existsSync(srcPath) ? JSON.parse(readFileSync(srcPath, "utf8")) : [];
const get = async (url) => {
  const res = await fetch(url, { headers: { "User-Agent": UA }, redirect: "follow" });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return Buffer.from(await res.arrayBuffer());
};

const out = [];
const pending = [];

// 1. data (required): follow meta.next until exhausted
let url = `${API}?${QUERY}`;
const rows = [];
let total = null;
while (url) {
  const j = JSON.parse((await get(url)).toString("utf8"));
  total = j.meta.total;
  rows.push(...j.data);
  url = j.meta.next;
}
if (rows.length !== total) throw new Error(`Got ${rows.length} rows, API says ${total}`);
if (rows.length < 10000) throw new Error(`Only ${rows.length} rows`);
const body = Buffer.from(JSON.stringify({ query: QUERY, total, data: rows }) + "\n", "utf8");
{
  const name = "unodc-hom-victim.json";
  const old = previous.find((p) => p.file === name);
  const same = old && old.sha256 === sha(body);
  pending.push([join(ARCHIVE, name), body]);
  out.push({ url: `${API}?${QUERY}`, file: name, retrieved: same ? old.retrieved : retrieved, bytes: body.length, sha256: sha(body), note: `${rows.length} rows, paged` });
  console.log(`${name}: ${rows.length} rows${same ? " (unchanged)" : ""}`);
}

// 2. pages (provenance only)
for (const [u, name] of PAGES) {
  try {
    const text = (await get(u)).toString("utf8").replace(/(<script\b[^>]*>)[\s\S]*?(<\/script>)/gi, "$1$2");
    if (text.length < 5000) throw new Error(`only ${text.length} characters`);
    const buf = Buffer.from(text, "utf8");
    const old = previous.find((p) => p.file === name);
    const same = old && old.sha256 === sha(buf);
    pending.push([join(ARCHIVE, name), buf]);
    out.push({ url: u, file: name, retrieved: same ? old.retrieved : retrieved, bytes: buf.length, sha256: sha(buf), note: "script blocks emptied" });
    console.log(`${name}: ${buf.length} bytes${same ? " (unchanged)" : ""}`);
  } catch (e) {
    console.warn(`${name}: not refreshed (${e.message}); keeping the archived copy`);
    const old = previous.find((p) => p.file === name);
    if (old) out.push(old);
  }
}

for (const [p, b] of pending) writeFileSync(p, b);
writeFileSync(srcPath, JSON.stringify(out, null, 2) + "\n");
