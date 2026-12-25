# The Waterloo Mafia List

A research dataset of companies connected to Waterloo through a founder, local operations, leadership or a program. A founder may have studied, taught or conducted research at a local institution. A company may have started, built a product or gone through incubation in the region. Its headquarters can be anywhere.

[Companies](data/companies.json) · [Programs](data/programs.json) · [Version and sources](data/metadata.json) · [Releases](https://github.com/jrodgers/waterloomafialist/releases)

## Read the list

The December 25, 2026 snapshot covers 2,034 companies and ventures, 630 funding rounds and 1,854 links to 29 programs and communities. Company details, including funding and location, can be incomplete. [Suggest a correction](#corrections-and-removal).

The website and CSV export use the same company records. The directory includes only programs with a documented company or founder link. We keep unlinked programs separately for research. The optional `events` and `portfolios` arrays distinguish historical listings and investments from program participation.

```python
import json
from pathlib import Path

companies = json.loads(Path("data/companies.json").read_text())
for company in companies:
    for round_ in company["funding_rounds"]:
        print(company["name"], round_["date"], round_["amount_usd"], round_["source_urls"])
```

We use public company and program pages, university announcements, news reporting and other linked research. Company evidence is in `metadata.sources`. Funding rounds and public program links carry `source_urls`. Read the sources before relying on a figure. Reported totals can include financing outside the rounds shown.

Of 229 Builders Club links, 21 have public citations and 208 come from [company-only organizer records](data/organizer-affiliations.json). These latter links have `source` set to `Organizer records` and empty `source_urls`. For 166 companies, this is the only evidence. Those records contain a name, ID and affiliation, with other details left blank. A link does not identify any individual as a member. Public sources can also document demos and guest speakers.

## Coverage and attribution

This edition includes companies at different levels of documentation. We considered each Waterloo connection separately from the amount of information available about the company. We exclude private applications, guest lists and individual membership records. We include ventures named in public accelerator directories and historical demo schedules, even when the program is the only available source. A source may document only part of a record. Some older links may have moved.

| Waterloo connection | What it means |
| --- | --- |
| `founder` | A founder has a documented local tie, including study at the University of Waterloo, Wilfrid Laurier University or Conestoga College. Waterloo Region residency also qualifies. |
| `place` | The company started, operated or developed a product in the region. |
| `program` | A local program or community links to the company or a founder. This can include remote teams. |
| `event` | A historical event schedule lists the venture. |
| `leadership` | A current CEO leads the company from Waterloo Region, or a company leader has mentored Waterloo founders. |

1,098 entries have only a program connection. To filter for founders or local operations, use `[c for c in companies if set(c["waterloo_ties"]) & {"founder", "place"}]`. Program participation does not imply investment. The [directory](data/programs.json) gives program details.

### Founder coverage

Of 2,034 ventures, 1,099 have at least one named founder. The 1,976 founder entries count company relationships. One person can start several ventures. A blank list means we have no confirmed names in this edition. A populated list can still be incomplete.

| Source group | With a named founder | Total ventures |
| --- | ---: | ---: |
| Velocity directory and archives | 485 | 700 |
| Accelerator Centre roster | 227 | 634 |
| StartupCampWaterloo schedules | 13 | 41 |

The groups overlap. The [people index](data/people-index.json) links 606 founder credits to specific public sources. For earlier credits, consult the company’s `metadata.sources`. Sources include archived Velocity profiles, Accelerator Centre interviews, public company team pages and the [Waterloo Mathematics founder directory](https://uwaterloo.ca/math/entrepreneurship-and-innovation/startups-and-founders).

The index also records one project creator credit and 19 proposed presenter credits. Only explicit founder or co-founder evidence qualifies for `founders`. A demo proposal records the person named on the schedule. For example, William Spaetzel [described creating CastRoller](https://www.marketingovercoffee.com/2007/06/27/businessweek/) and appeared on two demo lists. These credits do not establish that he founded an incorporated company.

### Accelerator Centre and StartupCampWaterloo

The [Accelerator Centre index](data/accelerator-centre-index.json) preserves the names and sections of all 650 listings from the [public roster](https://www.acceleratorcentre.com/our-startups/). There are 166 current listings and 484 alumni listings. Some teams appear twice or under different names. We matched them to 634 IDs, including 86 in the Velocity index. Four other companies have historical Accelerator Centre links outside this roster. Use the company ID to count a venture only once across sources.

For 387 entries the roster is the only source. We mark these as `program` and leave information such as headquarters, funding and incorporation dates blank. “Current” and “alumni” refer to the roster sections when collected. Neither establishes operating status.

The [StartupCampWaterloo index](data/startupcamp-index.json) covers 42 scheduled pitches, launches and proposed demos from 41 ventures. CastRoller appears in two years. The [2007 wiki](https://web.archive.org/web/20080622191940/http://barcamp.org/StartupCampWaterloo1) and [2009 wiki](https://web.archive.org/web/20240311173638/http://barcamp.org/w/page/405053/StartupCampWaterloo5) accepted proposals. The [2010 organizer announcement](https://web.archive.org/web/20110207165058/http://startupcampwaterloo.org/) listed one-minute and ten-minute pitches. A listing does not confirm that the presentation took place or that a project incorporated. We excluded attendees, sponsors, unnamed ideas and tentative third-party demonstrations.

The [sixth](https://web.archive.org/web/20240311173641/http://barcamp.org/w/page/405054/StartupCampWaterloo6), [seventh](https://web.archive.org/web/20240311173641/http://barcamp.org/w/page/23916455/StartupCampWaterloo7) and [eighth](https://web.archive.org/web/20240311173638/http://barcamp.org/w/page/27363753/StartupCampWaterloo8) wiki pages invited pitches on a whiteboard and yielded no named demo ventures. We lack a verified roster for the ninth event. The event index preserves historical names such as Allerta (Pebble) and AideRSS (PostRank).

### Velocity coverage

The [Velocity index](data/velocity-index.json) connects 700 company IDs to the names and links we found on Velocity pages. The [current directory](https://www.velocityincubator.com/companies) contains 653 profiles representing 632 ventures after matching duplicate listings and aliases. Archived pages add 68 ventures missing from that directory. Other Velocity relationships documented in news articles may appear only in the main list.

We used public rosters and company pages preserved by the Internet Archive, including the [2012 Garage](https://web.archive.org/web/20121005145749/http://velocity.uwaterloo.ca/garage/startups-garage), [2018 directory](https://web.archive.org/web/20180113180155/http://velocity.uwaterloo.ca/companies) and [2024 directory](https://web.archive.org/web/20241011202633/https://velocityincubator.com/company/). The index gives a sample capture for each archived name. To review a rename, look up the company ID and compare the names in `profiles` and `archives`. We used evidence such as shared founders, domains, products and explicit rename notices. Matches can be corrected, and gaps in the snapshots remain.

Velocity listed early projects as well as established companies. A listing documents participation. It does not establish incorporation, current operations or headquarters. Years from profiles record when a team joined Velocity. Founder names alone do not establish a university affiliation. Historical websites can change ownership.

### Using this with The Dominion List

This edition adapts 253 records from [The Dominion List v1.5.3 by Antoine Nivard](https://github.com/antoinenivard/dominionlist/tree/e96a0cc7298775dae526a79ec96b976b73a8d470), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). We selected founders with University of Waterloo or Wilfrid Laurier University affiliations, combined overlapping company records, standardized investor names using the [original alias map](data/investor-alias-map.json), and added local program and research links. We omitted logos, biographies, personal social links, editorial notes and financial events without suitable evidence.

To combine the two lists, join `metadata.dominion_id` here to `id` in the pinned [upstream data](https://github.com/antoinenivard/dominionlist/blob/e96a0cc7298775dae526a79ec96b976b73a8d470/data/companies.json). Do this before counting companies or summing capital. Our own IDs persist across editions. The [redirect file](data/redirects.json) maps retired IDs to surviving IDs after merges.

- Dates preserve the available precision, including `YYYY` and `YYYY-MM`. Empty strings, empty arrays and nulls indicate missing or unclassified information. An active company with unknown ownership has a blank status.
- Amounts are in USD. This edition includes 44 reported round valuations and two acquisition values. Only figures with a supporting link appear in `valuation_usd` and `value_usd`. Reported amounts may be approximate. Check the linked announcement for transaction terms and timing.
- Company descriptions are original summaries where available. A blank description leaves the linked source as the starting point for research.

## Corrections and removal

[Correct a company](https://github.com/jrodgers/waterloomafialist/issues/new?template=correct.yml) · [Add a company](https://github.com/jrodgers/waterloomafialist/issues/new?template=add.yml) · [Take mine down](https://github.com/jrodgers/waterloomafialist/issues/new?template=remove.yml)

For additions and corrections, include a public source URL. A maintainer reviews each request, updates the research record and includes the issue link with accepted changes. Founders can request removal of an entry or an individual value without supplying a source. Please keep private information out of issues.

The data files are generated. A pull request can illustrate a correction. We close it when the next export carries the change, since a direct edit would be overwritten. Send corrections to Dominion entries [upstream](https://github.com/antoinenivard/dominionlist/issues).

## Cite this edition

> Waterloo Mafia. *The Waterloo Mafia List*, version 0.4.10, December 25, 2026. https://github.com/jrodgers/waterloomafialist. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

For records with a Dominion ID and for the alias map, also credit Antoine Nivard, [The Dominion List v1.5.3](https://github.com/antoinenivard/dominionlist/tree/e96a0cc7298775dae526a79ec96b976b73a8d470), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), adapted by Waterloo Mafia. Indicate changes when redistributing it. The [data license](LICENSE-DATA) covers our data. The [MIT license](LICENSE) covers the scripts. Linked sites retain their own terms.

## Research updates

Reviewed company data is published automatically from a private research repository. Use the issue forms above to suggest corrections. Never include personal contact details or confidential information.

## Check a checkout

Run `npm ci` and `npm test` with Node 22 or later. Run `python3 scripts/export_csv.py > companies.csv` for one row per company with nested data encoded as JSON cells.
