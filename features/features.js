(() => {
  const filters = document.querySelector(".feature-filters");
  const cards = [...document.querySelectorAll(".feature-card")];
  if (!filters || !cards.length) return;

  const buttons = [...filters.querySelectorAll("[data-filter]")];
  const status = document.querySelector(".filter-status");
  function showCategory(category) {
    let visible = 0;
    cards.forEach((card) => {
      const matches =
        category === "all" ||
        card.dataset.category.split(" ").includes(category);
      card.hidden = !matches;
      if (matches) visible += 1;
    });
    buttons.forEach((button) => {
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.filter === category),
      );
    });
    status.textContent = `Showing ${visible} of ${cards.length} features`;
  }
  buttons.forEach((button) => {
    button.addEventListener("click", () => showCategory(button.dataset.filter));
  });
  // Deep links remain usable even after a visitor has narrowed the feature list.
  window.addEventListener("hashchange", () => {
    const target = cards.find((card) => `#${card.id}` === location.hash);
    if (target?.hidden) {
      showCategory("all");
      target.scrollIntoView();
    }
  });
  filters.hidden = false;
  showCategory("all");
})();

/* Screens gallery: open a screen full size. Without JS the link opens the image itself. */
(function () {
  var links = document.querySelectorAll(".screens a.shot");
  if (!links.length || typeof HTMLDialogElement !== "function") return;
  if (document.querySelector("dialog.shot-viewer")) return;
  var d = document.createElement("dialog");
  d.className = "shot-viewer";
  d.innerHTML = '<button type="button" aria-label="Close">\u00d7</button><p></p>';
  document.body.appendChild(d);
  // The image is added on first open, so the page never holds an <img> with no src.
  var img = document.createElement("img"), cap = d.querySelector("p");
  d.addEventListener("click", function () { d.close(); });
  links.forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      var src = a.querySelector("img"), fc = a.closest("figure") && a.closest("figure").querySelector("figcaption");
      img.src = a.getAttribute("href");
      img.alt = src ? src.alt : "";
      if (!img.isConnected) d.insertBefore(img, cap);
      cap.textContent = fc ? fc.textContent : "";
      d.showModal();
    });
  });
})();
