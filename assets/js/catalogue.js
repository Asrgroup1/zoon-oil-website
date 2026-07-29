/* ============================================================
   ZOON — catalogue: filtering by oil type & vehicle type.
   Supports deep links: catalogue.html?oil=fullsyn&car=suv
   ============================================================ */

const catState = { oil: "all", car: "all" };

/* read filters from URL (footer / category card deep links) */
(function initFromURL() {
  const q = new URLSearchParams(location.search);
  const oil = q.get("oil"), car = q.get("car");
  if (oil && OIL_TYPE_KEY[oil]) catState.oil = oil;
  if (car && CAR_TYPE_KEY[car]) catState.car = car;
})();

function renderCatalogue() {
  const grid = document.getElementById("catalogueGrid");
  if (!grid) return;

  const list = PRODUCTS.filter(p =>
    (catState.oil === "all" || p.oilType === catState.oil) &&
    (catState.car === "all" || p.carType.includes(catState.car))
  );

  grid.innerHTML = list.map(productCardHTML).join("");
  // catalogue re-renders on every filter click — show cards immediately
  grid.querySelectorAll(".reveal").forEach(el => el.classList.add("visible"));

  const count = document.getElementById("prodCount");
  if (count) count.textContent = list.length;

  // sync pill active states (also handles URL-preset filters)
  document.querySelectorAll("#oilFilter .pill").forEach(b =>
    b.classList.toggle("active", b.dataset.val === catState.oil));
  document.querySelectorAll("#carFilter .pill").forEach(b =>
    b.classList.toggle("active", b.dataset.val === catState.car));
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("#oilFilter .pill").forEach(b =>
    b.addEventListener("click", () => { catState.oil = b.dataset.val; renderCatalogue(); }));
  document.querySelectorAll("#carFilter .pill").forEach(b =>
    b.addEventListener("click", () => { catState.car = b.dataset.val; renderCatalogue(); }));
});

document.addEventListener("zoon:lang", renderCatalogue);
