// How many point detectors cover a plain rectangular room, and where. The same sum as the Compliar app's toolbox
// (src/lib/detector-spacing.ts): pure geometry. The visitor enters how far any point may be from a detector, and this
// finds the fewest, in even rows, that keep every corner within it. A flat, open ceiling only.
var MAX_DETECTORS = 400;

function detectorSpacing(i) {
  var L = i.lengthM, W = i.widthM, R = i.reachM;
  if (![L, W, R].every(function (n) { return Number.isFinite(n) && n > 0; })) return null;
  var best = null;
  for (var across = 1; across <= MAX_DETECTORS; across++) {
    var halfAcross = W / across / 2;
    if (halfAcross >= R) continue;
    var along = Math.max(1, Math.ceil(L / 2 / Math.sqrt(R * R - halfAcross * halfAcross) - 1e-9));
    var count = along * across;
    if (count > MAX_DETECTORS) continue;
    var halfAlong = L / along / 2;
    var furthestM = Math.hypot(halfAlong, halfAcross);
    if (!best || count < best.count || (count === best.count && furthestM < best.furthestM - 1e-9))
      best = {
        along: along,
        across: across,
        count: count,
        gapAlongM: along > 1 ? L / along : null,
        gapAcrossM: across > 1 ? W / across : null,
        wallAlongM: halfAlong,
        wallAcrossM: halfAcross,
        furthestM: furthestM,
      };
  }
  return best || "too-many";
}

if (typeof module !== "undefined") module.exports = { detectorSpacing };
if (typeof document !== "undefined" && document.getElementById("dsForm")) {
  (function () {
    var $ = function (id) { return document.getElementById(id); };
    var num = function (id) { return $(id).value.trim() === "" ? NaN : Number($(id).value); };
    var m = function (n) { return n.toFixed(2).replace(/\.?0+$/, "") + " m"; };
    function plan(L, W, r) {
      var k = 300 / Math.max(L, W), w = L * k, h = W * k, s = "";
      for (var a = 0; a < r.along; a++)
        for (var c = 0; c < r.across; c++)
          s += '<circle cx="' + ((a + 0.5) * w) / r.along + '" cy="' + ((c + 0.5) * h) / r.across + '" r="4" fill="#e07b39"/>';
      return '<svg viewBox="-2 -2 ' + (w + 4) + " " + (h + 4) + '" width="100%" style="max-height:240px" role="img" aria-label="Plan of the room with ' + r.count +
        ' detectors"><rect width="' + w + '" height="' + h + '" fill="none" stroke="currentColor" stroke-width="1.5"/>' + s + "</svg>";
    }
    function show() {
      var L = num("dsLength"), W = num("dsWidth"), r = detectorSpacing({ lengthM: L, widthM: W, reachM: num("dsReach") });
      var ok = r && r !== "too-many";
      $("dsOut").textContent = ok ? r.count : "–";
      $("dsRows").textContent = ok ? r.along + " along × " + r.across + " across" : r ? "More than 400: check the sizes" : "Enter the room and the reach";
      $("dsPlan").innerHTML = ok ? plan(L, W, r) : "";
      $("dsWork").textContent = !ok ? "" :
        (r.gapAlongM ? m(r.gapAlongM) + " apart along the room. " : "") + (r.gapAcrossM ? m(r.gapAcrossM) + " apart across it. " : "") +
        m(r.wallAlongM) + " from the end walls, " + m(r.wallAcrossM) + " from the side walls. The furthest point is " + m(r.furthestM) + " from a detector.";
    }
    $("dsForm").addEventListener("input", show);
    Array.prototype.forEach.call(document.querySelectorAll("[data-reach]"), function (b) {
      b.addEventListener("click", function () { $("dsReach").value = b.getAttribute("data-reach"); show(); });
    });
    show();
  })();
}
