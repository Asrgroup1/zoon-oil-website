/* ============================================================
   ZOON Admin — content manager
   Loads content from Supabase tables, edits it in memory, saves
   back with a full-replace per table. Requires Supabase Auth login
   (see the #loginScreen gate below). Open site tabs update live
   through BroadcastChannel("zoon-content").
   ============================================================ */

let C = null;            // content being edited
let LANG = "en";         // editing language for multilingual fields
let SEC = "dashboard";   // current section
let DIRTY = false;
let LEADS = [];

const LANG_NAMES = { en: "English", ko: "한국어", ru: "Русский" };
const OIL_TYPES = { fullsyn: "Full Synthetic", semisyn: "Semi Synthetic", mineral: "Mineral", atf: "ATF / Gear" };
const CAR_TYPES = { passenger: "Passenger Car", suv: "SUV / 4x4", commercial: "Commercial / Truck", moto: "Motorcycle" };
const SECTIONS = {
  dashboard: ["🏠", "Dashboard"],
  hero: ["🎬", "Hero Slides"],
  stats: ["📊", "Statistics"],
  products: ["🛢️", "Products"],
  news: ["📰", "News"],
  team: ["👥", "Team"],
  certs: ["🏅", "Certifications"],
  seo: ["🔍", "SEO"],
  settings: ["⚙️", "Settings"],
  leads: ["📥", "Applications"]
};
const SEO_PAGE_NAMES = {
  home: "Homepage (index.html)",
  about: "About Us (about.html)",
  catalogue: "Catalogue (catalogue.html)",
  news: "News (news.html)",
  partnership: "Partnership (partnership.html)",
  certifications: "Certifications (certifications.html)"
};

const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function h(html) {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

function markDirty() {
  DIRTY = true;
  $("#saveBar").classList.add("show");
  $("#saveTop").disabled = false;
}
function clearDirty() {
  DIRTY = false;
  $("#saveBar").classList.remove("show");
  $("#saveTop").disabled = true;
}

function toast(msg, isErr) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.toggle("err", !!isErr);
  el.classList.add("show");
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove("show"), 2600);
}

/* ---------- field builders ---------- */

/* plain single-value input bound to obj[key] */
function field(obj, key, label, opts = {}) {
  const val = obj[key] ?? "";
  const el = h(`
    <div class="field">
      <label>${label}${opts.langTag ? `<span class="lang-tag">${LANG.toUpperCase()}</span>` : ""}</label>
      ${opts.textarea
        ? `<textarea rows="${opts.rows || 3}">${esc(val)}</textarea>`
        : `<input type="${opts.type || "text"}" value="${esc(val)}">`}
      ${opts.hint ? `<div class="hint">${opts.hint}</div>` : ""}
    </div>`);
  el.querySelector("input, textarea").addEventListener("input", e => {
    obj[key] = opts.type === "number" ? Number(e.target.value) : e.target.value;
    markDirty();
    if (opts.onInput) opts.onInput(e.target.value);
  });
  return el;
}

/* multilingual input: binds to obj[key][LANG]; obj[key] created if missing */
function i18nField(obj, key, label, opts = {}) {
  if (!obj[key] || typeof obj[key] !== "object") obj[key] = { en: "", ko: "", ru: "" };
  return field(obj[key], LANG, label, { ...opts, langTag: true });
}

/* image slot: preview + path input + upload button, bound to get()/set() */
function imgSlot(get, set, opts = {}) {
  const el = h(`
    <div class="img-slot ${opts.wide ? "wide" : ""}">
      <img src="${esc(get() || "")}" onerror="this.style.opacity=0.25" alt="">
      <input type="text" value="${esc(get() || "")}" placeholder="assets/img/...">
      <button type="button" class="up-btn">⬆ Upload image</button>
    </div>`);
  const img = el.querySelector("img");
  const inp = el.querySelector("input");
  inp.addEventListener("input", () => { set(inp.value); img.src = inp.value; img.style.opacity = 1; markDirty(); });
  el.querySelector(".up-btn").addEventListener("click", () => {
    const f = document.createElement("input");
    f.type = "file";
    f.accept = "image/*";
    f.onchange = async () => {
      const file = f.files[0];
      if (!file) return;
      try {
        const fileName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9_.-]+/g, "-")}`;
        const { error } = await sb.storage.from("zoon-images").upload(fileName, file, { upsert: false });
        if (error) throw error;
        const { data } = sb.storage.from("zoon-images").getPublicUrl(fileName);
        set(data.publicUrl);
        inp.value = data.publicUrl;
        img.src = data.publicUrl;
        img.style.opacity = 1;
        markDirty();
        toast("Image uploaded ✓");
      } catch (e) { toast("Upload failed: " + (e.message || e), true); }
    };
    f.click();
  });
  return el;
}

/* accordion item */
function acc({ thumb, title, sub, tag, tagDark, onDelete }, bodyBuilder) {
  const el = h(`
    <div class="acc">
      <div class="acc-head">
        ${thumb ? `<img class="acc-thumb" src="${esc(thumb)}" onerror="this.style.opacity=0.25" alt="">` : ""}
        <div><div class="acc-title">${esc(title)}</div><div class="acc-sub">${esc(sub || "")}</div></div>
        <span class="acc-spacer"></span>
        ${tag ? `<span class="acc-tag ${tagDark ? "dark" : ""}">${esc(tag)}</span>` : ""}
        ${onDelete ? `<button type="button" class="btn btn-danger btn-sm del">🗑</button>` : ""}
        <span class="acc-chev">▼</span>
      </div>
      <div class="acc-body"></div>
    </div>`);
  const head = el.querySelector(".acc-head");
  const body = el.querySelector(".acc-body");
  let built = false;
  head.addEventListener("click", e => {
    if (e.target.closest(".del")) return;
    el.classList.toggle("open");
    if (!built) { body.appendChild(bodyBuilder()); built = true; }
  });
  const delBtn = el.querySelector(".del");
  if (delBtn) delBtn.addEventListener("click", () => {
    if (confirm(`Delete "${title}"? This cannot be undone (until you discard changes).`)) {
      onDelete();
      markDirty();
      render();
    }
  });
  return el;
}

/* shared Title / Meta Description / Keywords block — used for per-page
   SEO settings and, embedded, for per-product / per-news SEO overrides */
function seoBlock(seoObj, opts = {}) {
  const wrap = h(`<div></div>`);
  if (opts.showNoindex) {
    const row = h(`
      <div class="field">
        <label>Qidiruv tizimlari uchun</label>
        <select>
          <option value="index">index — Google'da ko'rinsin</option>
          <option value="noindex">noindex — Google'dan yashirilsin</option>
        </select>
      </div>`);
    const sel = row.querySelector("select");
    sel.value = seoObj.noindex ? "noindex" : "index";
    sel.addEventListener("change", e => { seoObj.noindex = e.target.value === "noindex"; markDirty(); });
    wrap.appendChild(row);
  }
  wrap.appendChild(i18nField(seoObj, "title", "SEO sarlavha (Title)", {
    hint: opts.titleHint || "Google natijasida ko'k rangda chiqadigan sarlavha. Bo'sh bo'lsa, standart nom ishlatiladi."
  }));
  wrap.appendChild(i18nField(seoObj, "description", "Tavsif (Meta Description)", {
    textarea: true, rows: 2,
    hint: opts.descHint || "Sarlavha ostida chiqadigan qisqa matn — taxminan 150–160 belgi atrofida bo'lsin."
  }));
  wrap.appendChild(i18nField(seoObj, "keywords", "Kalit so'zlar (Keywords)", {
    hint: "Vergul bilan ajratib kiriting. Ixtiyoriy — zamonaviy Google buni deyarli hisobga olmaydi, lekin qo'yish zarar keltirmaydi."
  }));
  return wrap;
}

function intro(title, text) {
  return h(`<div class="page-intro"><h2>${title}</h2><p>${text}</p></div>`);
}

/* ---------- sections ---------- */

function renderDashboard(root) {
  root.appendChild(intro("Welcome back 👋",
    "This panel controls everything on the ZOON website. Pick a section on the left, edit the fields, then press Save — the site updates instantly. Use the flags at the top to edit each language."));

  const grid = h(`<div class="dash-grid"></div>`);
  const items = [
    ["🛢️", C.products.length, "Products", "products"],
    ["📰", C.news.length, "News posts", "news"],
    ["👥", C.team.length, "Team members", "team"],
    ["📥", LEADS.length, "Applications", "leads"]
  ];
  items.forEach(([ico, num, label, sec]) => {
    const d = h(`<div class="dash-stat"><div class="ds-ico">${ico}</div><div class="ds-num">${num}</div><div class="ds-label">${label}</div></div>`);
    d.addEventListener("click", () => go(sec));
    grid.appendChild(d);
  });
  root.appendChild(grid);

  root.appendChild(h(`
    <div class="card">
      <div class="card-title">💡 Quick tips</div>
      <ul style="display:grid;gap:10px;color:var(--dim);font-size:14px;padding-left:2px">
        <li>🌐 <b>Languages:</b> every text field has 3 versions — English, Korean, Russian. Switch with the flag buttons at the top and fill each one.</li>
        <li>🖼️ <b>Images:</b> press "Upload image" to add a photo from your computer, or type a path/URL directly.</li>
        <li>🎥 <b>Videos:</b> paste a YouTube link or video ID — the site embeds it automatically.</li>
        <li>💾 <b>Saving:</b> nothing changes on the site until you press Save. Discard brings back the last saved version.</li>
      </ul>
    </div>`));
}

function renderHero(root) {
  root.appendChild(intro("🎬 Hero Slides",
    "The three big banners at the top of the homepage. Each slide has a Korean accent line, a big title and a subtitle in 3 languages, plus a background image."));
  C.hero.forEach((s, i) => {
    const card = h(`<div class="card"><div class="card-title"><span class="num">${i + 1}</span> Slide ${i + 1}</div></div>`);
    const grid = h(`<div class="grid-2"></div>`);
    const left = h(`<div></div>`);
    left.appendChild(i18nField(s, "kr", "Small accent line (top)"));
    left.appendChild(i18nField(s, "title", "Big title", {
      textarea: true, rows: 3,
      hint: "Wrap words in <b>**stars**</b> to color them red. New line = line break."
    }));
    left.appendChild(i18nField(s, "sub", "Subtitle", { textarea: true, rows: 2 }));
    const right = h(`<div class="field"><label>Background image (recommended 1920×900)</label></div>`);
    right.appendChild(imgSlot(() => s.image, v => { s.image = v; }, { wide: true }));
    grid.appendChild(left);
    grid.appendChild(right);
    card.appendChild(grid);
    root.appendChild(card);
  });
}

function renderStats(root) {
  root.appendChild(intro("📊 Statistics",
    "The four animated numbers shown on the homepage and the About page."));
  C.stats.forEach((st, i) => {
    const card = h(`<div class="card"><div class="card-title"><span class="num">${i + 1}</span> Statistic ${i + 1}</div></div>`);
    const grid = h(`<div class="grid-3"></div>`);
    grid.appendChild(field(st, "value", "Number", { type: "number" }));
    grid.appendChild(field(st, "suffix", "Suffix", { hint: 'e.g. "+" → shows 30+' }));
    grid.appendChild(i18nField(st, "label", "Label"));
    card.appendChild(grid);
    root.appendChild(card);
  });
}

function productBody(p) {
  const wrap = h(`<div></div>`);
  const grid = h(`<div class="grid-3"></div>`);
  grid.appendChild(field(p, "name", "Product name"));
  grid.appendChild(field(p, "visc", "Viscosity / grade", { hint: "e.g. 5W-30" }));

  const sel = h(`
    <div class="field"><label>Oil type</label>
      <select>${Object.entries(OIL_TYPES).map(([k, v]) =>
        `<option value="${k}" ${p.oilType === k ? "selected" : ""}>${v}</option>`).join("")}</select>
    </div>`);
  sel.querySelector("select").addEventListener("change", e => { p.oilType = e.target.value; markDirty(); });
  grid.appendChild(sel);
  wrap.appendChild(grid);

  // vehicle types + show on homepage
  const carField = h(`<div class="field"><label>Vehicle types</label><div class="check-row"></div></div>`);
  const row = carField.querySelector(".check-row");
  Object.entries(CAR_TYPES).forEach(([k, v]) => {
    const on = p.carType.includes(k);
    const chip = h(`<label class="check-chip ${on ? "on" : ""}"><input type="checkbox" ${on ? "checked" : ""}>${v}</label>`);
    chip.querySelector("input").addEventListener("change", e => {
      if (e.target.checked) { if (!p.carType.includes(k)) p.carType.push(k); }
      else p.carType = p.carType.filter(x => x !== k);
      chip.classList.toggle("on", e.target.checked);
      markDirty();
    });
    row.appendChild(chip);
  });
  const heroChip = h(`<label class="check-chip ${p.hero ? "on" : ""}"><input type="checkbox" ${p.hero ? "checked" : ""}>⭐ Show on homepage</label>`);
  heroChip.querySelector("input").addEventListener("change", e => {
    p.hero = e.target.checked;
    heroChip.classList.toggle("on", e.target.checked);
    markDirty();
  });
  row.appendChild(heroChip);
  wrap.appendChild(carField);

  const liters = h(`<div class="grid-2"></div>`);
  const lit = { v: (p.liters || []).join(", ") };
  liters.appendChild(field(lit, "v", "Available sizes", {
    hint: "Separate with commas: 1L, 4L, 6L, 200L",
    onInput: v => { p.liters = v.split(",").map(x => x.trim()).filter(Boolean); }
  }));
  const specsObj = { v: (p.specs || []).map(([k, val]) => `${k} | ${val}`).join("\n") };
  liters.appendChild(field(specsObj, "v", "Specifications", {
    textarea: true, rows: 5,
    hint: "One per line: <b>Name | Value</b> (e.g. API | SP)",
    onInput: v => {
      p.specs = v.split("\n").map(line => {
        const [k, ...rest] = line.split("|");
        return [String(k || "").trim(), rest.join("|").trim()];
      }).filter(x => x[0]);
    }
  }));
  wrap.appendChild(liters);

  wrap.appendChild(i18nField(p, "desc", "Description", { textarea: true, rows: 3 }));

  const imgLabel = h(`<div class="field"><label>4 product photos (square)</label></div>`);
  const slots = h(`<div class="img-slots"></div>`);
  if (!Array.isArray(p.images)) p.images = ["", "", "", ""];
  while (p.images.length < 4) p.images.push("");
  for (let i = 0; i < 4; i++) {
    slots.appendChild(imgSlot(() => p.images[i], v => { p.images[i] = v; }));
  }
  imgLabel.appendChild(slots);
  wrap.appendChild(imgLabel);

  if (!p.seo) p.seo = blankSeo();
  wrap.appendChild(h(`<div class="sub-divider">🔍 SEO (ixtiyoriy — bo'sh bo'lsa mahsulot nomi/tavsifi ishlatiladi)</div>`));
  wrap.appendChild(seoBlock(p.seo, {
    titleHint: "Bo'sh qoldirilsa, mahsulot nomi va viskozitesi ishlatiladi.",
    descHint: "Bo'sh qoldirilsa, yuqoridagi tavsif ishlatiladi."
  }));
  return wrap;
}

function renderProducts(root) {
  root.appendChild(intro("🛢️ Products",
    "Everything in the catalogue. Click a product to edit it. Products marked ⭐ appear in the homepage \"Flagship\" section (first 4)."));
  const bar = h(`<div class="add-bar"><button class="btn btn-red">＋ Add new product</button></div>`);
  bar.querySelector("button").addEventListener("click", () => {
    C.products.unshift({
      id: "product-" + Date.now(),
      name: "ZOON NEW",
      visc: "5W-30",
      oilType: "fullsyn",
      carType: ["passenger"],
      liters: ["1L", "4L"],
      hero: false,
      images: ["assets/img/p1-1.svg", "assets/img/p1-2.svg", "assets/img/p1-3.svg", "assets/img/p1-4.svg"],
      desc: { en: "", ko: "", ru: "" },
      specs: [["API", "SP"], ["SAE", "5W-30"]],
      seo: blankSeo()
    });
    markDirty();
    render();
  });
  root.appendChild(bar);

  C.products.forEach((p, i) => {
    root.appendChild(acc({
      thumb: p.images && p.images[0],
      title: `${p.name} ${p.visc}`,
      sub: (p.carType || []).map(c => CAR_TYPES[c] || c).join(" · "),
      tag: p.hero ? "⭐ homepage" : (OIL_TYPES[p.oilType] || ""),
      onDelete: () => C.products.splice(i, 1)
    }, () => productBody(p)));
  });
}

function newsBody(n) {
  const wrap = h(`<div></div>`);
  const grid = h(`<div class="grid-3"></div>`);

  const kind = h(`
    <div class="field"><label>Post type</label>
      <select>
        <option value="article" ${n.kind === "article" ? "selected" : ""}>📷 Photo + article</option>
        <option value="video" ${n.kind === "video" ? "selected" : ""}>🎥 YouTube video + article</option>
      </select>
    </div>`);
  grid.appendChild(kind);
  grid.appendChild(field(n, "date", "Date", { type: "date" }));

  const ytWrap = h(`<div style="display:${n.kind === "video" ? "block" : "none"}"></div>`);
  const yt = { v: n.youtubeId || "" };
  ytWrap.appendChild(field(yt, "v", "YouTube link or ID", {
    hint: "Paste the full link — the ID is extracted automatically",
    onInput: v => { n.youtubeId = parseYouTube(v); }
  }));
  grid.appendChild(ytWrap);
  kind.querySelector("select").addEventListener("change", e => {
    n.kind = e.target.value;
    ytWrap.style.display = n.kind === "video" ? "block" : "none";
    markDirty();
  });
  wrap.appendChild(grid);

  const two = h(`<div class="grid-2"></div>`);
  const left = h(`<div></div>`);
  left.appendChild(i18nField(n, "title", "Title"));
  left.appendChild(i18nField(n, "excerpt", "Short summary (card text)", { textarea: true, rows: 2 }));
  const right = h(`<div class="field"><label>Cover image (16:9)</label></div>`);
  right.appendChild(imgSlot(() => n.image, v => { n.image = v; }, { wide: true }));
  two.appendChild(left);
  two.appendChild(right);
  wrap.appendChild(two);

  wrap.appendChild(i18nField(n, "body", "Full article", {
    textarea: true, rows: 7,
    hint: "Leave an <b>empty line</b> between paragraphs."
  }));

  if (!n.seo) n.seo = blankSeo();
  wrap.appendChild(h(`<div class="sub-divider">🔍 SEO (ixtiyoriy — bo'sh bo'lsa post sarlavhasi/tavsifi ishlatiladi)</div>`));
  wrap.appendChild(seoBlock(n.seo, {
    titleHint: "Bo'sh qoldirilsa, yuqoridagi sarlavha ishlatiladi.",
    descHint: "Bo'sh qoldirilsa, yuqoridagi qisqa tavsif ishlatiladi."
  }));
  return wrap;
}

function renderNews(root) {
  root.appendChild(intro("📰 News",
    "News posts shown on the homepage (latest 3) and the News page. A post can be a photo with an article, or a YouTube video with an article under it."));
  const bar = h(`<div class="add-bar"><button class="btn btn-red">＋ Add news post</button></div>`);
  bar.querySelector("button").addEventListener("click", () => {
    C.news.unshift({
      id: "news-" + Date.now(),
      kind: "article",
      date: new Date().toISOString().slice(0, 10),
      image: "assets/img/news-1.svg",
      title: { en: "New post", ko: "", ru: "" },
      excerpt: { en: "", ko: "", ru: "" },
      body: { en: "", ko: "", ru: "" },
      seo: blankSeo()
    });
    markDirty();
    render();
  });
  root.appendChild(bar);

  [...C.news]
    .map((n, idx) => ({ n, idx }))
    .sort((a, b) => String(b.n.date).localeCompare(String(a.n.date)))
    .forEach(({ n, idx }) => {
      root.appendChild(acc({
        thumb: n.image,
        title: (n.title && (n.title[LANG] || n.title.en)) || "(no title)",
        sub: n.date,
        tag: n.kind === "video" ? "🎥 video" : "📷 article",
        tagDark: n.kind === "video",
        onDelete: () => C.news.splice(idx, 1)
      }, () => newsBody(n)));
    });
}

function renderTeam(root) {
  root.appendChild(intro("👥 Team",
    "Team members shown on the homepage and About page."));
  const bar = h(`<div class="add-bar"><button class="btn btn-red">＋ Add team member</button></div>`);
  bar.querySelector("button").addEventListener("click", () => {
    C.team.push({
      photo: "assets/img/team-1.svg",
      name: { en: "New Member", ko: "", ru: "" },
      role: { en: "Position", ko: "", ru: "" },
      kr: ""
    });
    markDirty();
    render();
  });
  root.appendChild(bar);

  C.team.forEach((m, i) => {
    root.appendChild(acc({
      thumb: m.photo,
      title: (m.name && (m.name[LANG] || m.name.en)) || "(no name)",
      sub: (m.role && (m.role[LANG] || m.role.en)) || "",
      onDelete: () => C.team.splice(i, 1)
    }, () => {
      const wrap = h(`<div class="grid-2"></div>`);
      const left = h(`<div></div>`);
      left.appendChild(i18nField(m, "name", "Name"));
      left.appendChild(i18nField(m, "role", "Position"));
      left.appendChild(field(m, "kr", "Korean caption (small text)", { hint: "e.g. 대표이사" }));
      const right = h(`<div class="field"><label>Photo</label></div>`);
      right.appendChild(imgSlot(() => m.photo, v => { m.photo = v; }));
      wrap.appendChild(left);
      wrap.appendChild(right);
      return wrap;
    }));
  });
}

function renderCertsSec(root) {
  root.appendChild(intro("🏅 Certifications",
    "Everything on the Certifications page: OEM approvals, industry specifications and certificate cards."));

  // OEM approvals
  const oemCard = h(`<div class="card"><div class="card-title">🚗 OEM approvals</div></div>`);
  C.certs.oem.forEach((o, i) => {
    const row = h(`<div class="list-row"></div>`);
    row.appendChild(field(o, "name", "Manufacturer"));
    row.appendChild(field(o, "spec", "Approval / spec"));
    const del = h(`<button class="btn btn-danger btn-sm">🗑</button>`);
    del.addEventListener("click", () => { C.certs.oem.splice(i, 1); markDirty(); render(); });
    row.appendChild(del);
    oemCard.appendChild(row);
  });
  const addOem = h(`<button class="btn btn-line btn-sm">＋ Add OEM</button>`);
  addOem.addEventListener("click", () => { C.certs.oem.push({ name: "", spec: "" }); markDirty(); render(); });
  oemCard.appendChild(addOem);
  root.appendChild(oemCard);

  // specifications
  const specCard = h(`<div class="card"><div class="card-title">📋 Industry specifications</div></div>`);
  C.certs.specs.forEach((s, i) => {
    const row = h(`<div class="list-row"></div>`);
    const nm = field(s, "name", "Name"); nm.classList.add("sm");
    row.appendChild(nm);
    row.appendChild(field(s, "desc", "Description"));
    const tg = field(s, "tag", "Tag"); tg.classList.add("sm");
    row.appendChild(tg);
    const del = h(`<button class="btn btn-danger btn-sm">🗑</button>`);
    del.addEventListener("click", () => { C.certs.specs.splice(i, 1); markDirty(); render(); });
    row.appendChild(del);
    specCard.appendChild(row);
  });
  const addSpec = h(`<button class="btn btn-line btn-sm">＋ Add specification</button>`);
  addSpec.addEventListener("click", () => { C.certs.specs.push({ name: "", desc: "", tag: "" }); markDirty(); render(); });
  specCard.appendChild(addSpec);
  root.appendChild(specCard);

  // certificate cards
  const ccCard = h(`<div class="card"><div class="card-title">📜 Certificate cards</div></div>`);
  C.certs.cards.forEach((c, i) => {
    const row = h(`<div class="list-row"></div>`);
    const slotWrap = h(`<div style="flex:0 0 110px"></div>`);
    slotWrap.appendChild(imgSlot(() => c.img, v => { c.img = v; }));
    row.appendChild(slotWrap);
    const nm = field(c, "title", "Title"); nm.classList.add("sm");
    row.appendChild(nm);
    row.appendChild(field(c, "desc", "Description"));
    const del = h(`<button class="btn btn-danger btn-sm">🗑</button>`);
    del.addEventListener("click", () => { C.certs.cards.splice(i, 1); markDirty(); render(); });
    row.appendChild(del);
    ccCard.appendChild(row);
  });
  const addCc = h(`<button class="btn btn-line btn-sm">＋ Add certificate</button>`);
  addCc.addEventListener("click", () => { C.certs.cards.push({ img: "assets/img/cert-api.svg", title: "", desc: "" }); markDirty(); render(); });
  ccCard.appendChild(addCc);
  root.appendChild(ccCard);
}

function blankSeo() { return { title: { en: "", ko: "", ru: "" }, description: { en: "", ko: "", ru: "" }, keywords: { en: "", ko: "", ru: "" } }; }

function renderSeoSec(root) {
  root.appendChild(intro("🔍 SEO",
    "Har bir sahifa Google qidiruvida qanday chiqishini shu yerda boshqarasiz — sarlavha (Title), tavsif (Description) va kalit so'zlar (Keywords). Har til uchun alohida to'ldiring, yuqoridagi bayroqchalar bilan tilni almashtirib turing."));

  if (!C.seo) C.seo = { pages: {} };
  if (!C.seo.pages) C.seo.pages = {};

  Object.keys(SEO_PAGE_NAMES).forEach(key => {
    if (!C.seo.pages[key]) C.seo.pages[key] = { ...blankSeo(), noindex: false };
    const seo = C.seo.pages[key];
    root.appendChild(acc({
      title: SEO_PAGE_NAMES[key],
      sub: (seo.title && (seo.title[LANG] || seo.title.en)) || "SEO sarlavha kiritilmagan",
      tag: seo.noindex ? "noindex" : null,
      tagDark: true
    }, () => seoBlock(seo, { showNoindex: true })));
  });

  root.appendChild(h(`
    <div class="card">
      <div class="card-title">ℹ️ Mahsulot va yangiliklar uchun SEO</div>
      <p style="color:var(--dim);font-size:14px">Har bir mahsulot va yangilik o'zining SEO maydonlariga ega — ularni <b>Products</b> yoki <b>News</b> bo'limida, tegishli elementni ochib, pastidagi "SEO" qismidan to'ldirasiz.</p>
    </div>`));
}

function renderSettings(root) {
  root.appendChild(intro("⚙️ Settings",
    "Contacts shown in the footer and Partnership page, and the brand film on the About page."));

  const vid = h(`<div class="card"><div class="card-title">🎥 Brand film (About page)</div></div>`);
  const yt = { v: C.settings.brandFilmId || "" };
  vid.appendChild(field(yt, "v", "YouTube link or ID", {
    hint: "Paste the full YouTube link — the video ID is extracted automatically",
    onInput: v => { C.settings.brandFilmId = parseYouTube(v); }
  }));
  root.appendChild(vid);

  const con = h(`<div class="card"><div class="card-title">📞 Contacts</div></div>`);
  const grid = h(`<div class="grid-2"></div>`);
  grid.appendChild(field(C.settings, "email", "General email (footer)"));
  grid.appendChild(field(C.settings, "phone", "Phone"));
  grid.appendChild(field(C.settings, "partnersEmail", "Partnership email"));
  con.appendChild(grid);
  con.appendChild(field(C.settings, "address", "Address", { textarea: true, rows: 2 }));
  root.appendChild(con);
}

function renderLeads(root) {
  root.appendChild(intro("📥 Partner Applications",
    "Everyone who filled the \"Become a partner\" form on the website appears here."));
  if (!LEADS.length) {
    root.appendChild(h(`<div class="empty-note"><div class="big">📭</div>No applications yet.<br>They will appear here as soon as someone fills the partnership form.</div>`));
    return;
  }
  LEADS.forEach(l => {
    const d = new Date(l.date);
    const card = h(`
      <div class="lead-card">
        <div class="lead-top">
          <span class="lead-name">${esc(l.name)}</span>
          <span class="lead-co">${esc(l.company)}</span>
          <span class="lead-date">${d.toLocaleString()}</span>
        </div>
        <div class="lead-contacts">
          <span>✉ <b>${esc(l.email)}</b></span>
          <span>☎ <b>${esc(l.phone)}</b></span>
          <span>📍 ${esc(l.country)}</span>
        </div>
        ${l.message ? `<div class="lead-msg">${esc(l.message)}</div>` : ""}
        <div style="margin-top:12px"><button class="btn btn-danger btn-sm">🗑 Delete</button></div>
      </div>`);
    card.querySelector(".btn-danger").addEventListener("click", async () => {
      if (!confirm("Delete this application?")) return;
      await sb.from("leads").delete().eq("id", l.id);
      await loadLeads();
      render();
    });
    root.appendChild(card);
  });
}

/* ---------- helpers ---------- */
function parseYouTube(v) {
  v = String(v).trim();
  const m = /(?:youtube\.com\/(?:watch\?.*v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/.exec(v);
  return m ? m[1] : v.replace(/[^\w-]/g, "");
}

async function loadLeads() {
  try {
    const { data, error } = await sb.from("leads").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    LEADS = (data || []).map(l => ({
      id: l.id, date: l.created_at, name: l.name, company: l.company,
      email: l.email, phone: l.phone, country: l.country, message: l.message
    }));
  } catch (e) { LEADS = []; }
  const b = $("#leadBadge");
  b.style.display = LEADS.length ? "inline-block" : "none";
  b.textContent = LEADS.length;
}

/* ---------- render / navigation ---------- */
const RENDERERS = {
  dashboard: renderDashboard,
  hero: renderHero,
  stats: renderStats,
  products: renderProducts,
  news: renderNews,
  team: renderTeam,
  certs: renderCertsSec,
  seo: renderSeoSec,
  settings: renderSettings,
  leads: renderLeads
};

function render() {
  const root = $("#content");
  root.innerHTML = "";
  if (!C) {
    root.appendChild(h(`<div class="empty-note"><div class="big">⚠️</div>Could not load content from Supabase.<br>Check your internet connection and that supabase/setup.sql has been run.</div>`));
    return;
  }
  const [ico, name] = SECTIONS[SEC];
  $("#topTitle").innerHTML = `<span class="ico">${ico}</span>${name}`;
  const showLang = ["hero", "stats", "products", "news", "team", "seo"].includes(SEC);
  $("#langPills").style.display = showLang ? "flex" : "none";
  $("#langHint").style.display = showLang ? "inline" : "none";
  RENDERERS[SEC](root);
}

function go(sec) {
  SEC = sec;
  document.querySelectorAll("#sbNav button").forEach(b =>
    b.classList.toggle("active", b.dataset.sec === sec));
  render();
  window.scrollTo(0, 0);
}

/* ---------- save / discard ----------
   Every table is fully replaced on save (delete-all then insert-all).
   These collections are small (a handful to a few dozen rows), so a
   full replace is simpler and safer than diffing changes row by row —
   there's no risk of a deleted item's row surviving because it was
   missed by a diff. */

async function sbCheck(promise, label) {
  const { error } = await promise;
  if (error) throw new Error(`${label}: ${error.message}`);
}

async function save() {
  try {
    await sbCheck(sb.from("hero_slides").delete().gt("id", 0), "hero");
    await sbCheck(sb.from("hero_slides").insert(
      C.hero.map((s, i) => ({ id: i + 1, kr: s.kr, title: s.title, sub: s.sub, image: s.image }))
    ), "hero");

    await sbCheck(sb.from("stats").delete().gt("id", 0), "stats");
    await sbCheck(sb.from("stats").insert(
      C.stats.map((s, i) => ({ id: i + 1, value: s.value, suffix: s.suffix, label: s.label }))
    ), "stats");

    await sbCheck(sb.from("products").delete().neq("id", "__none__"), "products");
    if (C.products.length) {
      await sbCheck(sb.from("products").insert(C.products.map((p, i) => ({
        id: p.id, name: p.name, visc: p.visc, oil_type: p.oilType, car_type: p.carType,
        liters: p.liters, hero: p.hero, images: p.images, description: p.desc, specs: p.specs,
        seo_title: p.seo.title, seo_description: p.seo.description, seo_keywords: p.seo.keywords,
        sort_order: i
      }))), "products");
    }

    await sbCheck(sb.from("news").delete().neq("id", "__none__"), "news");
    if (C.news.length) {
      await sbCheck(sb.from("news").insert(C.news.map(n => ({
        id: n.id, kind: n.kind, date: n.date, image: n.image, youtube_id: n.youtubeId || null,
        title: n.title, excerpt: n.excerpt, body: n.body,
        seo_title: n.seo.title, seo_description: n.seo.description, seo_keywords: n.seo.keywords
      }))), "news");
    }

    await sbCheck(sb.from("team_members").delete().gt("id", 0), "team");
    if (C.team.length) {
      await sbCheck(sb.from("team_members").insert(
        C.team.map((m, i) => ({ id: i + 1, photo: m.photo, name: m.name, role: m.role, kr: m.kr }))
      ), "team");
    }

    await sbCheck(sb.from("settings").upsert({
      id: 1, brand_film_id: C.settings.brandFilmId, email: C.settings.email,
      phone: C.settings.phone, partners_email: C.settings.partnersEmail, address: C.settings.address
    }), "settings");

    await sbCheck(sb.from("cert_oem").delete().gt("id", 0), "cert_oem");
    if (C.certs.oem.length) {
      await sbCheck(sb.from("cert_oem").insert(C.certs.oem.map((o, i) => ({ id: i + 1, name: o.name, spec: o.spec }))), "cert_oem");
    }
    await sbCheck(sb.from("cert_specs").delete().gt("id", 0), "cert_specs");
    if (C.certs.specs.length) {
      await sbCheck(sb.from("cert_specs").insert(C.certs.specs.map((s, i) => ({ id: i + 1, name: s.name, description: s.desc, tag: s.tag }))), "cert_specs");
    }
    await sbCheck(sb.from("cert_cards").delete().gt("id", 0), "cert_cards");
    if (C.certs.cards.length) {
      await sbCheck(sb.from("cert_cards").insert(C.certs.cards.map((c, i) => ({ id: i + 1, img: c.img, title: c.title, description: c.desc }))), "cert_cards");
    }

    const seoRows = Object.entries(C.seo.pages).map(([key, p]) => ({
      page_key: key, title: p.title, description: p.description, keywords: p.keywords, noindex: p.noindex
    }));
    if (seoRows.length) await sbCheck(sb.from("seo_pages").upsert(seoRows), "seo_pages");

    clearDirty();
    toast("Saved ✓ — the website is updated");
    try { new BroadcastChannel("zoon-content").postMessage(C); } catch (e) {}
  } catch (e) {
    toast("Save failed: " + (e.message || e), true);
  }
}

async function discard() {
  if (DIRTY && !confirm("Discard all unsaved changes?")) return;
  await loadContent();
  clearDirty();
  render();
  toast("Changes discarded");
}

async function loadContent() {
  try {
    const [heroRes, statsRes, productsRes, newsRes, teamRes, settingsRes, oemRes, specsRes, cardsRes, seoRes] = await Promise.all([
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

    C = {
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
    console.error("Failed to load content:", e);
    C = null;
  }
}

/* ---------- authentication (Supabase Auth) ---------- */
function showLogin(message) {
  document.querySelector(".admin-layout").style.display = "none";
  document.getElementById("loginScreen").style.display = "flex";
  document.getElementById("loginError").textContent = message || "";
}
function showApp() {
  document.querySelector(".admin-layout").style.display = "flex";
  document.getElementById("loginScreen").style.display = "none";
}

async function initAuth() {
  const { data } = await sb.auth.getSession();
  if (!data.session) { showLogin(); return false; }
  showApp();
  return true;
}

document.getElementById("loginForm").addEventListener("submit", async e => {
  e.preventDefault();
  const email = e.target.email.value.trim();
  const password = e.target.password.value;
  const btn = e.target.querySelector("button[type=submit]");
  btn.disabled = true;
  document.getElementById("loginError").textContent = "";
  const { error } = await sb.auth.signInWithPassword({ email, password });
  btn.disabled = false;
  if (error) { document.getElementById("loginError").textContent = "Login yoki parol noto'g'ri."; return; }
  boot();
});

async function logout() {
  await sb.auth.signOut();
  showLogin();
}

/* ---------- boot ---------- */
async function boot() {
  const authed = await initAuth();
  if (!authed) return;

  await Promise.all([loadContent(), loadLeads()]);
  render();
}

document.addEventListener("DOMContentLoaded", async () => {
  document.querySelectorAll("#sbNav button").forEach(b =>
    b.addEventListener("click", () => go(b.dataset.sec)));
  document.querySelectorAll("#langPills button").forEach(b =>
    b.addEventListener("click", () => {
      LANG = b.dataset.lang;
      document.querySelectorAll("#langPills button").forEach(x =>
        x.classList.toggle("active", x === b));
      render();
    }));
  $("#saveBtn").addEventListener("click", save);
  $("#saveTop").addEventListener("click", save);
  $("#discardBtn").addEventListener("click", discard);
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) logoutBtn.addEventListener("click", logout);
  window.addEventListener("beforeunload", e => { if (DIRTY) e.preventDefault(); });

  await boot();
});
