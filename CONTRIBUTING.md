# Contributing to the Waterloo Mafia List

Use [the issue forms](https://github.com/jrodgers/waterloomafialist/issues/new/choose) for additions, founder or program links, corrections and removals. Include a public source for additions and corrections. Founders can request removal without a source. Issues and PRs are public. Never submit sensitive details, contact information, applications or guest lists.

## Propose one company change

Fork the repository. Add one JSON file at `proposals/<company-id>.json` on a new branch. Use the exact existing ID for corrections. Submit a pull request against main. Leave the generated files unchanged. Use a public HTTPS source without query parameters and verify it supports the claim. Include only facts you can share under CC BY 4.0.

For a correction, use the exact old value, including an empty string or null. Supported fields are `description`, `website`, `founding_year`, `hq_city`, `hq_region` and `hq_country`.

```json
{"action":"correct","id":"company-id","field":"hq_city","before":"","value":"Waterloo","source":"https://your-company.ca/about"}
```

For a new company with a documented local operation, choose a unique lowercase ID and give the evidence for its Waterloo Region connection. Use an issue for founder-only or program-only connections.

```json
{"action":"add","id":"company-id","name":"Company name","website":"https://your-company.ca/","connection":"The company operates in Kitchener.","source":"https://your-company.ca/about"}
```

## How review works

Automated checks validate format, privacy patterns, duplicate IDs, names and website domains, and the source URL format. A maintainer checks the source itself and the Waterloo connection. An edit requires new approval. Accepted changes enter the reviewed research record and are published by automation. The maintainer closes the PR after publication. Public PRs never merge directly into the generated list.

## Submit a founder-connected company

Use the Add a company issue form. One founder who attended the University of Waterloo, Wilfrid Laurier University or Conestoga College, or lived in Waterloo Region, is enough. The company can operate anywhere. Include the exact company name, website, founder names and public evidence for the connection. Cite a source for each funding round, including the currency. Omit personal profile links and contact details.

The daily import checks new additions against the Dominion List and independently researched records. Verified matches can publish automatically. Missing evidence, ambiguous matches and conflicts stay open for research. Editing the issue triggers a new evidence check.
