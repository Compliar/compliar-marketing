// Compliar time & cost calculator: pure arithmetic on the visitor's own inputs.
// The only figures supplied here are Compliar's published seat prices
// (ex VAT, per user). Everything else comes from the visitor.
// A month is averaged as 52 weeks / 12 months.

const SEAT_PRICES = Object.freeze({
  field: Object.freeze({ name: "Field", monthly: 29 }),
  office: Object.freeze({ name: "Office", monthly: 49 }),
});

// Optional, separate, never included in the net figure.
const LOG_BOOK_PER_SITE_PER_YEAR = 4;

const WEEKS_PER_MONTH = 52 / 12;

const LIMITS = Object.freeze({
  engineers: [0, 500],
  officeUsers: [0, 500],
  certsPerEngineerPerWeek: [0, 200],
  minutesToday: [0, 600],
  minutesWithCompliar: [0, 600],
  hourlyCost: [0, 1000],
  currentSpendPerMonth: [0, 100000],
});

function toPence(pounds) {
  // Round half away from zero to the nearest penny, avoiding binary float drift.
  const sign = pounds < 0 ? -1 : 1;
  return (sign * Math.round(Math.abs(pounds) * 100 + 1e-9)) / 100;
}

function clampNumber(value, [min, max]) {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  return Math.min(max, Math.max(min, n));
}

function clampCount(value, limits) {
  return Math.floor(clampNumber(value, limits));
}

function seatKey(value, fallback) {
  return Object.prototype.hasOwnProperty.call(SEAT_PRICES, value) ? value : fallback;
}

function calcRoi(input = {}) {
  const engineers = clampCount(input.engineers, LIMITS.engineers);
  const officeUsers = clampCount(input.officeUsers, LIMITS.officeUsers);
  const certs = clampNumber(input.certsPerEngineerPerWeek, LIMITS.certsPerEngineerPerWeek);
  const minutesToday = clampNumber(input.minutesToday, LIMITS.minutesToday);
  const minutesWith = clampNumber(input.minutesWithCompliar, LIMITS.minutesWithCompliar);
  const hourlyCost = clampNumber(input.hourlyCost, LIMITS.hourlyCost);
  // Optional: what the visitor pays now, per month, for the software or
  // per-certificate fees Compliar would replace. Blank means "not given".
  const currentSpendPerMonth = clampNumber(input.currentSpendPerMonth, LIMITS.currentSpendPerMonth);
  const engineerSeat = seatKey(input.engineerSeat, "field");
  const officeSeat = seatKey(input.officeSeat, "office");

  // Minutes saved can be negative if the visitor expects Compliar to take longer.
  const minutesSavedPerCert = minutesToday - minutesWith;
  const certsPerMonth = engineers * certs * WEEKS_PER_MONTH;
  const hoursPerMonth = (certsPerMonth * minutesSavedPerCert) / 60;
  const valuePerMonth = hoursPerMonth * hourlyCost;

  // Subscription for the chosen seat mix, billed monthly per seat.
  const seatLines = [];
  const addSeats = (count, key) => {
    if (count <= 0) return;
    const price = SEAT_PRICES[key];
    const yearlyCost = count * price.monthly * 12;
    const existing = seatLines.find((l) => l.seat === key);
    if (existing) {
      existing.count += count;
      existing.yearly += yearlyCost;
    } else {
      seatLines.push({ seat: key, name: price.name, count, unit: price.monthly, yearly: yearlyCost });
    }
  };
  addSeats(engineers, engineerSeat);
  addSeats(officeUsers, officeSeat);
  // One free Field seat per company once it has an Office seat. The count shown stays the number of people.
  const field = seatLines.find((l) => l.seat === "field");
  if (field && seatLines.some((l) => l.seat === "office")) {
    field.included = 1;
    field.yearly -= field.unit * 12;
  }
  const subscriptionPerYear = seatLines.reduce((sum, l) => sum + l.yearly, 0);
  const subscriptionPerMonth = subscriptionPerYear / 12;

  // Monthly figures are rounded to the penny (hours to 0.01) first; every
  // yearly figure is exactly 12 x the rounded monthly one so the page always
  // reconciles. Billing is monthly only.
  const hoursM = toPence(hoursPerMonth);
  const valueM = toPence(valuePerMonth);
  const subM = toPence(subscriptionPerMonth);
  const spendM = toPence(currentSpendPerMonth);
  // Positive when the visitor pays more today than the Compliar seats would cost.
  const spendDiffM = toPence(spendM - subM);
  const netM = toPence(valueM - subM + spendM);
  const times12 = (n) => toPence(n * 12);

  return {
    inputs: {
      engineers,
      officeUsers,
      certsPerEngineerPerWeek: certs,
      minutesToday,
      minutesWithCompliar: minutesWith,
      hourlyCost,
      currentSpendPerMonth,
      engineerSeat,
      officeSeat,
    },
    minutesSavedPerCert: toPence(minutesSavedPerCert),
    certsPerMonth: toPence(certsPerMonth),
    hoursPerMonth: hoursM,
    hoursPerYear: times12(hoursM),
    valuePerMonth: valueM,
    valuePerYear: times12(valueM),
    subscriptionPerMonth: subM,
    subscriptionPerYear: times12(subM),
    currentSpendPerMonth: spendM,
    currentSpendPerYear: times12(spendM),
    spendDifferencePerMonth: spendDiffM,
    spendDifferencePerYear: times12(spendDiffM),
    netPerMonth: netM,
    netPerYear: times12(netM),
    seatLines: seatLines.map((l) => ({ ...l, yearly: toPence(l.yearly) })),
  };
}

const CompliarRoi = { calcRoi, toPence, SEAT_PRICES, LOG_BOOK_PER_SITE_PER_YEAR, WEEKS_PER_MONTH, LIMITS };

if (typeof module !== "undefined") module.exports = CompliarRoi;
if (typeof window !== "undefined") window.CompliarRoi = CompliarRoi;
