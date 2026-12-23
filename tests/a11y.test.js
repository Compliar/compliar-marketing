const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");

function pages(dir = root, found = []) {
  for (const name of fs.readdirSync(dir)) {
    if (name === ".git" || name === "node_modules" || name === "assets") continue;
    const full = path.join(dir, name);
    if (fs.statSync(full).isDirectory()) pages(full, found);
    else if (name.endsWith(".html")) found.push(full);
  }
  return found;
}

// A wide table scrolls sideways on a phone. Without tabindex a keyboard user
// cannot scroll it, and without a name a screen reader announces a bare region.
test("every sideways-scrolling table wrapper can be reached and is named", () => {
  let seen = 0;
  for (const file of pages()) {
    const html = fs.readFileSync(file, "utf8");
    for (const [tag] of html.matchAll(/<div class="(?:tbl-wrap|cmp-wrap)"[^>]*>/g)) {
      seen += 1;
      const where = `${path.relative(root, file)}: ${tag}`;
      assert.match(tag, /tabindex="0"/, where);
      assert.match(tag, /role="region"/, where);
      assert.match(tag, /aria-label="Table: [^"]+"/, where);
    }
  }
  assert.ok(seen > 0);
});

test("no table header cell is empty", () => {
  for (const file of pages()) {
    const html = fs.readFileSync(file, "utf8");
    assert.doesNotMatch(html, /<th(?:\s[^>]*)?>\s*<\/th>/, path.relative(root, file));
  }
});
