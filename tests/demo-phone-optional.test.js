const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const js = fs.readFileSync(require("node:path").join(__dirname, "../demo-form.js"), "utf8");

test("the demo form asks for a phone number but does not need one; email is still needed", () => {
  const input = (name) => js.match(new RegExp(`<input id="df-[^>]*name="${name}"[^>]*>`))[0];
  assert.match(js, /Phone \(optional\)<\/label>/);
  assert.doesNotMatch(input("phone"), /required/);
  assert.match(input("email"), /required/);
  // An empty phone leaves no blank "Phone:" line in the CRM note.
  assert.match(js, /payload\.phone \? "Phone: " \+ payload\.phone : ""/);
});
