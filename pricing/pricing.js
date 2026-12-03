(() => {
  const format = (amount) =>
    "£" +
    amount.toLocaleString(
      "en-GB",
      Number.isInteger(amount)
        ? { maximumFractionDigits: 0 }
        : { minimumFractionDigits: 2, maximumFractionDigits: 2 },
    );

  const calculator = document.getElementById("seatCalc");
  if (!calculator) return;
  const inputs = [...calculator.querySelectorAll("input[data-price]")];
  const seatCount = (input) =>
    Number.isFinite(input.valueAsNumber)
      ? Math.min(500, Math.max(0, Math.floor(input.valueAsNumber)))
      : 0;
  function updateTotal() {
    const monthly = inputs.reduce(
      (total, input) => total + seatCount(input) * Number(input.dataset.price),
      0,
    );
    document.getElementById("scMain").textContent = format(monthly);
    document.getElementById("scMainLabel").textContent = "+ VAT a month";
  }
  inputs.forEach((input) => {
    input.addEventListener("input", updateTotal);
    input.addEventListener("blur", () => {
      input.value = seatCount(input);
      updateTotal();
    });
  });
  updateTotal();
})();
