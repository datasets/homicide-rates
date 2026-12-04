# Fact check: homicide-rates

Claims to check: README lede and "What stands out" and "Data" counts, the two `views` in datapackage.json (titles, descriptions, chart labels), the `description`, the licence quote against UNODC's terms page. Source: UNODC Data Portal API, retrieved 2026-12-04, archived in `archive/` with three UNODC pages.

Recompute every number from the CSVs (Node 18+, no dependencies):

```sh
node scripts/recompute.mjs
```

and the build from the archived JSON: `node scripts/build.mjs` (must leave `data/` unchanged: `git diff --stat data/` after a commit).

Independent cross-check (not through our reader): in `archive/unodc-hom-victim.json` the row `iso3_code` SLV, `year` 2015, `sex` Total, `unitofmeasurement` "Rate per 100,000 population" has `value` 107.64 and the Counts row 6,656; SLV 2024 is 3.3 and 209; USA 2021 is 6.78 and 23,062. The live API (`https://data.unodc.org/api/dataset/v1/reports/hom-victim/data?country=El%20Salvador&year_start=2015&year_end=2015&indicator=Victims%20of%20intentional%20homicide&dimension=Total&age=Total`) should agree unless UNODC has revised.

Claims not in the data (check against a source): El Salvador state of emergency from March 2022; the ICCS definition quote against UNODC's metadata PDF (https://data.unodc.org/sites/dataportal.unodc.org/files/2026-07/metadata_intentional_homicide.pdf).
