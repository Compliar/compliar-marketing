import test from "node:test";
import assert from "node:assert/strict";
import vd from "../voltage-drop-calculator/voltage-drop.js";

const base = { supply: "single", lengthM: 30, amps: 16, sizeMm2: 2.5, tempC: 70, makerMv: NaN, limitPct: 5 };

test("the page's own example", () => {
  const r = vd.voltageDrop(base);
  assert.equal(r.dropV.toFixed(2), "8.52");
  assert.equal(r.dropPct.toFixed(1), "3.7");
  assert.equal(r.within, true);
});
test("three-phase, a maker's figure and a run too long", () => {
  assert.ok(Math.abs(vd.voltageDrop({ ...base, supply: "three" }).dropV - (8.5248 * Math.sqrt(3)) / 2) < 1e-9);
  assert.equal(vd.voltageDrop({ ...base, makerMv: 18 }).dropV.toFixed(2), "8.64");
  const r = vd.voltageDrop({ ...base, supply: "dc12", amps: 1, sizeMm2: 0.5 });
  assert.equal(r.within, false);
});
test("nothing is shown until there is a length and a load", () => {
  for (const bad of [{ lengthM: NaN }, { amps: 0 }, { lengthM: -3 }]) assert.equal(vd.voltageDrop({ ...base, ...bad }), null);
});
