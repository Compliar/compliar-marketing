const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const read = (...p) => fs.readFileSync(path.join(root, ...p), "utf8");
const DEEPER = ["how-it-works", "fire", "security", "electrical", "customer-portal", "integrations", "certificates-only"];

function htmlFiles(dir = root) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name === ".git" || e.name === "node_modules") return [];
    const p = path.join(dir, e.name);
    return e.isDirectory() ? htmlFiles(p) : e.name.endsWith(".html") ? [p] : [];
  });
}

test("the homepage stays short and links to the deeper pages", () => {
  const main = read("index.html").match(/<main[\s\S]*<\/main>/)[0];
  assert.ok((main.match(/<section\b/g) || []).length <= 5);
  const words = main.replace(/<[^>]+>/g, " ").trim().split(/\s+/).length;
  assert.ok(words < 450, `${words} words`);
  for (const p of [...DEEPER, "features", "pricing", "fire-log-book-software"])
    assert.ok(main.includes(`href="/${p}/"`), p);
});

test("each deeper page has its own canonical, title and sitemap entry", () => {
  const sitemap = read("sitemap.xml");
  const titles = new Set();
  for (const p of DEEPER) {
    const html = read(p, "index.html");
    assert.match(html, new RegExp(`rel="canonical"\\s+href="https://compliar\\.co\\.uk/${p}/"`));
    titles.add(html.match(/<title>(.*?)<\/title>/)[1]);
    assert.equal((html.match(/<h1\b/g) || []).length, 1, p);
    assert.ok(sitemap.includes(`<loc>https://compliar.co.uk/${p}/</loc>`), p);
  }
  assert.equal(titles.size, DEEPER.length);
});

test("links and anchors inside the site resolve", () => {
  const broken = [];
  const ids = new Map();
  const idsOf = (f) => {
    if (!ids.has(f)) ids.set(f, new Set([...fs.readFileSync(f, "utf8").matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
    return ids.get(f);
  };
  for (const file of htmlFiles()) {
    for (const [, href] of fs.readFileSync(file, "utf8").matchAll(/<a\b[^>]*?\shref="([^"]+)"/g)) {
      if (!/^[/#]/.test(href)) continue;
      const [p, hash] = href.split("#");
      const clean = p.split("?")[0];
      let target = clean ? path.join(root, clean) : file;
      if (clean.endsWith("/")) target = path.join(target, "index.html");
      const ok = fs.existsSync(target) && (!hash || !target.endsWith(".html") || idsOf(target).has(hash));
      if (!ok) broken.push(`${path.relative(root, file)}: ${href}`);
    }
  }
  assert.deepEqual(broken, []);
});

test("old homepage anchors forward to a section that exists", () => {
  const js = read("site.js");
  for (const [from, page, id] of [
    ["see-it-working", "how-it-works", ""],
    ["records", "how-it-works", "records"],
    ["security-data", "how-it-works", "security-data"],
    ["import-your-data", "switching-to-compliar", ""],
    ["about", "about", ""],
  ]) {
    const dest = `/${page}/${id ? `#${id}` : ""}`;
    assert.match(js, new RegExp(`"?${from}"?: "${dest}"`));
    if (id) assert.ok(read(page, "index.html").includes(`id="${id}"`));
    assert.ok(!read("index.html").includes(` id="${from}"`), from);
  }
});

test("every page footer links to the deeper pages", () => {
  for (const file of htmlFiles()) {
    const footer = fs.readFileSync(file, "utf8").match(/<footer[\s\S]*<\/footer>/);
    if (!footer) continue;
    for (const p of DEEPER) assert.ok(footer[0].includes(`href="/${p}/"`), `${path.relative(root, file)}: ${p}`);
  }
});

test("only the comparison pages name accounting software other than Xero", () => {
  for (const file of htmlFiles()) {
    const rel = path.relative(root, file);
    if (!rel.startsWith("compare")) assert.doesNotMatch(fs.readFileSync(file, "utf8"), /quickbooks/i, rel);
  }
});

test("certificates only: prices, limits and demo wording", () => {
  const html = read("certificates-only", "index.html");
  const main = html.match(/<main[\s\S]*<\/main>/)[0].replace(/\s+/g, " ");
  for (const text of ["£25", "£50", "50p per certificate", "75p", "Billed monthly", "PAT reports are not included", "You need signal to start a certificate", "This plan is not open yet.", "Book a demo"])
    assert.ok(main.includes(text), text);
  assert.doesNotMatch(main, /buy now|sign up now|get started now|\/signup/i);
  assert.match(html.match(/name="description"\s+content="([^"]*)"/)[1], /not open yet/);
  assert.match(read("pricing", "index.html"), /href="\/certificates-only\/"[\s\S]{0,250}Not open yet/);
  assert.match(read("index.html"), /It is not open yet\.\s+<a href="\/certificates-only\/"/);
});
