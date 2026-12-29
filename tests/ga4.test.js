const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..");

test("Google Analytics loads wherever the Ads tag does, after consent is set to denied, and the notices name it", () => {
  const files = fs.readdirSync(root, { recursive: true }).filter((f) => f.endsWith(".html") && !f.includes("node_modules"));
  let n = 0;
  for (const f of files) {
    const s = fs.readFileSync(path.join(root, f), "utf8");
    const ads = s.indexOf('gtag("config", "AW-18545152858")');
    const ga = s.indexOf('gtag("config", "G-99LP60NX48")');
    assert.equal(ga > 0, ads > 0, f);
    if (ads < 0) continue;
    n++;
    const denied = s.indexOf('analytics_storage: "denied"');
    assert.ok(denied > 0 && denied < ads && ads < ga, f);
  }
  assert.ok(n > 70);
  for (const f of ["privacy", "cookies"]) assert.match(fs.readFileSync(path.join(root, f, "index.html"), "utf8"), /Google Analytics/);
});
