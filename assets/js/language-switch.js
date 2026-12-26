/* Native details and language links still work with scripts disabled. */
(() => {
  const picker = document.querySelector("details.pratt-language");
  if (!picker) return;
  const toggle = picker.querySelector("summary");
  const closeOutside = (event) => {
    if (picker.open && !picker.contains(event.target)) picker.open = false;
  };
  document.addEventListener("click", closeOutside, true);
  document.addEventListener("focusin", closeOutside);
  document.addEventListener("keydown", (event) => {
    if (picker.open && event.key === "Escape") {
      picker.open = false;
      toggle.focus();
    }
  });
  toggle.addEventListener("click", () => {
    if (picker.open) return;
    const header = document.querySelector("header.has-header-utility");
    const button = header?.querySelector('.menu-toggle[aria-expanded="true"], .menu[aria-expanded="true"]');
    if (button) button.click();
    header?.querySelectorAll("details.lp-category-nav[open]").forEach((menu) => { menu.open = false; });
    header?.querySelectorAll("[data-nav-dropdown].open").forEach((dropdown) => {
      dropdown.classList.remove("open");
      dropdown.querySelector("[data-nav-toggle]")?.setAttribute("aria-expanded", "false");
    });
  });
})();
