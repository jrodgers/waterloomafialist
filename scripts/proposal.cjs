// Only declarative, single-record proposals. Never execute code or fetch contributor URLs.
const assert = require("node:assert/strict");
const { checkFile } = require("./privacy.cjs");
const cp = require("node:child_process");
const exact = (obj, fields) => assert.deepEqual(Object.keys(obj).sort(), fields.sort());
function source(s) {
  assert(typeof s === "string" && s.length <= 500 && /^https:\/\/[a-z0-9.-]+\//i.test(s));
  const u = new URL(s);
  assert(
    u.hostname.includes(".") &&
      !u.username &&
      !u.password &&
      !u.port &&
      !u.search &&
      !/^\d+(\.\d+)*$|\.(local|internal|test|invalid|example)$/.test(u.hostname),
  );
  assert(!/^https:\/\/(?:www\.)?example\.(?:org|com|net)\//i.test(s));
  assert(!/[\s<>]/.test(s));
  return u.hostname.replace(/^www\./, "");
}
function clean(v, max) {
  assert(
    typeof v === "string" &&
      v.trim() === v &&
      v.length > 0 &&
      v.length <= max &&
      !/[\p{C}<>@]|^[=+\-]/u.test(v),
  );
}
const normalize = (s) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\p{L}\p{N}]/gu, "");
function propose(rows, raw) {
  assert(Buffer.byteLength(raw) <= 4096);
  checkFile("proposal.json", raw);
  const p = JSON.parse(raw);
  assert(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.id) && typeof p.id === "string" && p.id.length <= 100);
  source(p.source);
  const next = structuredClone(rows);
  let c = next.find((x) => x.id === p.id);
  if (p.action === "add") {
    exact(p, ["action", "id", "name", "website", "source", "connection"]);
    clean(p.name, 120);
    clean(p.connection, 350);
    assert(/\b(Waterloo|Conestoga|Laurier|Kitchener|Cambridge)\b/i.test(p.connection));
    const host = source(p.website);
    assert(
      !c &&
        normalize(p.name) &&
        !rows.some(
          (r) =>
            normalize(r.name) === normalize(p.name) ||
            normalize(r.id) === normalize(p.id) ||
            (r.website && new URL(r.website).hostname.replace(/^www\./, "") === host),
        ),
    );
    c = {
      id: p.id,
      name: p.name,
      website: p.website,
      description: "",
      hq_city: "",
      hq_region: "",
      hq_country: "",
      founding_year: null,
      industry: "",
      stage: "",
      status: "",
      yc_batch: "",
      capital_raised_usd: null,
      founders: [],
      funding_rounds: [],
      waterloo_ties: ["place"],
      programs: [],
      exit: null,
      metadata: { sources: [p.source] },
    };
    next.push(c);
    next.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  } else {
    exact(p, ["action", "id", "field", "before", "value", "source"]);
    assert(
      p.action === "correct" &&
        c &&
        ["description", "website", "hq_city", "hq_region", "hq_country", "founding_year"].includes(p.field),
    );
    assert(c[p.field] === p.before && p.value !== p.before);
    if (p.field === "founding_year")
      assert(Number.isInteger(p.value) && p.value >= 1700 && p.value <= new Date().getUTCFullYear());
    else clean(p.value, p.field === "description" ? 500 : 200);
    if (p.field === "website") {
      const host = source(p.value);
      assert(
        !next.some(
          (r) => r !== c && r.website && new URL(r.website).hostname.replace(/^www\./, "") === host,
        ),
      );
    }
    c[p.field] = p.value;
    if (!c.metadata.sources.includes(p.source)) c.metadata.sources.push(p.source);
  }
  checkFile("data/companies.json", JSON.stringify(next));
  return next;
}
function readProposal(base, head) {
  assert([base, head].every((s) => /^[0-9a-f]{40}$/.test(s)));
  const git = (...args) =>
    cp.execFileSync("git", args, { encoding: "utf8", maxBuffer: 16384, stdio: ["ignore", "pipe", "pipe"] });
  const pathname = git("diff", "--no-renames", "--name-only", "-z", base + "..." + head).split("\0");
  assert(pathname.length === 2 && /^proposals\/[a-z0-9-]{1,100}\.json$/.test(pathname[0]));
  const file = pathname[0];
  assert(git("ls-tree", head, file).startsWith("100644 blob "));
  assert(Number(git("cat-file", "-s", head + ":" + file)) <= 4096);
  const raw = git("show", head + ":" + file);
  assert(file === "proposals/" + JSON.parse(raw).id + ".json");
  return raw;
}
module.exports = { propose, readProposal };
if (require.main === module) {
  try {
    const raw = readProposal(process.env.BASE, process.env.HEAD_SHA);
    const path = "data/companies.json";
    const next = propose(require("../" + path), raw);
    require("node:fs").writeFileSync(path, JSON.stringify(next, null, 2) + "\n");
    cp.execFileSync(process.execPath, ["scripts/check.cjs"], { stdio: "ignore" });
    console.log(
      "Proposal, privacy, duplicate and schema checks passed. The owner must verify the evidence.",
    );
  } catch {
    console.error(
      "Proposal rejected. Check CONTRIBUTING.md, source, existing values, privacy and duplicate records.",
    );
    process.exitCode = 1;
  }
}
