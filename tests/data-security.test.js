const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const read = (...p) => fs.readFileSync(path.join(__dirname, "..", ...p), "utf8");

test("data security and the DPA say only what is true today", () => {
  for (const page of ["data-security", "dpa"]) {
    const main = read(page, "index.html").match(/<main[\s\S]*<\/main>/)[0].replace(/\s+/g, " ");
    assert.doesNotMatch(main, /bank-grade|cyber essentials|iso 27001|soc 2|guarantee|real[- ]time|compliant|certified|100%/i, page);
    assert.match(main, /ZC278853/);
    // Supabase's daily backups hold the database, not uploaded files. Change this only when files are backed up too.
    assert.match(main, /not (include )?the contents of uploaded/);
  }
  const dpa = read("dpa", "index.html");
  for (const name of ["Supabase", "Vercel", "Resend", "Anthropic", "Sentry", "Google Workspace"]) assert.ok(dpa.includes(`<strong>${name}</strong>`), name);
  assert.ok(fs.existsSync(path.join(__dirname, "..", "dpa", "compliar-data-processing-agreement.pdf")));
  assert.match(read("terms", "index.html"), /href="\/dpa\/"/);
});
