const productDetailSlugs = {
  "product-1786181739130": "zoon-hlp-r-o-46",
  "product-1786181340087": "zoon-dx-cf-4-20w-50",
  "product-1786178288823": "zoon-dx-cf-4-15w-40",
  "product-1786177858298": "zoon-dl-ci-4-15w-40",
  "product-1786175113295": "zoon-dl-ci-4-10w-40",
  "product-1786105646603": "zoon-gs-sl-5w-30",
  "x9000-0w20": "zoon-mg-sq-0w-20",
  "x9000-5w30": "zoon-mg-sq-5w-30",
  "x7000-5w40": "zoon-mg-sq-5w-40",
  "x7000-10w40": "zoon-fx-sl-10w-40",
  "truckd-15w40": "zoon-mg-sq-10w-40",
  "atf-z6": "zoon-vi-atf-dexron-vi",
  "product-1786107323470": "zoon-zx-sp-5w-40",
  "product-1786107169142": "zoon-mx-sp-10w-40",
  "product-1786106996862": "zoon-hb-sp-0w-20",
  "product-1786106870071": "zoon-jx-sl-5w-40",
  "product-1786105872060": "zoon-gx-sp-5w-30",
  ...Object.fromEntries(LABEL_CATALOGUE_PRODUCTS.map(product => [product.id, product.id]))
};
/* ============================================================
   ZOON — shared runtime: header/footer injection, language,
   scroll animations, counters, product & news modals.
   Each page sets <body data-page="..."> for active nav state.
   ============================================================ */

/* ---------- header & footer templates ---------- */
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
      <img src="assets/img/logo.png" alt="ZOON — Made in Korea">
    </a>
    <nav class="main-nav" id="mainNav">
      ${nav.map(([href, key, id]) =>
        `<a href="${href}" class="${page === id ? "active" : ""}" data-i18n="${key}"></a>`).join("")}
      <a href="partnership.html" class="btn btn-gold nav-cta" data-i18n="nav.becomePartner"></a>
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
          <img src="assets/img/logo.png" alt="ZOON — Made in Korea">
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

/* ---------- editable content (loaded from Supabase) ----------
   The admin panel (admin.html) writes directly to Supabase tables
   (see supabase/setup.sql). Every visitor's page load queries those
   same tables (read-only, via Row Level Security) and reassembles a
   content object with the exact shape the rest of this file expects.
   If Supabase is unreachable, the site falls back to the built-in
   defaults in data.js/i18n.js. */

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

  if (Array.isArray(c.products) && c.products.length) {
    const liveIds = new Set(c.products.map(product => product.id));
    const bundledProducts = LABEL_CATALOGUE_PRODUCTS.filter(product => !liveIds.has(product.id));
    PRODUCTS.splice(0, PRODUCTS.length, ...c.products, ...bundledProducts);
  }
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
  try {
    const [
      heroRes, statsRes, productsRes, newsRes, teamRes,
      settingsRes, oemRes, specsRes, cardsRes, seoRes
    ] = await Promise.all([
      sb.from("hero_slides").select("*").order("id"),
      sb.from("stats").select("*").order("id"),
      sb.from("products").select("*").order("sort_order"),
      sb.from("news").select("*").order("date", { ascending: false }),
      sb.from("team_members").select("*").order("id"),
      sb.from("settings").select("*").eq("id", 1).maybeSingle(),
      sb.from("cert_oem").select("*").order("id"),
      sb.from("cert_specs").select("*").order("id"),
      sb.from("cert_cards").select("*").order("id"),
      sb.from("seo_pages").select("*")
    ]);
    if (heroRes.error) throw heroRes.error;

    const seoPages = {};
    (seoRes.data || []).forEach(p => {
      seoPages[p.page_key] = { title: p.title, description: p.description, keywords: p.keywords, noindex: p.noindex };
    });

    const s = settingsRes.data;

    return {
      hero: (heroRes.data || []).map(h => ({ kr: h.kr, title: h.title, sub: h.sub, image: h.image })),
      stats: (statsRes.data || []).map(x => ({ value: x.value, suffix: x.suffix, label: x.label })),
      products: (productsRes.data || []).map(p => ({
        id: p.id, name: p.name, visc: p.visc, oilType: p.oil_type, carType: p.car_type,
        liters: p.liters, hero: p.hero, images: p.images, desc: p.description, specs: p.specs,
        seo: { title: p.seo_title, description: p.seo_description, keywords: p.seo_keywords }
      })),
      news: (newsRes.data || []).map(n => ({
        id: n.id, kind: n.kind, date: n.date, image: n.image, youtubeId: n.youtube_id,
        title: n.title, excerpt: n.excerpt, body: n.body,
        seo: { title: n.seo_title, description: n.seo_description, keywords: n.seo_keywords }
      })),
      team: (teamRes.data || []).map(m => ({ photo: m.photo, name: m.name, role: m.role, kr: m.kr })),
      settings: s ? {
        brandFilmId: s.brand_film_id, email: s.email, phone: s.phone,
        partnersEmail: s.partners_email, address: s.address
      } : {},
      certs: {
        oem: (oemRes.data || []).map(o => ({ name: o.name, spec: o.spec })),
        specs: (specsRes.data || []).map(x => ({ name: x.name, desc: x.description, tag: x.tag })),
        cards: (cardsRes.data || []).map(x => ({ img: x.img, title: x.title, desc: x.description }))
      },
      seo: { pages: seoPages }
    };
  } catch (e) {
    console.error("Failed to load content from Supabase:", e);
    return null;
  }
}

/* ---------- client-side SEO (title/meta/JSON-LD) ----------
   With no server rendering the page, these are set after content
   loads. Search engines that execute JavaScript (Google's renderer
   does) will still index them; this is a deliberate trade-off the
   Vercel + Supabase, no-backend architecture accepts. */

function setMetaTag(name, content) {
  if (!content) return;
  let el = document.querySelector(`meta[name="${name}"]`);
  if (!el) { el = document.createElement("meta"); el.setAttribute("name", name); document.head.appendChild(el); }
  el.setAttribute("content", content);
}

function applyPageSEO(c) {
  const pageKey = document.body.dataset.page;
  const seo = c && c.seo && c.seo.pages && c.seo.pages[pageKey];
  if (!seo) return;
  const lang = getLang();
  const title = seo.title && (seo.title[lang] || seo.title.en);
  const desc = seo.description && (seo.description[lang] || seo.description.en);
  const kw = seo.keywords && (seo.keywords[lang] || seo.keywords.en);
  if (title) document.title = title;
  setMetaTag("description", desc);
  setMetaTag("keywords", kw);
  setMetaTag("robots", seo.noindex ? "noindex, nofollow" : "index, follow");
}

/* JSON-LD structured data for the catalogue/news listing pages —
   items open in an on-page modal rather than their own URL, so this
   is what lets Google associate rich Product/Article data with the
   page. Per-item SEO overrides (from the admin) take priority. */
function injectJsonLd(kind, items) {
  if (!items || !items.length) return;
  const entries = items.map((it, i) => {
    if (kind === "product") {
      const name = (it.seo && it.seo.title && it.seo.title.en) || `${it.name} ${it.visc}`;
      const description = (it.seo && it.seo.description && it.seo.description.en) || (it.desc && it.desc.en) || "";
      return {
        "@type": "ListItem", position: i + 1,
        item: { "@type": "Product", name, description, image: it.images && it.images[0], brand: { "@type": "Brand", name: "ZOON" } }
      };
    }
    const name = (it.seo && it.seo.title && it.seo.title.en) || (it.title && it.title.en);
    const description = (it.seo && it.seo.description && it.seo.description.en) || (it.excerpt && it.excerpt.en) || "";
    return {
      "@type": "ListItem", position: i + 1,
      item: { "@type": "NewsArticle", headline: name, description, image: it.image, datePublished: it.date }
    };
  });
  const schema = { "@context": "https://schema.org", "@type": "ItemList", itemListElement: entries };
  const old = document.getElementById("zoonJsonLd");
  if (old) old.remove();
  const script = document.createElement("script");
  script.type = "application/ld+json";
  script.id = "zoonJsonLd";
  script.textContent = JSON.stringify(schema);
  document.head.appendChild(script);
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
function productCardHTML(p, { badge = true } = {}) {
  return `
  <article class="product-card reveal" data-product="${p.id}">
    <div class="product-thumb">
      ${badge && OIL_TYPE_KEY[p.oilType] ? `<span class="product-type-badge">${t(OIL_TYPE_KEY[p.oilType])}</span>` : ""}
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
  const productTypes = [OIL_TYPE_KEY[p.oilType], ...p.carType.map(c => CAR_TYPE_KEY[c])].filter(Boolean);

  const html = `
  <div class="modal-product">
    <div class="gallery">
      <div class="gallery-main">
        <div class="gallery-track" id="galTrack">
          ${p.images.map((src,i) => `<img src="${src}" ${i===2 ? 'style="object-fit:contain;padding:5%;background:white"' : ""} alt="${p.name}">`).join("")}
        </div>
        ${p.images.length > 1 ? '<button class="gallery-arrow prev" id="galPrev">‹</button><button class="gallery-arrow next" id="galNext">›</button>' : ""}
      </div>
      <div class="gallery-thumbs" id="galThumbs">
        ${p.images.map((src, i) => `<img src="${src}" class="${i === 0 ? "active" : ""}" data-i="${i}" ${i===2 ? 'style="object-fit:contain;width:100%;height:auto;padding:8%;background:white"' : ""} alt="">`).join("")}
      </div>
    </div>
    <div class="pd-info">
      <div class="pd-type">${productTypes.map(t).join(" · ")}</div>
      <h3 class="pd-name">${p.name}</h3>
      <div class="pd-visc">${p.visc}</div>
      <p class="pd-desc">${tf(p.desc)}</p>
      <div class="pd-section-label">${t("cat.available")}</div>
      <div class="pd-liters">${p.liters.map(l => `<span class="liter-chip">${l}</span>`).join("")}</div>
      <div class="pd-section-label">${t("cat.specs")}</div>
      <table class="spec-table">
        ${p.specs.map(([k, v]) => `<tr><td>${t(k)}</td><td>${v}</td></tr>`).join("")}
      </table>
    </div>
  </div>
  ${productDetailSlugs[id] ? `<p><a class="btn btn-primary" href="/${productDetailSlugs[id]}${({ko:"-ko.html",ru:"-ru.html"})[getLang()] || ".html"}">${({en:"View details",ko:"자세히 보기",ru:"Подробнее"})[getLang()]}</a></p>` : ""}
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
  overlay.querySelector("#galPrev")?.addEventListener("click", () => go(idx - 1));
  overlay.querySelector("#galNext")?.addEventListener("click", () => go(idx + 1));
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
  const content = await loadContent();
  applyContent(content);
  applyPageSEO(content);
  const page = document.body.dataset.page;
  if (page === "catalogue") injectJsonLd("product", PRODUCTS);
  if (page === "news") injectJsonLd("news", NEWS);

  const header = document.querySelector(".site-header");
  if (header) header.innerHTML = buildHeader();
  const footer = document.querySelector(".site-footer");
  if (footer) footer.innerHTML = buildFooter();

  // live refresh when the admin panel (open in another tab) saves
  try {
    new BroadcastChannel("zoon-content").onmessage = (e) => {
      applyContent(e.data);
      applyPageSEO(e.data);
      if (page === "catalogue") injectJsonLd("product", PRODUCTS);
      if (page === "news") injectJsonLd("news", NEWS);
      if (footer) footer.innerHTML = buildFooter();
      applyLang();
    };
  } catch (err) { /* old browser — refresh manually */ }

  document.addEventListener("zoon:lang", () => applyPageSEO(window.SITE_CONTENT));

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
