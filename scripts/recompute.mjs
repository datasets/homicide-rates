// Recompute the headline numbers quoted in README.md and datapackage.json from data/homicide-rates.csv.
//   node scripts/recompute.mjs
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const [h, ...ls] = readFileSync(join(ROOT, "data/homicide-rates.csv"), "utf8").trim().split("\n");
const cols = h.split(",");
const parse = (l) => { const o = []; let cur = "", q = false; for (const ch of l) { if (ch === '"') q = !q; else if (ch === "," && !q) { o.push(cur); cur = ""; } else cur += ch; } o.push(cur); return o; };
const R = ls.map((l) => { const v = parse(l), o = {}; cols.forEach((c, i) => (o[c] = v[i] === "" ? null : isNaN(+v[i]) ? v[i] : +v[i])); return o; });
const by = (iso, y) => R.find((r) => r.iso3 === iso && r.year === y);
const latest = (r0) => R.filter((r) => r.iso3 === r0).sort((a, b) => b.year - a.year).find((r) => r.rate_total != null);
console.log("rows", R.length, "countries", new Set(R.map((r) => r.iso3)).size, "years", Math.min(...R.map((r) => r.year)), Math.max(...R.map((r) => r.year)));
for (const y of [2003, 2010, 2015, 2019, 2022, 2023, 2024]) console.log("year", y, "countries with total rate", R.filter((r) => r.year === y && r.rate_total != null).length);
// latest figure per country
const L = [...new Set(R.map((r) => r.iso3))].map(latest).filter(Boolean);
const sorted = [...L].sort((a, b) => b.rate_total - a.rate_total);
console.log("highest latest:", sorted.slice(0, 8).map((r) => `${r.country} ${r.year} ${r.rate_total.toFixed(1)}`).join("; "));
console.log("lowest latest:", sorted.slice(-8).map((r) => `${r.country} ${r.year} ${r.rate_total.toFixed(2)}`).join("; "));
const med = (a) => { a = [...a].sort((x, y) => x - y); return a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2; };
console.log("median latest rate", med(L.map((r) => r.rate_total)).toFixed(2), "n", L.length, "share of latest years >= 2020", L.filter((r) => r.year >= 2020).length);
for (const [iso, ys] of [["SLV", [2015, 2016, 2019, 2022, 2023, 2024]], ["USA", [2003, 2010, 2014, 2019, 2020, 2021, 2022, 2023, 2024]], ["JPN", [2003, 2023]], ["NZL", [2018, 2022, 2023, 2024]], ["ZAF", [2003, 2010, 2015, 2019, 2020, 2021, 2022, 2023]], ["JAM", [2003, 2005, 2007, 2018, 2022, 2023]], ["HND", [2011, 2012, 2019, 2022, 2023, 2024]], ["GBR_E_W", [2003, 2023, 2024]], ["COL", [2003, 2010, 2015, 2022, 2023, 2024]], ["MEX", [2003, 2011, 2018, 2023, 2024]], ["ECU", [2015, 2022, 2023, 2024]], ["VEN", [2012, 2016, 2019, 2021]], ["BRA", [2003, 2017, 2022, 2023, 2024]], ["CAN", [2003, 2023]], ["DEU", [2003, 2023]], ["FRA", [2003, 2023]]])
  console.log(iso, ys.map((y) => { const r = by(iso, y); return `${y}:${r && r.rate_total != null ? r.rate_total.toFixed(2) + "/" + r.victims_total : "-"}`; }).join("  "));
// sex: share of victims male, latest year per country with both
const latestSex = (iso) => R.filter((r) => r.iso3 === iso && r.victims_male != null && r.victims_female != null && r.rate_male > 0 && r.rate_female > 0).sort((x, y) => y.year - x.year)[0];
const both = [...new Set(R.map((r) => r.iso3))].map(latestSex).filter((r) => r); // each country's latest year with counts and nonzero rates for both sexes
const M = both.reduce((a, r) => a + r.victims_male, 0), F = both.reduce((a, r) => a + r.victims_female, 0);
console.log("male share of victims (latest per country, both sexes present):", (100 * M / (M + F)).toFixed(1), "n", both.length, "male victims", M, "female", F);
const ratio = both.filter((r) => r.rate_female > 0 && r.rate_male != null).map((r) => r.rate_male / r.rate_female);
console.log("median male/female rate ratio", med(ratio).toFixed(2));
console.log("countries where male share >= 80%:", both.filter((r) => r.victims_male / (r.victims_male + r.victims_female) >= 0.8).length, "of", both.length);
console.log("sum of victims in latest-year rows", L.reduce((a, r) => a + (r.victims_total ?? 0), 0));
console.log("rate>=10 count in latest", L.filter((r) => r.rate_total >= 10).length, "rate<1", L.filter((r) => r.rate_total < 1).length);
// --- extra checks for the README ---
const top = (y, n = 5) => R.filter((r) => r.year === y && r.rate_total != null).sort((a, b) => b.rate_total - a.rate_total).slice(0, n).map((r) => `${r.country} ${r.rate_total.toFixed(1)}`).join("; ");
console.log("top 2015:", top(2015)); console.log("top 2024:", top(2024)); console.log("top 2023:", top(2023));
const nonint = R.filter((r) => [r.victims_total, r.victims_female, r.victims_male].some((v) => v != null && !Number.isInteger(v)));
console.log("rows with non-integer counts:", nonint.length, nonint.slice(0, 3).map((r) => `${r.country} ${r.year} ${r.victims_total}`).join("; "));
const recent = L.filter((r) => r.year >= 2020);
console.log("n recent(2020+)", recent.length, "median", med(recent.map((r) => r.rate_total)).toFixed(2), ">=10:", recent.filter((r) => r.rate_total >= 10).length, "<1:", recent.filter((r) => r.rate_total < 1).length);
console.log("Americas share of high:", recent.filter((r) => r.rate_total >= 20).map((r) => `${r.country} ${r.year} ${r.rate_total.toFixed(1)}`).join("; "));
const slv = R.filter((r) => r.iso3 === "SLV").map((r) => `${r.year}:${r.rate_total?.toFixed(1)}`).join(" "); console.log("SLV", slv);
const usa = R.filter((r) => r.iso3 === "USA").map((r) => `${r.year}:${r.rate_total?.toFixed(2)}`).join(" "); console.log("USA", usa);
// --- numbers quoted in the README / views ---
const g = (iso, y, c = "rate_total") => by(iso, y)?.[c];
console.log("ECU 2018", g("ECU", 2018), "2023", g("ECU", 2023), "ratio", (g("ECU", 2023) / g("ECU", 2018)).toFixed(1));
console.log("SLV 2015/2024 ratio", (g("SLV", 2015) / g("SLV", 2024)).toFixed(0), "victims", g("SLV", 2015, "victims_total"), g("SLV", 2024, "victims_total"));
console.log("HND 2011->2024", g("HND", 2011), g("HND", 2024), "x", (g("HND", 2011) / g("HND", 2024)).toFixed(1));
console.log("USA 2023 vs CAN/DEU/FRA/JPN/E&W:", ["CAN", "DEU", "FRA", "JPN", "GBR_E_W"].map((i) => `${i} ${g(i, 2023).toFixed(2)} x${(g("USA", 2023) / g(i, 2023)).toFixed(1)}`).join("; "));
console.log("USA victims 2021", g("USA", 2021, "victims_total"), "2014", g("USA", 2014, "victims_total"), "2023", g("USA", 2023, "victims_total"));
console.log("ZAF 2023 victims", g("ZAF", 2023, "victims_total"), "MEX 2024", g("MEX", 2024, "victims_total"), "BRA 2024", g("BRA", 2024, "victims_total"));
console.log("2024 coverage", R.filter((r) => r.year === 2024 && r.rate_total != null).length, "2024 rows", R.filter((r) => r.year === 2024).length);
console.log("male/female US 2023", g("USA", 2023, "rate_male"), g("USA", 2023, "rate_female"), "ZAF", g("ZAF", 2023, "rate_male"), g("ZAF", 2023, "rate_female"));
console.log("sex coverage: rows with both-sex counts", R.filter((r) => r.victims_male != null && r.victims_female != null).length);
console.log("female share of victims in latest per country (both sexes):", (100 * F / (M + F)).toFixed(1));
