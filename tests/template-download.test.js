const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const page = path.join(
  root,
  "free-fire-alarm-service-record-template",
  "index.html",
);

test("template landing page has SEO, preview, and the email gate", () => {
  const html = fs.readFileSync(page, "utf8");
  assert.match(html, /<title>Free Fire Alarm Service Record Template/);
  assert.match(
    html,
    /rel="canonical"\s+href="https:\/\/compliar\.co\.uk\/free-fire-alarm-service-record-template\/"/,
  );
  assert.match(html, /data-template-form/);
  assert.match(
    html,
    /fire-alarm-inspection-servicing-record-template-preview\.webp/,
  );
  assert.match(html, /starting point you can adapt/);
  assert.doesNotMatch(html, /compliant|certified|guarantee/i);
});

test("template files exist and stay separate from app sample certificates", () => {
  const pdf = path.join(
    root,
    "assets/documents/fire-alarm-inspection-servicing-record-template.pdf",
  );
  const docx = path.join(
    root,
    "assets/documents/fire-alarm-inspection-servicing-record-template.docx",
  );
  assert.ok(fs.existsSync(pdf));
  assert.ok(fs.existsSync(docx));
  const sample = fs.readFileSync(
    path.join(
      root,
      "assets/documents/fire-alarm-periodic-inspection-servicing-certificate-sample.pdf",
    ),
  );
  const template = fs.readFileSync(pdf);
  assert.notEqual(sample.length, template.length);
});

test("template form reuses Web3Forms and tags source template-download", () => {
  const js = fs.readFileSync(path.join(root, "demo-form.js"), "utf8");
  assert.match(js, /https:\/\/api\.web3forms\.com\/submit/);
  assert.match(js, /source: "template-download"/);
  assert.match(js, /data-template-form/);
  assert.match(js, /30-day free trial/);
});

test("sitemap, resources and relevant guides link to the template", () => {
  const sitemap = fs.readFileSync(path.join(root, "sitemap.xml"), "utf8");
  assert.match(
    sitemap,
    /https:\/\/compliar\.co\.uk\/free-fire-alarm-service-record-template\//,
  );
  const resources = fs.readFileSync(
    path.join(root, "resources/index.html"),
    "utf8",
  );
  assert.match(resources, /\/free-fire-alarm-service-record-template\//);
  for (const rel of [
    "fire-alarm-categories-explained/index.html",
    "what-is-an-l1-fire-alarm-system/index.html",
    "what-is-an-l2-fire-alarm-system/index.html",
    "what-is-an-l3-fire-alarm-system/index.html",
    "what-is-an-l4-fire-alarm-system/index.html",
    "what-is-an-l5-fire-alarm-system/index.html",
    "fire-alarm-servicing-guide/index.html",
  ]) {
    const html = fs.readFileSync(path.join(root, rel), "utf8");
    assert.match(html, /\/free-fire-alarm-service-record-template\//, rel);
  }
});
