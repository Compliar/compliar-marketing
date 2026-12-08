const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { QUESTIONS, scoreAnswers } = require("../scorecard.js");

const all = (value) => Object.fromEntries(QUESTIONS.map((q) => [q.id, value]));

test("there are ten questions with unique ids", () => {
  assert.equal(QUESTIONS.length, 10);
  assert.equal(new Set(QUESTIONS.map((q) => q.id)).size, 10);
});

test("score is the number of yes answers; sometimes and no are gaps", () => {
  assert.equal(scoreAnswers(all("yes")).yes, 10);
  assert.equal(scoreAnswers(all("yes")).gaps.length, 0);
  assert.equal(scoreAnswers(all("sometimes")).yes, 0);
  assert.equal(scoreAnswers(all("no")).gaps.length, 10);
});

test("band edges: 8 and 10 stand up, 4 and 7 are thin, 0 and 3 run on memory", () => {
  const withYes = (n) => {
    const a = all("no");
    QUESTIONS.slice(0, n).forEach((q) => (a[q.id] = "yes"));
    return scoreAnswers(a).band.key;
  };
  assert.equal(withYes(10), "standing-up");
  assert.equal(withYes(8), "standing-up");
  assert.equal(withYes(7), "thin-record");
  assert.equal(withYes(4), "thin-record");
  assert.equal(withYes(3), "on-memory");
  assert.equal(withYes(0), "on-memory");
});

test("an unfinished or invalid set gives no band", () => {
  const partial = all("yes");
  delete partial[QUESTIONS[0].id];
  assert.equal(scoreAnswers(partial).complete, false);
  assert.equal(scoreAnswers(partial).band, null);
  assert.equal(scoreAnswers(null).answered, 0);
  assert.equal(scoreAnswers({ [QUESTIONS[0].id]: "maybe" }).answered, 0);
});

test("no wording promises an audit pass or a guarantee", () => {
  const root = path.join(__dirname, "..");
  const text = (
    fs.readFileSync(path.join(root, "scorecard.js"), "utf8") +
    fs.readFileSync(path.join(root, "records-scorecard", "index.html"), "utf8")
  ).replace(/\s+/g, " ");
  for (const re of [/will pass/i, /guarantee/i, /pass (an|your|the) audit/i])
    assert.ok(!re.test(text), String(re));
});
