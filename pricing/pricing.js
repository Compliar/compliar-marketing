(() => {
  const lists = [...document.querySelectorAll("#job-system .price-grid .price-card .price-list")];
  lists.forEach((list) => {
    const items = [...list.children];
    if (items.length <= 5) return;
    const plan = list.closest(".price-card")?.querySelector(".price-name");
    const name = plan ? plan.textContent.trim() : "this plan";
    items.slice(5).forEach((item) => {
      item.hidden = true;
    });
    const button = document.createElement("button");
    button.type = "button";
    button.className = "plan-more";
    button.setAttribute("aria-expanded", "false");
    button.textContent = `See everything in ${name}`;
    button.addEventListener("click", () => {
      const open = button.getAttribute("aria-expanded") === "true";
      items.slice(5).forEach((item) => {
        item.hidden = open;
      });
      button.setAttribute("aria-expanded", String(!open));
      button.textContent = open
        ? `See everything in ${name}`
        : `Show fewer ${name} features`;
    });
    list.after(button);
  });
})();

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
    const [field, office] = inputs;
    // One Field seat is included for a company with an Office seat.
    const free = seatCount(office) >= 1 && seatCount(field) >= 1 ? Number(field.dataset.price) : 0;
    const monthly =
      inputs.reduce((total, input) => total + seatCount(input) * Number(input.dataset.price), 0) -
      free;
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
