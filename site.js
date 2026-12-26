// Preserve links to sections moved off the original homepage.
const legacySections = {
  features: "/features/",
  certificates: "/features/#coverage-title",
  faq: "/faqs/",
  roadmap: "/about/#roadmap",
  "see-it-working": "/how-it-works/",
  records: "/how-it-works/#records",
  "security-data": "/how-it-works/#security-data",
  "import-your-data": "/switching-to-compliar/",
  about: "/about/",
};
if (location.pathname === "/" || location.pathname === "/index.html") {
  const destination = legacySections[location.hash.slice(1)];
  if (destination) location.replace(destination);
}
const menu = document.querySelector(".mobile-menu");
if (menu) {
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.open) {
      menu.open = false;
      menu.querySelector("summary").focus();
    }
  });
  document.addEventListener("click", (event) => {
    if (!menu.contains(event.target) || event.target.closest("a"))
      menu.open = false;
  });
}

// Header dropdowns (Disciplines & Trades, Tools): click, hover and keyboard.
(() => {
  const toggles = [...document.querySelectorAll(".mega-toggle")];
  if (!toggles.length) return;
  const hovers = () => window.matchMedia("(hover: hover)").matches;
  const entries = toggles
    .map((toggle) => {
      const panel = document.getElementById(toggle.getAttribute("aria-controls"));
      const item = toggle.closest(".has-mega");
      return panel && item ? { toggle, panel, item } : null;
    })
    .filter(Boolean);

  function closeAll(except) {
    entries.forEach(({ toggle, panel }) => {
      if (toggle === except) return;
      toggle.setAttribute("aria-expanded", "false");
      panel.hidden = true;
    });
  }

  entries.forEach(({ toggle, panel, item }) => {
    let timer;
    // True while the panel is open only because the pointer hovered over it.
    let openedByHover = false;
    function set(open) {
      if (open) closeAll(toggle);
      else openedByHover = false;
      toggle.setAttribute("aria-expanded", String(open));
      panel.hidden = !open;
    }
    toggle.addEventListener("click", () => {
      // Hover has already opened the panel, so the first click keeps it open
      // rather than toggling it shut under the pointer.
      if (openedByHover && !panel.hidden) {
        openedByHover = false;
        return;
      }
      set(panel.hidden);
    });
    item.addEventListener("mouseenter", () => {
      clearTimeout(timer);
      if (!hovers()) return;
      if (panel.hidden) openedByHover = true;
      set(true);
    });
    item.addEventListener("mouseleave", () => {
      if (hovers()) timer = setTimeout(() => set(false), 120);
    });
    item.addEventListener("focusout", (event) => {
      if (!item.contains(event.relatedTarget)) set(false);
    });
    panel.addEventListener("click", (event) => {
      if (event.target.closest("a, [data-standards-modal-open]")) set(false);
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      const openEntry = entries.find(({ panel }) => !panel.hidden);
      if (openEntry) {
        closeAll();
        openEntry.toggle.focus();
      }
    }
  });
  document.addEventListener("click", (event) => {
    if (!entries.some(({ item }) => item.contains(event.target))) closeAll();
  });
})();

// Screenshot lightbox for pages that do not already provide one.
(() => {
  const shots = document.querySelectorAll("a.shot");
  if (!shots.length || typeof HTMLDialogElement !== "function") return;
  if (document.querySelector("dialog.shot-viewer")) return;
  const d = document.createElement("dialog");
  d.className = "shot-viewer";
  d.innerHTML = '<button type="button" aria-label="Close">\u00d7</button><p></p>';
  document.body.appendChild(d);
  const cap = d.querySelector("p");
  let img = null;
  d.addEventListener("click", () => d.close());
  shots.forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      const src = a.querySelector("img");
      const fc =
        a.closest("figure") &&
        a.closest("figure").querySelector("figcaption strong, figcaption");
      if (!img) {
        img = document.createElement("img");
        d.insertBefore(img, cap);
      }
      img.src = a.getAttribute("href");
      img.alt = src ? src.alt : "";
      cap.textContent = fc ? fc.textContent : src ? src.alt : "";
      d.showModal();
    });
  });
})();
