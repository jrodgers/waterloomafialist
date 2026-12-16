// Fail closed without echoing sensitive data into CI or deployment logs.
const { execFileSync } = require("node:child_process");
const rules = [
  [
    "contact address",
    /[a-z0-9._%+-]+@(?!users\.noreply\.github\.com\b|example\.(?:com|org)\b)[a-z0-9.-]+\.[a-z]{2,}/i,
  ],
  ["phone", /(?:^|[^\d./-])(?:\+?1[ .-]?)?\(?[2-9]\d{2}\)?[-. ][2-9]\d{2}[-. ]\d{4}(?!\d)/],
  [
    "address",
    /\b\d{1,5} [a-z]+ (?:street|avenue|boulevard|road|drive|lane|rd\.|ave\.|st\.)\b|\b[ABCEGHJ-NPRSTVXY]\d[A-Z] \d[A-Z]\d\b/i,
  ],
  [
    "credential",
    /-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----|(?:gh[pousr]_|github_pat_|xox[baprs]-|sk-(?:live|proj|ant)-?|AKIA|ASIA|AIza|rk_live_|sk_live_|SG\.|glpat-)[A-Za-z0-9_./+=-]{15,}|eyJ[\w-]{8,}\.eyJ[\w-]{10,}\.[\w-]{10,}/,
  ],
  [
    "secret URL",
    /(?:postgres(?:ql)?|redis|mysql|mongodb(?:\+srv)?|https?):\/\/[^\s/"<>]+:[^/\s"]+@|[?&](?:token|sig|key|access_token|signature|X-Amz-Signature)=|authorization:\s*(?:bearer|basic)\s+[a-z0-9_.+/=-]{10,}/i,
  ],
  [
    "credential assignment",
    /(?:password|client.secret|api.key|access.token|private.key|auth.token|secret|database.url)["' ]{0,3}[:=]\s*["']?[a-z0-9_./+=-]{10,}/i,
  ],
  [
    "local path",
    /\/Users\/[^/\s]+\/|[A-Z]:\\Users\\[^\\ ]+|\/home\/[^/\s]+\/(?:\.ssh|Documents|Downloads)\//i,
  ],
  [
    "nonpublic source",
    /https?:\/\/(?:[\w-]+\.)*(?:airtable\.com|app\.waterloomafia\.com|app\.buildersclub\.ca|slack\.com|linkedin\.com|docs\.google\.com|drive\.google\.com|notion\.so|railway\.internal|supabase\.co|up\.railway\.app|localhost|127\.0\.0\.1)(?:[:/?#]|$)/i,
  ],
  [
    "private field",
    /["'](?:member_?id|user_?id|membership|email|phone|address|attendee|applicant|registrations?|checked_?in|access_?token|private_?notes?|application_?id|contact|full_?name|linkedin_?url|plan_?id|private_?key)["']\s*:/i,
  ],
  [
    "membership detail",
    /\b(?:active\s+member|membership\s+status|applied\s+to|applied\s+for|checked[ _-]in|rejected\s+application|alumni\s+member|member\s+since)\b/i,
  ],
];
function scan(text) {
  if (typeof text !== "string" || text.includes("\0") || text.includes("\uFFFD"))
    throw Error("Privacy check: unsupported content");
  for (const [label, re] of rules) if (re.test(text)) throw Error("Privacy check: " + label);
}
function checkFile(file, text) {
  scan(file);
  scan(text);
  if (file.endsWith(".json")) {
    const visit = (v) => {
      if (typeof v === "string") {
        scan(v);
        if (/%[0-9a-f]{2}/i.test(v)) {
          let decoded;
          try {
            decoded = decodeURIComponent(v);
          } catch {
            throw Error("Privacy check: encoding");
          }
          scan(decoded);
        }
      } else if (v && typeof v === "object")
        for (const [k, x] of Object.entries(v)) {
          if (!Array.isArray(v)) scan(JSON.stringify(k) + ":");
          visit(x);
        }
    };
    visit(JSON.parse(text));
  }
}
function git(...args) {
  return execFileSync("git", args, { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 });
}
function staged() {
  for (const role of ["AUTHOR", "COMMITTER"])
    if (!/<[^<> ]+@users\.noreply\.github\.com>/.test(git("var", "GIT_" + role + "_IDENT")))
      throw Error("Privacy check: use GitHub noreply");
  for (const f of git("diff", "--cached", "--name-only", "--diff-filter=ACMRT", "-z")
    .split("\0")
    .filter(Boolean)) {
    if (!/^100(644|755) /.test(git("ls-files", "-s", "--", f)))
      throw Error("Privacy check: unsupported file type");
    if (/(^|\/)(\.env(?:\.|$)|id_rsa|id_ed25519)|\.(pem|key|p12|csv|sqlite|dump)$/i.test(f))
      throw Error("Privacy check: restricted filename");
    let body = git("show", ":" + f);
    // Transport endpoints are permitted only in the private implementation.
    if (["scripts/research.cjs", "pipeline/start.cjs", "pipeline/publisher.cjs"].includes(f))
      body = body.replace(/git@(?:ssh\.)?github\.com:/g, "");
    if (f === "pipeline/worker.cjs")
      body = body.replace(/https:\/\/app\.waterloomafia\.com\/api\/research\/list/g, "");
    checkFile(f, body);
    if (["data/companies.json", "data/programs.json"].includes(f)) {
      const Ajv = require("ajv");
      const ajv = new Ajv({ strictTypes: false, strictRequired: false });
      require("ajv-formats")(ajv);
      const schema = JSON.parse(git("show", ":" + f.slice(5, -5) + ".schema.json"));
      if (!ajv.validate(schema, JSON.parse(body))) throw Error("Privacy check: unexpected data structure");
    }
  }
}
if (require.main === module) {
  if (process.argv[2] === "staged") staged();
  else if (process.argv[2] === "message") scan(require("node:fs").readFileSync(process.argv[3], "utf8"));
  else
    for (const f of git("ls-files", "-z", "data", "research").split("\0").filter(Boolean))
      checkFile(f, require("node:fs").readFileSync(f, "utf8"));
}
module.exports = { scan, checkFile, staged };
