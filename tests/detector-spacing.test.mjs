import test from "node:test";
import assert from "node:assert/strict";
import ds from "../detector-spacing-calculator/spacing.js";

test("the page's own example", () => {
  const r = ds.detectorSpacing({ lengthM: 20, widthM: 12, reachM: 7.5 });
  assert.deepEqual([r.count, r.across, r.gapAlongM.toFixed(2), r.wallAlongM.toFixed(2), r.furthestM.toFixed(2)], [3, 1, "6.67", "3.33", "6.86"]);
});
test("every corner is within reach, whatever the room", () => {
  for (let L = 2; L < 60; L += 3.7)
    for (let W = 2; W < 40; W += 2.9)
      for (const reachM of [5.3, 7.5]) {
        const r = ds.detectorSpacing({ lengthM: L, widthM: W, reachM });
        assert.ok(r.furthestM <= reachM + 1e-9);
        assert.ok(Math.abs(r.wallAlongM * 2 * r.along - L) < 1e-9);
      }
});
test("missing sizes and a giant room", () => {
  assert.equal(ds.detectorSpacing({ lengthM: NaN, widthM: 3, reachM: 7.5 }), null);
  assert.equal(ds.detectorSpacing({ lengthM: 9000, widthM: 9000, reachM: 5.3 }), "too-many");
});
