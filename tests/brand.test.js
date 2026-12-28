const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");

test("/signup/ redirects to the demo booking page", () => {
  const html = fs.readFileSync(path.join(root, "signup", "index.html"), "utf8");
  assert.match(html, /url=\/contact\/\?subject=Demo\+request/);
  assert.match(html, /noindex/);
});

test("homepage hero uses the short outcome headline", () => {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  assert.match(html, /One app for fire, security and electrical jobs/);
  assert.match(html, /See how it works/);
  assert.doesNotMatch(html, /small and medium/i);
});

test("published seat prices stay unchanged", () => {
  const html = fs.readFileSync(path.join(root, "pricing", "index.html"), "utf8");
  for (const price of ["£15", "£29", "£65", "£95", "£4"]) {
    assert.match(html, new RegExp(price.replace("£", "£")));
  }
});

test("brand guide names the wordmark and trade order", () => {
  const md = fs.readFileSync(path.join(root, "docs", "BRAND.md"), "utf8");
  assert.match(md, /Compliar/);
  assert.match(md, /fire, security and electrical/);
  assert.match(md, /#1B2430/);
  assert.match(md, /#E07B39/);
});

test("the homepage does not claim that every table can be exported", () => {
  // The app's export covers the main lists (customers, sites, assets, jobs,
  // certificates, defects, quotes, invoices, parts, people and timesheets),
  // not every table it holds.
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  assert.doesNotMatch(html, /every table/i);
});

function pages(dir = root) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name === ".git" || e.name === "node_modules") return [];
    const p = path.join(dir, e.name);
    return e.isDirectory() ? pages(p) : e.name.endsWith(".html") ? [p] : [];
  });
}

test("onboarding prices always say plus VAT, and nothing says real time", () => {
  for (const file of pages()) {
    const text = fs.readFileSync(file, "utf8").replace(/\s+/g, " ");
    assert.doesNotMatch(text, /(£|&pound;)195(?! (\+|plus) VAT)/, file);
    assert.doesNotMatch(text, /real.?time/i, file);
  }
});

test("every footer links Compliar's own LinkedIn and Facebook pages", () => {
  for (const file of pages()) {
    const html = fs.readFileSync(file, "utf8");
    // linkedin.com/company/compliar is a different company.
    assert.doesNotMatch(html, /linkedin\.com\/company\/compliar(?!-uk)/, file);
    const footer = html.match(/<footer[\s\S]*<\/footer>/);
    if (!footer) continue;
    assert.ok(footer[0].includes('href="https://www.linkedin.com/company/compliar-uk/"'), file);
    assert.ok(footer[0].includes('href="https://www.facebook.com/compliar"'), file);
  }
});
