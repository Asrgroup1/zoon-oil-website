/* ============================================================
   ZOON — shared runtime: header/footer injection, language,
   scroll animations, counters, product & news modals.
   Each page sets <body data-page="..."> for active nav state.
   ============================================================ */

/* ---------- header & footer templates ---------- */
const DROP_SVG = `
<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="lgDrop" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#FF5A60"/><stop offset="1" stop-color="#B01E24"/>
  </linearGradient></defs>
  <path d="M20 3 C 13 14 9 20 9 26 a11 11 0 0 0 22 0 C 31 20 27 14 20 3 Z" fill="url(#lgDrop)"/>
  <path d="M15 26 a5 5 0 0 0 5 5" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" fill="none"/>
</svg>`;

function buildHeader() {
  const page = document.body.dataset.page || "";
  const nav = [
    ["index.html", "nav.home", "home"],
    ["about.html", "nav.about", "about"],
    ["catalogue.html", "nav.catalogue", "catalogue"],
    ["news.html", "nav.news", "news"],
    ["partnership.html", "nav.partnership", "partnership"],
    ["certifications.html", "nav.certifications", "certifications"]
  ];
  return `
  <div class="container header-inner">
    <a class="logo" href="index.html">
      <span class="drop">${DROP_SVG}</span>
      <span>ZOON<span class="kr-sub">존 모터 오일</span></span>
    </a>
    <nav class="main-nav" id="mainNav">
      ${nav.map(([href, key, id]) =>
        `<a href="${href}" class="${page === id ? "active" : ""}" data-i18n="${key}"></a>`).join("")}
    </nav>
    <div class="header-right">
      <div class="lang-switch">
        <button data-lang="en">EN</button>
        <button data-lang="ko">한국어</button>
        <button data-lang="ru">РУ</button>
      </div>
      <a href="partnership.html" class="btn btn-gold header-cta" data-i18n="nav.becomePartner"></a>
      <button class="burger" id="burger" aria-label="Menu"><span></span><span></span><span></span></button>
    </div>
  </div>`;
}

function buildFooter() {
  const st = (window.SITE_CONTENT && window.SITE_CONTENT.settings) || {};
  const email = st.email || "info@zoonoil.kr";
  const phone = st.phone || "+82 2 555 0142";
  return `
  <div class="container">
    <div class="footer-grid">
      <div class="footer-brand">
        <a class="logo" href="index.html">
          <span class="drop">${DROP_SVG}</span>
          <span>ZOON<span class="kr-sub">존 모터 오일</span></span>
        </a>
        <p data-i18n="footer.tagline"></p>
      </div>
      <div class="footer-col">
        <h5 data-i18n="footer.pages"></h5>
        <ul>
          <li><a href="about.html" data-i18n="nav.about"></a></li>
          <li><a href="news.html" data-i18n="nav.news"></a></li>
          <li><a href="partnership.html" data-i18n="nav.partnership"></a></li>
          <li><a href="certifications.html" data-i18n="nav.certifications"></a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h5 data-i18n="footer.products"></h5>
        <ul>
          <li><a href="catalogue.html?oil=fullsyn" data-i18n="cat.fullsyn"></a></li>
          <li><a href="catalogue.html?oil=semisyn" data-i18n="cat.semisyn"></a></li>
          <li><a href="catalogue.html?car=commercial" data-i18n="cat.commercial"></a></li>
          <li><a href="catalogue.html?oil=atf" data-i18n="cat.atf"></a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h5 data-i18n="footer.contact"></h5>
        <p class="addr" data-i18n="footer.addr"></p>
        <p class="addr">${email}<br>${phone}</p>
      </div>
    </div>
    <div class="footer-bottom">
      <span data-i18n="footer.rights"></span>
      <span data-i18n="footer.made"></span>
    </div>
  </div>
  <div class="footer-kr">존</div>`;
}

/* ---------- editable content (loaded from /api/content) ----------
   The admin panel (admin.html) saves everything to content.json via
   server.js. If the API is unreachable (e.g. plain static hosting),
   the site silently falls back to the defaults in data.js/i18n.js. */

window.SITE_CONTENT = null;

/* "**text**" → red highlight, newline → <br> (used for hero titles) */
function mdToHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/\*\*(.+?)\*\*/g, "<span class='gold'>$1</span>")
    .replace(/\n/g, "<br>");
}

/* plain text with blank lines → <p> paragraphs (news bodies) */
function toParas(s) {
  s = String(s);
  if (/<\s*(p|div|br|h\d|ul|ol)/i.test(s)) return s; // already HTML
  return s.trim().split(/\n{2,}/)
    .map(p => `<p>${p.replace(/\n/g, "<br>")}</p>`).join("");
}

function applyContent(c) {
  if (!c) return;
  window.SITE_CONTENT = c;

  if (Array.isArray(c.products) && c.products.length) { PRODUCTS.length = 0; PRODUCTS.push(...c.products); }
  if (Array.isArray(c.news)) { NEWS.length = 0; NEWS.push(...c.news); }
  if (Array.isArray(c.team) && c.team.length) { TEAM.length = 0; TEAM.push(...c.team); }

  // hero slide texts → override i18n keys; images → swap banner src
  if (Array.isArray(c.hero)) {
    const bgs = document.querySelectorAll(".hero-slide .hero-bg");
    c.hero.forEach((s, i) => {
      LANGS.forEach(l => {
        if (s.kr && s.kr[l] != null) I18N[l][`hero.s${i + 1}.kr`] = s.kr[l];
        if (s.title && s.title[l]) I18N[l][`hero.s${i + 1}.title`] = mdToHtml(s.title[l]);
        if (s.sub && s.sub[l] != null) I18N[l][`hero.s${i + 1}.sub`] = s.sub[l];
      });
      if (s.image && bgs[i] && bgs[i].getAttribute("src") !== s.image) bgs[i].src = s.image;
    });
  }

  // statistics: numbers + labels (index & about pages have 4 .stat-num each)
  if (Array.isArray(c.stats)) {
    const keys = ["stats.years", "stats.countries", "stats.products", "stats.partners"];
    c.stats.forEach((st, i) => {
      LANGS.forEach(l => { if (st.label && st.label[l]) I18N[l][keys[i]] = st.label[l]; });
    });
    document.querySelectorAll(".stat-num").forEach((el, i) => {
      const st = c.stats[i % 4];
      if (!st) return;
      el.dataset.count = st.value;
      if (st.suffix) el.dataset.suffix = st.suffix; else delete el.dataset.suffix;
    });
  }

  // settings: address (footer), brand film video
  if (c.settings) {
    if (c.settings.address) {
      const addr = String(c.settings.address).replace(/\n/g, "<br>");
      LANGS.forEach(l => { I18N[l]["footer.addr"] = addr; });
    }
    const bf = document.getElementById("brandFilm");
    if (bf && c.settings.brandFilmId) {
      bf.src = `https://www.youtube.com/embed/${c.settings.brandFilmId}`;
    }
  }
}

async function loadContent() {
  // admin server API first, then plain content.json (static hosting),
  // then null → built-in defaults from data.js/i18n.js
  for (const url of ["/api/content", "content.json"]) {
    try {
      const r = await fetch(url, { cache: "no-store" });
      if (r.ok) return await r.json();
    } catch (e) { /* try next source */ }
  }
  return null;
}

/* ---------- scroll reveal ---------- */
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add("visible");
      revealObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });

/* call again after any dynamic re-render (e.g. language switch) */
function observeReveals() {
  document.querySelectorAll(".reveal:not(.visible)").forEach(el => revealObserver.observe(el));
}

/* ---------- animated counters ---------- */
function initCounters() {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      io.unobserve(el);
      const target = parseInt(el.dataset.count, 10);
      const suffix = el.dataset.suffix || "";
      const dur = 1800;
      const start = performance.now();
      function tick(now) {
        const p = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.5 });
  document.querySelectorAll("[data-count]").forEach(el => io.observe(el));
}

/* ---------- modal helpers ---------- */
function openModal(html, cssClass) {
  closeModal();
  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";
  overlay.id = "zoonModal";
  overlay.innerHTML = `
    <div class="modal ${cssClass || ""}">
      <button class="modal-close" aria-label="Close">✕</button>
      ${html}
    </div>`;
  document.body.appendChild(overlay);
  document.body.style.overflow = "hidden";
  requestAnimationFrame(() => requestAnimationFrame(() => overlay.classList.add("open")));
  overlay.addEventListener("click", e => {
    if (e.target === overlay || e.target.closest(".modal-close")) closeModal();
  });
  document.addEventListener("keydown", escClose);
  return overlay;
}
function escClose(e) { if (e.key === "Escape") closeModal(); }

/* while a product/news modal is open, the tab title reflects that item
   (using its SEO override if the admin set one) — restored on close */
let _prevDocTitle = null;
function setModalTitle(title) {
  if (!title) return;
  if (_prevDocTitle === null) _prevDocTitle = document.title;
  document.title = title;
}

function closeModal() {
  const overlay = document.getElementById("zoonModal");
  if (!overlay) return;
  overlay.removeAttribute("id"); // free the id so a new modal can claim it during the fade-out
  overlay.classList.remove("open");
  document.body.style.overflow = "";
  document.removeEventListener("keydown", escClose);
  setTimeout(() => overlay.remove(), 350);
  if (_prevDocTitle !== null) { document.title = _prevDocTitle; _prevDocTitle = null; }
}

/* ---------- product card & modal (shared by home + catalogue) ---------- */
function productCardHTML(p) {
  return `
  <article class="product-card reveal" data-product="${p.id}">
    <div class="product-thumb">
      <span class="product-type-badge">${t(OIL_TYPE_KEY[p.oilType])}</span>
      <img src="${p.images[0]}" alt="${p.name} ${p.visc}" loading="lazy">
    </div>
    <div class="product-info">
      <div class="product-name">${p.name}</div>
      <div class="product-visc">${p.visc}</div>
      <div class="product-meta">${p.carType.map(c => t(CAR_TYPE_KEY[c])).join(" · ")}</div>
      <span class="product-open">${t("products.details")} <span class="arrow">→</span></span>
    </div>
  </article>`;
}

function openProductModal(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;
  const related = PRODUCTS.filter(x => x.id !== id).slice(0, 4);

  const html = `
  <div class="modal-product">
    <div class="gallery">
      <div class="gallery-main">
        <div class="gallery-track" id="galTrack">
          ${p.images.map(src => `<img src="${src}" alt="${p.name}">`).join("")}
        </div>
        <button class="gallery-arrow prev" id="galPrev">‹</button>
        <button class="gallery-arrow next" id="galNext">›</button>
      </div>
      <div class="gallery-thumbs" id="galThumbs">
        ${p.images.map((src, i) => `<img src="${src}" class="${i === 0 ? "active" : ""}" data-i="${i}" alt="">`).join("")}
      </div>
    </div>
    <div class="pd-info">
      <div class="pd-type">${t(OIL_TYPE_KEY[p.oilType])} · ${p.carType.map(c => t(CAR_TYPE_KEY[c])).join(" · ")}</div>
      <h3 class="pd-name">${p.name}</h3>
      <div class="pd-visc">${p.visc}</div>
      <p class="pd-desc">${tf(p.desc)}</p>
      <div class="pd-section-label">${t("cat.available")}</div>
      <div class="pd-liters">${p.liters.map(l => `<span class="liter-chip">${l}</span>`).join("")}</div>
      <div class="pd-section-label">${t("cat.specs")}</div>
      <table class="spec-table">
        ${p.specs.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join("")}
      </table>
    </div>
  </div>
  <div class="modal-related">
    <h4>${t("cat.related")}</h4>
    <div class="related-row">
      ${related.map(r => `
        <div class="related-item" data-product="${r.id}">
          <img src="${r.images[0]}" alt="${r.name}" loading="lazy">
          <div class="ri-body">
            <div class="ri-name">${r.name}</div>
            <div class="ri-visc">${r.visc}</div>
          </div>
        </div>`).join("")}
    </div>
  </div>`;

  const overlay = openModal(html);
  const seoTitle = p.seo && p.seo.title && tf(p.seo.title);
  setModalTitle(seoTitle ? `${seoTitle} — ZOON` : `${p.name} ${p.visc} — ZOON`);

  // 4-photo slider
  let idx = 0;
  const track = overlay.querySelector("#galTrack");
  const thumbs = overlay.querySelectorAll("#galThumbs img");
  function go(i) {
    idx = (i + p.images.length) % p.images.length;
    track.style.transform = `translateX(-${idx * 100}%)`;
    thumbs.forEach((th, n) => th.classList.toggle("active", n === idx));
  }
  overlay.querySelector("#galPrev").addEventListener("click", () => go(idx - 1));
  overlay.querySelector("#galNext").addEventListener("click", () => go(idx + 1));
  thumbs.forEach(th => th.addEventListener("click", () => go(+th.dataset.i)));

  // related products open their own modal
  overlay.querySelectorAll(".related-item").forEach(el =>
    el.addEventListener("click", () => openProductModal(el.dataset.product)));
}

/* ---------- news card & modal (shared by home + news page) ---------- */
function newsCardHTML(n, delayClass) {
  const isVideo = n.kind === "video";
  const dateStr = new Date(n.date).toLocaleDateString(
    getLang() === "ko" ? "ko-KR" : getLang() === "ru" ? "ru-RU" : "en-GB",
    { year: "numeric", month: "long", day: "numeric" });
  return `
  <article class="news-card reveal ${delayClass || ""}" data-news="${n.id}">
    <div class="news-thumb">
      <span class="news-kind ${isVideo ? "video" : ""}">${t(isVideo ? "news.video" : "news.article")}</span>
      <img src="${n.image}" alt="" loading="lazy">
      ${isVideo ? `<div class="play-badge"><span>▶</span></div>` : ""}
    </div>
    <div class="news-body">
      <span class="news-date">${dateStr}</span>
      <h3 class="news-title">${tf(n.title)}</h3>
      <p class="news-excerpt">${tf(n.excerpt)}</p>
      <span class="news-more">${t(isVideo ? "news.watch" : "news.readMore")} →</span>
    </div>
  </article>`;
}

function openNewsModal(id) {
  const n = NEWS.find(x => x.id === id);
  if (!n) return;
  const dateStr = new Date(n.date).toLocaleDateString(
    getLang() === "ko" ? "ko-KR" : getLang() === "ru" ? "ru-RU" : "en-GB",
    { year: "numeric", month: "long", day: "numeric" });
  const hero = n.kind === "video"
    ? `<iframe src="https://www.youtube.com/embed/${n.youtubeId}" title="${tf(n.title)}"
         allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
         allowfullscreen></iframe>`
    : `<img src="${n.image}" alt="">`;

  openModal(`
  <div class="modal-news">
    <div class="mn-hero">${hero}</div>
    <span class="mn-date">${dateStr}</span>
    <h2>${tf(n.title)}</h2>
    <div class="mn-body">${toParas(tf(n.body))}</div>
  </div>`);
  const seoTitle = n.seo && n.seo.title && tf(n.seo.title);
  setModalTitle(seoTitle ? `${seoTitle} — ZOON` : `${tf(n.title)} — ZOON`);
}

/* ---------- team grid (home + about) ---------- */
function renderTeam(containerId) {
  const el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = TEAM.map((m, i) => `
    <article class="team-card reveal d${i}">
      <div class="team-photo"><img src="${m.photo}" alt="${tf(m.name)}" loading="lazy"></div>
      <div class="team-info">
        <div class="team-name">${tf(m.name)}</div>
        <div class="team-role">${tf(m.role)}</div>
        <div class="team-kr">${m.kr}</div>
      </div>
    </article>`).join("");
}

/* ---------- global click delegation ---------- */
document.addEventListener("click", e => {
  const prod = e.target.closest("[data-product]");
  if (prod && !e.target.closest(".modal")) { openProductModal(prod.dataset.product); return; }
  const news = e.target.closest("[data-news]");
  if (news) { openNewsModal(news.dataset.news); return; }
});

/* ---------- boot ---------- */
document.addEventListener("DOMContentLoaded", async () => {
  // load editable content first so header/footer/pages render with it
  applyContent(await loadContent());

  const header = document.querySelector(".site-header");
  if (header) header.innerHTML = buildHeader();
  const footer = document.querySelector(".site-footer");
  if (footer) footer.innerHTML = buildFooter();

  // live refresh when the admin panel (open in another tab) saves
  try {
    new BroadcastChannel("zoon-content").onmessage = (e) => {
      applyContent(e.data);
      if (footer) footer.innerHTML = buildFooter();
      applyLang();
    };
  } catch (err) { /* old browser — refresh manually */ }

  // language switch
  document.querySelectorAll(".lang-switch button").forEach(b =>
    b.addEventListener("click", () => setLang(b.dataset.lang)));

  // sticky header state
  const onScroll = () => header && header.classList.toggle("scrolled", window.scrollY > 30);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // mobile menu
  const burger = document.getElementById("burger");
  const nav = document.getElementById("mainNav");
  if (burger && nav) {
    burger.addEventListener("click", () => {
      burger.classList.toggle("open");
      nav.classList.toggle("open");
    });
  }

  applyLang();
  observeReveals();
  initCounters();
});
