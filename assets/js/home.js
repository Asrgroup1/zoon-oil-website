/* ============================================================
   ZOON — homepage: hero slider + dynamic sections
   ============================================================ */

/* ---------- hero slider ---------- */
(function initHeroSlider() {
  document.addEventListener("DOMContentLoaded", () => {
    const slider = document.getElementById("heroSlider");
    if (!slider) return;
    const slides = [...slider.querySelectorAll(".hero-slide")];
    const dotsWrap = document.getElementById("heroDots");
    const INTERVAL = 6000;
    let current = 0;
    let timer = null;

    dotsWrap.innerHTML = slides.map((_, i) =>
      `<button class="hero-dot ${i === 0 ? "active" : ""}" data-i="${i}" aria-label="Slide ${i + 1}"><span class="fill"></span></button>`
    ).join("");
    const dots = [...dotsWrap.querySelectorAll(".hero-dot")];

    function show(i) {
      current = (i + slides.length) % slides.length;
      slides.forEach((s, n) => s.classList.toggle("active", n === current));
      dots.forEach((d, n) => {
        d.classList.remove("active");
        // restart the progress-fill animation
        void d.offsetWidth;
        if (n === current) d.classList.add("active");
      });
    }
    function next() { show(current + 1); }
    function restart() {
      clearInterval(timer);
      timer = setInterval(next, INTERVAL);
    }

    dots.forEach(d => d.addEventListener("click", () => { show(+d.dataset.i); restart(); }));
    document.getElementById("heroPrev").addEventListener("click", () => { show(current - 1); restart(); });
    document.getElementById("heroNext").addEventListener("click", () => { show(current + 1); restart(); });

    // swipe support
    let touchX = null;
    slider.addEventListener("touchstart", e => { touchX = e.touches[0].clientX; }, { passive: true });
    slider.addEventListener("touchend", e => {
      if (touchX === null) return;
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) { show(current + (dx < 0 ? 1 : -1)); restart(); }
      touchX = null;
    }, { passive: true });

    restart();
  });
})();

/* ---------- dynamic sections (re-rendered on language change) ---------- */
function renderHome() {
  const prodWrap = document.getElementById("heroProducts");
  if (prodWrap) {
    prodWrap.innerHTML = PRODUCTS.filter(p => p.hero).slice(0, 4).map(p => productCardHTML(p, { badge: false })).join("");
  }

  const newsWrap = document.getElementById("homeNews");
  if (newsWrap) {
    const latest = [...NEWS].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
    newsWrap.innerHTML = latest.map((n, i) => newsCardHTML(n, `d${i}`)).join("");
  }

  renderTeam("teamGrid");
  observeReveals();
}

document.addEventListener("zoon:lang", renderHome);
