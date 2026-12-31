// Voltage drop along a copper cable. The same sum as the Compliar app's toolbox (src/lib/voltage-drop.ts).
// Plain physics, not a table from any standard: resistance = resistivity x length / area, both ways along the run
// (times root 3 instead of 2 for a balanced three-phase load). Only resistance is counted, so sizes stop at 16 mm2.
var SUPPLY_VOLTS = { single: 230, three: 400, dc24: 24, dc12: 12 };
// Ohm mm2 per metre at 20 C. A little above pure copper (0.0172), for real stranded cable.
var COPPER_20C = 0.0185;
var PER_DEGREE = 0.004;

function copperMvPerAmpMetre(sizeMm2, tempC, threePhase) {
  var ohmPerMetre = (COPPER_20C * (1 + PER_DEGREE * (tempC - 20))) / sizeMm2;
  return ohmPerMetre * (threePhase ? Math.sqrt(3) : 2) * 1000;
}

// null until there is a length, a load and a cable to work with.
function voltageDrop(i) {
  var volts = SUPPLY_VOLTS[i.supply];
  var mv = i.makerMv > 0 ? i.makerMv : copperMvPerAmpMetre(i.sizeMm2, i.tempC, i.supply === "three");
  var ok = [volts, i.lengthM, i.amps, mv].every(function (n) {
    return Number.isFinite(n) && n > 0;
  });
  if (!ok) return null;
  var dropV = (mv * i.amps * i.lengthM) / 1000;
  var limitV = i.limitPct > 0 ? (volts * i.limitPct) / 100 : null;
  return {
    volts: volts,
    mv: mv,
    dropV: dropV,
    dropPct: (dropV / volts) * 100,
    farEndV: volts - dropV,
    limitV: limitV,
    within: limitV === null ? null : dropV <= limitV,
    maxLengthM: limitV === null ? null : (limitV * 1000) / (mv * i.amps),
  };
}

if (typeof module !== "undefined") module.exports = { voltageDrop, copperMvPerAmpMetre };
if (typeof document !== "undefined" && document.getElementById("vdForm")) {
  (function () {
    var $ = function (id) {
      return document.getElementById(id);
    };
    var num = function (id) {
      return $(id).value.trim() === "" ? NaN : Number($(id).value);
    };
    function show() {
      var r = voltageDrop({
        supply: $("vdSupply").value,
        lengthM: num("vdLength"),
        amps: num("vdAmps"),
        sizeMm2: Number($("vdSize").value),
        tempC: Number($("vdTemp").value),
        makerMv: num("vdMaker"),
        limitPct: num("vdLimit"),
      });
      $("vdOut").textContent = r ? r.dropV.toFixed(2) : "–";
      $("vdPct").textContent = r ? r.dropPct.toFixed(1) + "% of " + r.volts + " V" : "Enter a length and a load";
      $("vdWork").textContent = !r
        ? ""
        : r.mv.toFixed(2) + " mV per amp per metre. " +
          (r.farEndV > 0 ? r.farEndV.toFixed(1) + " V left at the far end. " : "The cable would lose more than the whole supply. ") +
          (r.within === null
            ? ""
            : (r.within ? "Inside" : "Over") + " the limit you entered (" + r.limitV.toFixed(1) + " V). Longest run at this load: " + Math.floor(r.maxLengthM) + " m.");
    }
    $("vdForm").addEventListener("input", show);
    $("vdForm").addEventListener("change", show);
    show();
  })();
}
