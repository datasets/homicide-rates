// Build data/*.csv from archive/unodc-hom-victim.json (UNODC Data Portal, "Victims of intentional
// homicide", Total/Total/Total rows).
//   node scripts/build.mjs        (no dependencies; Node 18+)
// Fails (and writes nothing) if the archive does not look like the report we expect.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const j = JSON.parse(readFileSync(join(ROOT, "archive/unodc-hom-victim.json"), "utf8"));
const rows = j.data;
const MIN_LAST_YEAR = 2024;

const must = (c, m) => { if (!c) throw new Error("build check failed: " + m); };
must(rows.length > 15000, `only ${rows.length} rows`);
const SEX = { Total: "total", Female: "female", Male: "male" };
const UNIT = { Counts: "victims", "Rate per 100,000 population": "rate" };
const cells = new Map();
const countries = new Map();
for (const r of rows) {
  must(r.indicator === "Victims of intentional homicide" && r.dimension === "Total" && r.category === "Total" && r.age === "Total", "unexpected row type");
  must(SEX[r.sex] && UNIT[r.unitofmeasurement], `unexpected sex/unit ${r.sex} ${r.unitofmeasurement}`);
  must(/^[A-Z]{3}(_[A-Z]+)*$/.test(r.iso3_code), `bad iso3 ${r.iso3_code}`);
  must(typeof r.value === "number" && r.value >= 0, `bad value ${r.iso3_code} ${r.year}`);
  must(r.year >= 2003 && r.year <= 2100, `bad year ${r.year}`);
  const key = `${r.iso3_code}|${r.year}`;
  if (!cells.has(key)) cells.set(key, { iso3: r.iso3_code, country: r.country, year: r.year, src: {} });
  const c = cells.get(key);
  const col = `${UNIT[r.unitofmeasurement]}_${SEX[r.sex]}`;
  must(!(col in c), `duplicate ${key} ${col}`);
  c[col] = r.value;
  c.src[col] = r.source;
  if (!countries.has(r.iso3_code)) countries.set(r.iso3_code, { iso3: r.iso3_code, country: r.country, region: r.region, subregion: r.subregion });
}
const maxYear = Math.max(...[...cells.values()].map((c) => c.year));
must(maxYear >= MIN_LAST_YEAR, `latest year ${maxYear} < ${MIN_LAST_YEAR}`);

const COLS = ["victims_total", "rate_total", "victims_female", "rate_female", "victims_male", "rate_male"];
const q = (s) => (/[",\n]/.test(s) ? `"${String(s).replace(/"/g, '""')}"` : String(s));
const num = (v) => (v === undefined ? "" : String(Math.round(v * 1e6) / 1e6));
const lines = [["country", "iso3", "year", ...COLS, "source"].join(",")];
const list = [...cells.values()].sort((a, b) => a.iso3.localeCompare(b.iso3) || a.year - b.year);
for (const c of list) {
  // UNODC's source code for the row: the one on the total-sex counts figure, else the first figure present
  const src = c.src.victims_total ?? c.src.rate_total ?? c.src[COLS.find((k) => c.src[k])];
  lines.push([q(c.country), c.iso3, c.year, ...COLS.map((k) => num(c[k])), q(src ?? "")].join(","));
}
mkdirSync(join(ROOT, "data"), { recursive: true });
writeFileSync(join(ROOT, "data/homicide-rates.csv"), lines.join("\n") + "\n");

const cl = ["country,iso3,region,subregion"];
for (const c of [...countries.values()].sort((a, b) => a.iso3.localeCompare(b.iso3))) cl.push([q(c.country), c.iso3, q(c.region), q(c.subregion)].join(","));
writeFileSync(join(ROOT, "data/countries.csv"), cl.join("\n") + "\n");
console.log(`homicide-rates.csv: ${list.length} rows, ${countries.size} countries, years ${Math.min(...list.map((c) => c.year))}-${maxYear}`);
