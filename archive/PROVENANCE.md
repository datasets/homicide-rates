# Provenance

Retrieved 2026-12-04 by `scripts/fetch.mjs`. No key or login is needed. Every request sends `User-Agent: datahub-commons-refresh/1.0 (+https://github.com/datasets; hello@datahub.io)`. UNODC's terms of use were read before the data was downloaded (see Licence).

## What was fetched

| File here | Source URL | Notes |
|---|---|---|
| `unodc-hom-victim.json` | https://data.unodc.org/api/dataset/v1/reports/hom-victim/data?indicator=Victims%20of%20intentional%20homicide&dimension=Total&category=Total&age=Total&limit=10000 | UNODC Data Portal, report "Victims of intentional homicide", the Total/Total/Total rows (all ages; no breakdown by mechanism, relationship or context), counts and rate per 100,000, sexes Total, Female, Male. 15,345 observations in two API pages (`meta.total` 15,345), kept as UNODC returns them (rows with `iso3_code`, `country`, `region`, `subregion`, `sex`, `year`, `unitofmeasurement`, `value`, `source`). |
| `unodc-portal-page.html` | https://data.unodc.org/datareport/hom-victim | The report page (filters, download links, link to the API, metadata and Terms and Conditions). |
| `unodc-api-page.html` | https://data.unodc.org/api/dataset/reports/hom-victim | UNODC's API documentation for the report ("Read-only, no key needed"). |
| `unodc-terms-of-use.html` | https://www.unodc.org/unodc/legal.html | UNODC Legal Notice / Terms of Use, the page the Data Portal footer links as "Terms and Conditions". |

`sources.json` records each URL, size, sha256 and retrieval date. The three web pages have their `<script>` blocks emptied (analytics id, Drupal configuration hashes; no API keys or tokens were found). Only the data is required in a refresh job; if UNODC refuses the page requests the archived copies are kept.

Why this route: UNODC's own site offers an open API and CSV/Excel downloads behind the report page (the old `dataunodc.un.org/.../*.xlsx` links return an HTML page). The World Bank republication (indicator VC.IHR.PSRC.P5) was not used: this is UNODC's own data, which also has the counts and the sex split.

## What the build does

`scripts/build.mjs` pivots the API rows to one row per country and year (`data/homicide-rates.csv`): counts and rates for Total, Female and Male become columns. `source` is UNODC's source code on the total-sex counts figure (else the first figure present in the row; UNODC gives each figure its own code and the codes can differ across the cells of one row). `data/countries.csv` lists each code's region and subregion. Values are written as UNODC gives them, rounded to 6 decimals.

Checks (the build stops if any fails): every row is Victims / Total / Total / Total; sex and unit are the known ones; ISO codes well formed; no duplicate cell; no negative or missing value; years 2003 or later; latest year at least 2024 (`MIN_LAST_YEAR`). On 2026-12-04 all checks passed.

## Licence

The [UN Terms of Use](https://www.unodc.org/unodc/legal.html) (UNODC Legal Notice), archived in `unodc-terms-of-use.html`. The Data Portal says nothing more specific about reuse of this report. Paragraph (a), verbatim from the archived page (retrieved 2026-12-04):

> The United Nations grants permission to Users to visit the Site and to download and copy the information, documents and materials (collectively, "Materials") from the Site for the User's personal, non-commercial use, without any right to resell or redistribute them or to compile or create derivative works therefrom, subject to the terms and conditions outlined below, and also subject to more specific restrictions that may apply to specific Material within this Site.

Rufus OKed semi-closed sources on 2026-12-04 (Factory `raw/2026-12-04-closed-sources-ok.md`): terms recorded verbatim, dataset published under them. Not openly licensed; the DataPressr open-licence allowlist flags it as a warning by design.
