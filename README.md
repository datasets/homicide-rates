El Salvador's homicide rate fell from 108 per 100,000 people in 2015, the highest of any reporting country, to about 3 in 2024, below the US rate of about 6. This dataset holds the United Nations Office on Drugs and Crime (UNODC) figures for intentional homicide victims by country and year: counts, rates per 100,000 people, and the split by sex, for about 200 countries and territories from 2003 to 2024.

## What stands out

- **A typical country has about 2.4 victims per 100,000 people a year.** That is the median of the 146 countries whose latest figure is from 2020 or later. In 32 of them the rate is 10 or more; in 45 it is below 1.
- **Latin America and the Caribbean carry the top rates.** In 2024 the highest were Turks and Caicos (103), Haiti (64), Saint Kitts and Nevis (60) and Saint Vincent and the Grenadines (51). Among bigger countries, examples are South Africa (40), Ecuador (39), Mexico (26) and Colombia (24).
- **Some rates have moved enormously.** El Salvador fell 33-fold, from 6,656 victims in 2015 to 209 in 2024. Honduras fell from 83 in 2011 to 24 in 2024. Ecuador went the other way: from 5.8 in 2018 to 46 in 2023, about eight times its 2018 level.
- **The US rate is nearly three times Canada's and six times Germany's.** The US rate was 4.4 in 2014, 6.8 in 2021 (23,062 victims) and 5.8 in 2023. In 2023 Canada had 2.0, France 1.3, Germany 0.9, England and Wales 0.9 and Japan 0.2 (the US is 25 times Japan).
- **About four in five victims are men.** Taking each country's latest year with counts and nonzero rates for both sexes (153 countries), 82% of victims were men, and the male rate is a median 3.6 times the female rate.
- **Coverage thins at the end.** UNODC has 2024 figures for 95 countries, against 165 for 2008, so the newest year is incomplete and the countries in it are not a random sample.

## Stories from this data

- [Is America safer than it used to be?](https://datahub.io/blog/america-safer): In 29 of the 33 years Gallup has asked, most Americans said crime was rising. Police records, the murder count and the government's survey of victims tell a different story.

## Data

One row per country and year, from UNODC's Data Portal report "Victims of intentional homicide" (the totals rows: all ages, all situations), retrieved 2026-12-04 through UNODC's open API. Two tables in `data/`:

- `victims-by-country-year`: `homicide-rates.csv`, 3,093 rows, 204 countries and territories, 2003 to 2024. Columns: `country`, `iso3`, `year`, then counts and rates per 100,000 for both sexes (`victims_total`, `rate_total`), women (`victims_female`, `rate_female`) and men (`victims_male`, `rate_male`), and `source`, UNODC's own code for where the figure came from (national statistics office, police, health data, the UN Survey of Crime Trends and so on). 3,005 rows have a total rate (203 countries); 2,322 have rates by sex (163 countries). Blank means UNODC has no figure. Female and male rates use the female and male populations; the total rate uses everyone.
- `countries.csv`: 204 rows, UNODC's region and subregion for each.

Example: the US 2021 row is `United States of America,USA,2021,23062,6.78...`. The United Kingdom has no whole-country row: UNODC reports England and Wales (`GBR_E_W`), Scotland (`GBR_S`) and Northern Ireland (`GBR_NI`) separately, and Iraq as Central Iraq and the Kurdistan Region.

## Caveats

- **Definitions are UNODC's, but recording differs.** Intentional homicide is "unlawful death inflicted upon a person with the intent to cause death or serious injury" (ICCS 0101), applied to police, justice or health records that countries keep in different ways. Counts from police records and from health or death registers can differ for the same country; `source` says which is used.
- **Not every country reports every year.** The number of countries with a total rate ranges from 95 (2024) to 165 (2008). Gaps are blank, not zero. Comparing "the world" across years from these rows mixes different sets of countries; UNODC's own regional and global estimates fill gaps by imputation and are not in this dataset.
- **Small places have wild rates.** A handful of homicides in a place of tens of thousands of people moves the rate a long way (Turks and Caicos, 103 in 2024). Look at the count next to the rate.
- **Some figures are contested.** Most of El Salvador's fall came before 2022. The last part, from 17 per 100,000 in 2021 to 3 in 2024, coincides with a state of emergency declared in March 2022 and mass arrests, and human rights groups have questioned whether all deaths are counted as homicide. UNODC publishes the figure the country reports.
- **Revisions.** UNODC revises earlier years when countries resubmit; so figures may differ from older UNODC publications. A few counts are estimates with decimals.
- **What counts.** Under the ICCS definition UNODC includes killings by terrorist groups and unlawful killings by police; deaths in armed conflict are classified separately. See UNODC's metadata for the details.

## Source and licence

United Nations Office on Drugs and Crime (UNODC), [Data Portal: Victims of intentional homicide](https://data.unodc.org/datareport/hom-victim), via its [open API](https://data.unodc.org/api/dataset/v1/reports/hom-victim/data). Metadata and definitions: [UNODC metadata (PDF)](https://data.unodc.org/sites/dataportal.unodc.org/files/2026-07/metadata_intentional_homicide.pdf), last updated 12 July 2026; population from the UN's World Population Prospects 2024. A tidy reshaping of UNODC's report by DataHub; not an official UNODC product. Please credit "UNODC, Data Portal, Victims of intentional homicide".

**UNODC's terms apply to this data; it is not openly licensed.** The Data Portal's footer points to the UNODC and United Nations [Terms of Use](https://www.unodc.org/unodc/legal.html) (archived in `archive/`, retrieved 2026-12-04). Verbatim, from paragraph (a):

> The United Nations grants permission to Users to visit the Site and to download and copy the information, documents and materials (collectively, "Materials") from the Site for the User's personal, non-commercial use, without any right to resell or redistribute them or to compile or create derivative works therefrom, subject to the terms and conditions outlined below, and also subject to more specific restrictions that may apply to specific Material within this Site.

The same notice says: "The information presented herein is for informative purposes only", and the materials are provided "as is" without warranty.

In practice: use the data for personal, non-commercial purposes and cite UNODC. The terms say users have no right to resell or redistribute the materials or to make derivative works. DataHub has not obtained a separate licence from UNODC to republish it, republishes this reshaping of the report as a reference compilation, and takes no position on rights beyond UNODC's terms. If you need to reuse the data commercially or redistribute it, get UNODC's permission (unodc-stats@un.org).

## Upkeep

UNODC adds a year about once a year and may revise earlier years. A GitHub Actions job (`update.yml`) re-fetches the report from the open API on the 9th of each month and rebuilds the tables. When the data changed, it commits the rebuilt data to the main branch and opens an issue, so that the figures above and in the chart descriptions are updated and checked too. The job fails, and publishes nothing, if the API does not return the whole report or the report's shape changes. The chart titles and descriptions in `datapackage.json` are hand-written, so update them on each refresh.
