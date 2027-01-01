const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const read = (...p) => fs.readFileSync(path.join(root, ...p), "utf8");
const SIGN_UP = "https://app.compliar.co.uk/signup?plan=certs";
const DEEPER = ["how-it-works", "fire", "security", "electrical", "integrations", "certificates-only"];

function htmlFiles(dir = root) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name === ".git" || e.name === "node_modules") return [];
    const p = path.join(dir, e.name);
    return e.isDirectory() ? htmlFiles(p) : e.name.endsWith(".html") ? [p] : [];
  });
}

test("the homepage stays short and links to the deeper pages", () => {
  const main = read("index.html").match(/<main[\s\S]*<\/main>/)[0];
  // Six since 1 January 2027: Keiran asked for a snag list and site audit section.
  assert.ok((main.match(/<section\b/g) || []).length <= 6);
  const words = main.replace(/<[^>]+>/g, " ").trim().split(/\s+/).length;
  assert.ok(words < 530, `${words} words`);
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

test("certificates only: prices, limits, terms and the app's sign-up page", () => {
  const html = read("certificates-only", "index.html");
  const main = html.match(/<main[\s\S]*<\/main>/)[0].replace(/\s+/g, " ");
  for (const text of ["75p", "£19", "£5 plus VAT a month", "Billed monthly", "PAT reports are not included", "You need signal to start a certificate", "Your first 3 certificates are free", "no 30-day free trial", "Book a demo", 'href="/terms/#certificates-only"', `href="${SIGN_UP}"`])
    assert.ok(main.includes(text), text);
  const section = read("pricing", "index.html").match(/<section[^>]*id="certificates-only"[\s\S]*?<\/section>/)[0].replace(/\s+/g, " ");
  for (const text of ["75p", "£19", "first 3 certificates are free", "No monthly fee", 'href="/terms/#certificates-only"', `href="${SIGN_UP}"`])
    assert.ok(section.includes(text), text);
  for (const page of [html, read("pricing", "index.html"), read("index.html")]) assert.doesNotMatch(page, /not open yet/i);
});

test("the certificates only terms carry the same prices and limits, and agree with the privacy policy", () => {
  const terms = read("terms", "index.html").match(/<h2 id="certificates-only">[\s\S]*?(?=<h2>4\.)/)[0].replace(/\s+/g, " ");
  for (const text of ["75p each plus VAT", "3 free certificates", "7 days later", "up to 25 certificates", "30 days' notice", "businesses only", "&pound;19 plus VAT a month", "&pound;5 plus VAT a month", "up to 200 AI uses"])
    assert.ok(terms.includes(text), text);
  assert.doesNotMatch(terms, /\[D\d\]|guarantee|compliant|certified|approved/i);
  assert.equal((terms.match(/<li>/g) || []).length, 20);
  assert.match(terms, /exported for 30 days after you close it and are then deleted/);
  assert.match(read("privacy", "index.html").replace(/\s+/g, " "), /export for 30 days after your subscription ends \(or, on the certificates only plan, after you close your account\) and is then deleted/);
});

test("compare pages: dated, sourced from the other company's own site, listed and in the sitemap", () => {
  const index = read("compare", "index.html");
  const sitemap = read("sitemap.xml");
  for (const [slug, site] of [["simpro", "simprogroup.com"], ["commusoft", "commusoft.com"], ["bigchange", "bigchange.com"], ["servicem8", "servicem8.com"], ["tradecert", "tradecert.app"], ["nowlogit", "nowlogit.com"]]) {
    const html = read("compare", slug, "index.html");
    assert.match(html, /checked on 2[79] December 2026/);
    const sources = html.match(/<h2>Sources<\/h2>[\s\S]*?<\/ul>/)[0];
    const links = [...sources.matchAll(/<li><a href="https:\/\/([^/"]+)/g)].map((m) => m[1]);
    assert.ok(links.length >= 2 && links.every((h) => h === site || h.endsWith(`.${site}`)), slug);
    assert.ok(index.includes(`href="/compare/${slug}/"`), slug);
    assert.ok(sitemap.includes(`https://compliar.co.uk/compare/${slug}/`), slug);
  }
});

test("pricing leads with the plans; the log book and stickers come after everything else", () => {
  const html = read("pricing", "index.html");
  const at = ["seatCalc", "certificates-only", "onboarding", "extras-title", "log-book", "qr-stickers"].map((id) => html.indexOf(`id="${id}"`));
  assert.ok(at.every((n, i) => n > 0 && (i === 0 || n > at[i - 1])), at.join());
});

test("certificate packs are not offered anywhere", () => {
  for (const file of htmlFiles())
    assert.doesNotMatch(fs.readFileSync(file, "utf8").replace(/\s+/g, " "), /\b50p\b|packs? of (50|100)|in a pack|your (next )?packs?\b/i, path.relative(root, file));
});

test("log books are opened in the app; the QR sticker is only a quick way in", () => {
  for (const file of htmlFiles()) {
    const text = fs.readFileSync(file, "utf8").replace(/\s+/g, " ");
    const rel = path.relative(root, file);
    assert.doesNotMatch(text, /team scan it, sign in|opened from a QR|opens from a QR|QR log books?|scan the QR sticker to (open|log)|A QR code or sticker on site opens|>Scan to open</i, rel);
  }
  assert.match(read("index.html").replace(/\s+/g, " "), /log book for each site, opened in the app or from a QR sticker/);
});
