const Ajv = require("ajv");
const assert = require("node:assert/strict");
const ajv = new Ajv({ strictTypes: false, strictRequired: false });
require("ajv-formats")(ajv);
const companies = require("../data/companies.json");
const programs = require("../data/programs.json");
const redirects = require("../data/redirects.json");
const validate = ajv.compile(require("../companies.schema.json"));
assert(validate(companies), ajv.errorsText(validate.errors));
assert(
  ajv.validate(require("../programs.schema.json"), programs),
  ajv.errorsText(),
);
const ids = companies.map((c) => c.id);
assert.deepEqual(ids, [...new Set(ids)].sort());
for (const [old, id] of Object.entries(redirects))
  assert(!ids.includes(old) && ids.includes(id));
const roster = require("../data/organizer-affiliations.json");
const organizerIds = [];
for (const p of programs) {
  assert(
    companies.some((c) => c.programs.some((l) => l.program === p.name)),
    p.name,
  );
  if (p.name === "Builders Club") {
    assert.equal(p.kind, "community");
    assert.deepEqual(p.hosts, []);
    continue;
  }
  assert(!/builders['’]?\s*club/i.test([p.name, ...p.hosts].join(" ")));
}
for (const c of companies) {
  if (!c.metadata.sources.length) {
    assert.deepEqual(c.waterloo_ties, ["program"]);
    assert.equal(c.programs.length, 1);
    assert.deepEqual(c.metadata, { sources: [] });
    for (const [key, value] of Object.entries(c)) {
      if (["id", "name", "programs", "waterloo_ties", "metadata"].includes(key))
        continue;
      assert(
        value === null ||
          value === "" ||
          (Array.isArray(value) && !value.length),
        c.id + " " + key,
      );
    }
  }
  for (const l of c.programs) {
    assert(programs.some((p) => p.name === l.program));
    if (l.source) organizerIds.push(c.id);
  }
}
assert.deepEqual(roster, { "Builders Club": organizerIds });
assert.equal(new Set(organizerIds).size, organizerIds.length);
const affiliation = structuredClone(
  companies.find((c) => c.programs.some((p) => p.source)),
);
affiliation.metadata = { sources: [] };
const organizer = affiliation.programs.find((p) => p.source);
for (const fields of [
  { cohorts: ["private"] },
  { program: "Other" },
  { relationship: "private" },
  { source: undefined },
])
  assert(
    !validate([{ ...affiliation, programs: [{ ...organizer, ...fields }] }]),
  );
assert(!validate([{ ...affiliation, programs: [] }]));

const fixture = structuredClone(companies.find((c) => c.funding_rounds.length));
const round = fixture.funding_rounds[0];
round.valuation_usd = 1;
assert(validate([fixture]));
assert(!validate([{ ...fixture, notes: "private" }]));
assert(
  !validate([
    {
      ...fixture,
      exit: {
        kind: "ipo",
        acquirer: "",
        date: "",
        value_usd: 1,
        source_urls: [],
      },
    },
  ]),
);
round.source_urls = [];
assert(!validate([fixture]));
console.log(
  companies.length,
  "companies and",
  programs.length,
  "programs passed",
);

const { dominion } = require("../data/metadata.json");
const upstream = new Set();
const registry = new Set();
for (const c of companies) {
  const name = c.name.trim().toLowerCase();
  assert(!registry.has(name), "Duplicate company " + name);
  registry.add(name);
  const id = c.metadata.dominion_id;
  if (id) {
    assert(!upstream.has(id), "Repeated Dominion ID " + id);
    upstream.add(id);
    assert(
      c.metadata.sources.includes(
        "https://github.com/antoinenivard/dominionlist/blob/" +
          dominion.revision +
          "/data/companies.json",
      ),
    );
    assert(
      c.founders.some((f) =>
        /University of Waterloo|Wilfrid Laurier University/.test(
          f.waterloo_institution,
        ),
      ),
    );
  }
  if (c.waterloo_ties.includes("program")) assert(c.programs.length > 0);
  for (const link of [
    ...c.metadata.sources,
    ...c.funding_rounds.flatMap((r) => r.source_urls),
    ...c.programs.flatMap((p) => p.source_urls),
    ...(c.exit?.source_urls ?? []),
  ]) {
    const url = new URL(link);
    assert(
      !url.username &&
        !url.password &&
        !/(^|\.)(localhost|airtable\.com|linkedin\.com|slack\.com|app\.buildersclub\.ca)$/.test(
          url.hostname,
        ),
    );
  }
}
assert.equal(upstream.size, dominion.companies);
console.log(upstream.size, "distinct Dominion IDs matched");

const index = require("../data/velocity-index.json");
const { velocity } = require("../data/metadata.json");
const byId = new Map(companies.map((c) => [c.id, c]));
const profileUrls = new Set();
const indexIds = index.map((row) => row.id);
assert.deepEqual(indexIds, [...new Set(indexIds)].sort());
for (const { id, profiles, archives } of index) {
  const company = byId.get(id);
  const program = company?.programs.find(
    (p) => p.program === "Velocity (U of Waterloo)",
  );
  assert(program && profiles.length + archives.length > 0, id);
  for (const { name, url } of [...profiles, ...archives]) {
    assert(name.trim() && company.metadata.sources.includes(url), id);
    assert(program.source_urls.includes(url), id);
  }
  for (const { url } of profiles) {
    assert.match(
      url,
      /^https:\/\/www\.velocityincubator\.com\/company\/[^/?#]+$/,
    );
    assert(!profileUrls.has(url), url);
    profileUrls.add(url);
  }
  for (const { url } of archives) {
    assert.match(
      url,
      /^https:\/\/web\.archive\.org\/web\/\d{14}\/https?:\/\/(?:velocity\.uwaterloo\.ca|(?:www\.)?velocityincubator\.com)\//,
    );
  }
}
assert.equal(profileUrls.size, velocity.profiles);
assert.equal(
  index.filter((x) => x.profiles.length).length,
  velocity.current_directory,
);
assert.equal(index.length, velocity.current_directory + velocity.archive_only);
console.log(
  index.length,
  "Velocity records matched to current or archived pages",
);

const acIndex = require("../data/accelerator-centre-index.json");
const events = require("../data/startupcamp-index.json");
const {
  accelerator_centre: ac,
  startupcamp,
} = require("../data/metadata.json");
const acIds = new Set(acIndex.map((entry) => entry.id));
const velocityIds = new Set(indexIds);
assert.equal(acIndex.length, ac.listings);
assert.equal(acIds.size, ac.companies);
assert.equal(
  [...acIds].filter((id) => velocityIds.has(id)).length,
  ac.velocity_overlap,
);

function checkSource(id, program, url) {
  const company = byId.get(id);
  assert(company?.metadata.sources.includes(url), id);
  const link = company.programs.find((p) => p.program === program);
  assert(link?.source_urls.includes(url), id);
  return link;
}

for (const { id, name, section } of acIndex) {
  assert(name.trim() && ["current", "alumni"].includes(section), id);
  checkSource(id, "Accelerator Centre", ac.url);
}
for (const c of companies) {
  if (c.metadata.sources.includes(ac.url) && c.metadata.sources.length === 1) {
    assert(acIds.has(c.id), c.id);
    assert.deepEqual(c.waterloo_ties, ["program"]);
  }
}

assert.equal(events.length, startupcamp.listings);
assert.equal(new Set(events.map((e) => e.id)).size, startupcamp.ventures);
const schedule = new Set();
for (const { id, name, date, role, url } of events) {
  assert(name.trim() && role.trim(), id);
  assert.match(date, /^\d{4}-\d\d-\d\d$/);
  assert.match(
    url,
    /^https:\/\/web\.archive\.org\/web\/\d{14}\/https?:\/\/(barcamp\.org|startupcampwaterloo\.org)\//,
  );
  assert(!schedule.has(id + date), id);
  schedule.add(id + date);
  assert(byId.get(id)?.metadata.sources.includes(url), id);
}
for (const c of companies) {
  const expected = events
    .filter((e) => e.id === c.id)
    .map((e) => ({ event: "StartupCampWaterloo", ...e }));
  assert.deepEqual(c.events ?? [], expected, c.id);
  assert.equal(c.waterloo_ties.includes("event"), expected.length > 0, c.id);
}
console.log(
  acIds.size,
  "Accelerator Centre ventures and",
  events.length,
  "StartupCamp listings matched",
);

const people = require("../data/people-index.json");
const { founders } = require("../data/metadata.json");
const credits = new Set();
for (const { id, name, role, url, date } of people) {
  const company = byId.get(id);
  assert(company?.metadata.sources.includes(url), id);
  assert(name.trim() && !name.includes("@"), id);
  assert(["founder", "project creator", "proposed presenter"].includes(role));
  const key = JSON.stringify([id, name, role, date]);
  assert(!credits.has(key), key);
  credits.add(key);
  if (role === "founder") {
    assert(
      company.founders.some((f) => f.name === name),
      key,
    );
  }
  if (role === "proposed presenter") {
    assert(
      events.some(
        (e) =>
          e.id === id &&
          e.date === date &&
          e.url === url &&
          e.role === "demo proposal",
      ),
      key,
    );
  } else {
    assert.equal(date, undefined);
  }
}
assert.equal(
  companies.filter((c) => c.founders.length).length,
  founders.companies,
);
assert.equal(companies.flatMap((c) => c.founders).length, founders.entries);
console.log(credits.size, "sourced credits checked");
