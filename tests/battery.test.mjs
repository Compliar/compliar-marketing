import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import battery from "../fire-alarm-battery-calculator/battery.js";

const { batterySizing, pickSize } = battery;
const vectors = [
  { i1A: 0.02, t1h: 24, i2A: 0.2, t2h: 0.5, d: 1.75, cmin: 0.81875, shown: "0.82", size: 1.2 },
  { i1A: 0.125, t1h: 24, i2A: 0.45, t2h: 0.5, d: 1.75, cmin: 4.2421875, shown: "4.24", size: 4.5 },
  { i1A: 0.18, t1h: 24, i2A: 1.2, t2h: 0.5, d: 1.75, cmin: 6.7125, shown: "6.71", size: 7 },
  { i1A: 0.18, t1h: 72, i2A: 1.2, t2h: 0.5, d: 1.75, cmin: 17.5125, shown: "17.51", size: 18 },
  { i1A: 0.5, t1h: 24, i2A: 0.3, t2h: 0.5, d: 1, cmin: 15.1875, shown: "15.19", size: 17 },
  { i1A: 0.36, t1h: 24, i2A: 0.75, t2h: 0.5, d: 1.75, cmin: 11.6203125, shown: "11.62", size: 12 },
  { i1A: 1.25, t1h: 6, i2A: 0.5, t2h: 1, d: 1, cmin: 10, shown: "10.00", size: 10 },
];

for (const vector of vectors) {
  const { i1A, t1h, i2A, t2h, d, cmin, shown, size } = vector;
  test(`${i1A} A / ${t1h} h / ${i2A} A / ${t2h} h => D=${d}, ${shown} Ah, ${size} Ah`, () => {
    const input = Object.freeze({ i1A, t1h, i2A, t2h });
    const result = batterySizing(input);
    assert.equal(result.c1, 1.25 * (t1h * i1A + i2A * t2h));
    assert.equal(result.d, d);
    assert.ok(Math.abs(result.cmin - cmin) < 1e-12);
    assert.equal(result.cmin.toFixed(2), shown);
    assert.equal(result.size, size);
    assert.equal(result.aboveMax, false);
  });
}

test("pickSize compares the unrounded capacity and includes every listed size", () => {
  for (const size of [1.2, 2.1, 2.3, 2.6, 3.2, 4, 4.5, 5, 7, 7.2, 8, 9, 10, 12, 14, 15, 17, 18, 20, 24]) {
    assert.equal(pickSize(size), size);
  }
  // A small load now gets a small battery instead of being rounded up to 7 Ah.
  assert.equal(pickSize(0.82), 1.2);
  assert.equal(pickSize(1.21), 2.1);
  assert.equal(pickSize(2.5), 2.6);
  assert.equal(pickSize(3.21), 4);
  assert.equal(pickSize(4.51), 5);
  assert.equal(pickSize(5.01), 7);
  assert.equal(pickSize(7.01), 7.2);
  assert.equal(pickSize(7.21), 8);
  assert.equal(pickSize(17.51), 18);
  assert.equal(pickSize(18.01), 20);
  assert.equal(pickSize(24), 24);
  assert.equal(pickSize(24.01), null);
  assert.equal(pickSize(12.0001), 14);
  assert.equal(pickSize(120.01), null);
});

test("batterySizing keeps precision when selecting a size", () => {
  const result = batterySizing({ i1A: 0.400001, t1h: 24, i2A: 0, t2h: 0.5 });
  assert.equal(result.cmin.toFixed(2), "12.00");
  assert.equal(result.size, 14);
});

test("a capacity above the largest size has no recommendation", () => {
  const result = batterySizing({ i1A: 2, t1h: 72, i2A: 10, t2h: 1 });
  assert.ok(result.cmin > 24);
  assert.equal(result.size, null);
  assert.equal(result.aboveMax, true);
});

test("the intruder calculator uses the fire calculator's own sum and sizes", () => {
  const page = readFileSync(new URL("../intruder-alarm-battery-calculator/index.html", import.meta.url), "utf8");
  assert.match(page, /<script src="\/fire-alarm-battery-calculator\/battery\.js"><\/script>/);
  assert.match(page, /window\.CompliarBattery\.batterySizing\(/);
  assert.doesNotMatch(page, /1\.25 \* \(|function pickSize/);
  // The worked example on the page: 150 mA for 12 h, 0.8 A for 15 minutes.
  const example = batterySizing({ i1A: 0.15, t1h: 12, i2A: 0.8, t2h: 0.25 });
  assert.deepEqual([example.d, example.cmin.toFixed(2), example.size], [1.75, "2.69", 3.2]);
  // 100 mA for 12 h, 3 A for 30 minutes: 5 Ah, as in the app (it used to say 4 here).
  assert.equal(batterySizing({ i1A: 0.1, t1h: 12, i2A: 3, t2h: 0.5 }).size, 5);
});
