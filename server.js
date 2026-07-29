/* ============================================================
   ZOON — local site + admin server (no dependencies)
   Run:  node server.js         → http://localhost:4173
   Site: /               Admin: /admin.html

   API:
     GET    /api/content        read all site content
     POST   /api/content        save all site content (JSON body)
     POST   /api/upload         save an image { name, data: dataURL }
     GET    /api/leads          list partner applications
     POST   /api/leads          add a partner application
     DELETE /api/leads?id=...   remove one application

   SEO: every HTML page response is rewritten on the fly using
   content.json → seo.pages[pageKey] (title/description/keywords/
   noindex), set from the admin panel's SEO section. catalogue.html
   and news.html additionally get JSON-LD ItemList structured data
   built from the products/news arrays (with per-item overrides).

   SECURITY: the admin panel (/admin.html + its JS/CSS) and every
   content-mutating API route require HTTP Basic Auth. Set the
   ADMIN_USER / ADMIN_PASS environment variables before deploying —
   see README.md. If unset, a random password is generated on every
   startup and printed to the console (fine for local use, but you
   will lose it on restart, so set real env vars in production).
   Repeated failed logins from the same IP are temporarily blocked.
   ============================================================ */

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ROOT = __dirname;
const PORT = process.env.PORT || 4173;
const CONTENT_FILE = path.join(ROOT, "content.json");
const LEADS_FILE = path.join(ROOT, "leads.json");
const UPLOAD_DIR = path.join(ROOT, "assets", "img", "uploads");

/* ---------- admin credentials ---------- */
const ADMIN_USER = process.env.ADMIN_USER || "admin";
const ADMIN_PASS = process.env.ADMIN_PASS || crypto.randomBytes(9).toString("base64url");
if (!process.env.ADMIN_PASS) {
  console.log("\n⚠️  ADMIN_PASS environment variable not set — using a one-time generated password.");
  console.log("   This changes every restart. Set ADMIN_USER / ADMIN_PASS for a permanent login:\n");
  console.log(`   Admin username: ${ADMIN_USER}`);
  console.log(`   Admin password: ${ADMIN_PASS}\n`);
}

/* ---------- brute-force protection ---------- */
const LOGIN_ATTEMPTS = new Map(); // ip -> { count, blockedUntil }
const MAX_ATTEMPTS = 6;
const BLOCK_MS = 10 * 60 * 1000; // 10 minutes

function clientIp(req) {
  const fwd = req.headers["x-forwarded-for"];
  if (fwd) return fwd.split(",")[0].trim();
  return req.socket.remoteAddress || "unknown";
}

function isBlocked(ip) {
  const rec = LOGIN_ATTEMPTS.get(ip);
  return !!(rec && rec.blockedUntil && rec.blockedUntil > Date.now());
}

function recordFailure(ip) {
  const rec = LOGIN_ATTEMPTS.get(ip) || { count: 0, blockedUntil: 0 };
  rec.count += 1;
  if (rec.count >= MAX_ATTEMPTS) rec.blockedUntil = Date.now() + BLOCK_MS;
  LOGIN_ATTEMPTS.set(ip, rec);
}

function clearFailures(ip) { LOGIN_ATTEMPTS.delete(ip); }

/* constant-time credential compare (avoids leaking correctness via timing) */
function safeEqual(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/* returns true if the request is authenticated as admin; otherwise sends
   a 401/429 response itself and returns false */
function requireAdmin(req, res) {
  const ip = clientIp(req);
  if (isBlocked(ip)) {
    send(res, 429, JSON.stringify({ error: "Too many failed attempts. Try again later." }));
    return false;
  }
  const header = req.headers.authorization || "";
  const m = /^Basic\s+(.+)$/.exec(header);
  let user = "", pass = "";
  if (m) {
    const decoded = Buffer.from(m[1], "base64").toString("utf8");
    const idx = decoded.indexOf(":");
    if (idx >= 0) { user = decoded.slice(0, idx); pass = decoded.slice(idx + 1); }
  }
  if (m && safeEqual(user, ADMIN_USER) && safeEqual(pass, ADMIN_PASS)) {
    clearFailures(ip);
    return true;
  }
  recordFailure(ip);
  res.writeHead(401, {
    "Content-Type": "text/plain",
    "WWW-Authenticate": 'Basic realm="ZOON Admin"'
  });
  res.end("Authentication required");
  return false;
}

/* maps each static HTML file to its key in content.json → seo.pages */
const PAGE_SEO_KEY = {
  "index.html": "home",
  "about.html": "about",
  "catalogue.html": "catalogue",
  "news.html": "news",
  "partnership.html": "partnership",
  "certifications.html": "certifications"
};

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2"
};

const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "SAMEORIGIN",
  "Referrer-Policy": "strict-origin-when-cross-origin"
};

function send(res, code, body, type) {
  res.writeHead(code, {
    "Content-Type": type || "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...SECURITY_HEADERS
  });
  res.end(body);
}
function sendJSON(res, code, obj) { send(res, code, JSON.stringify(obj)); }

function readJSON(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); }
  catch (e) { return fallback; }
}

function readBody(req, limitMB, cb) {
  let data = "";
  let overflow = false;
  req.on("data", chunk => {
    data += chunk;
    if (data.length > limitMB * 1024 * 1024) { overflow = true; req.destroy(); }
  });
  req.on("end", () => { if (!overflow) cb(data); });
  req.on("close", () => { if (overflow) cb(null); });
}

/* ---------- SEO: server-side <head> injection ----------
   Runs on every HTML response so search engines see the admin-set
   title/description/keywords/noindex in the raw HTML, without needing
   to execute JavaScript. Falls back to whatever is already in the file
   when content.json has no override for that field. */

function escAttr(s) {
  return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function injectPageSEO(html, seo) {
  if (!seo) return html;
  const title = seo.title && seo.title.en;
  const desc = seo.description && seo.description.en;
  const kw = seo.keywords && seo.keywords.en;

  if (title) {
    html = /<title>[\s\S]*?<\/title>/.test(html)
      ? html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escAttr(title)}</title>`)
      : html.replace("</head>", `  <title>${escAttr(title)}</title>\n</head>`);
  }
  if (desc) {
    html = /<meta\s+name=["']description["'][^>]*>/i.test(html)
      ? html.replace(/<meta\s+name=["']description["'][^>]*>/i, `<meta name="description" content="${escAttr(desc)}">`)
      : html.replace("</title>", `</title>\n  <meta name="description" content="${escAttr(desc)}">`);
  }
  if (kw) {
    html = /<meta\s+name=["']keywords["'][^>]*>/i.test(html)
      ? html.replace(/<meta\s+name=["']keywords["'][^>]*>/i, `<meta name="keywords" content="${escAttr(kw)}">`)
      : html.replace("</title>", `</title>\n  <meta name="keywords" content="${escAttr(kw)}">`);
  }
  const robots = seo.noindex ? "noindex, nofollow" : "index, follow";
  html = /<meta\s+name=["']robots["'][^>]*>/i.test(html)
    ? html.replace(/<meta\s+name=["']robots["'][^>]*>/i, `<meta name="robots" content="${robots}">`)
    : html.replace("</title>", `</title>\n  <meta name="robots" content="${robots}">`);
  return html;
}

/* Product/News listing pages get JSON-LD structured data for every item,
   even though items open in an on-page modal rather than their own URL —
   this still lets Google associate rich product/article data with the
   page. Per-item SEO overrides (from the admin) take priority, otherwise
   the item's own name/description is used. */
function buildItemListSchema(kind, items, pageUrl) {
  if (!items || !items.length) return "";
  const entries = items.map((it, i) => {
    if (kind === "product") {
      const name = (it.seo && it.seo.title && it.seo.title.en) || `${it.name} ${it.visc}`;
      const description = (it.seo && it.seo.description && it.seo.description.en) || (it.desc && it.desc.en) || "";
      return {
        "@type": "ListItem", position: i + 1,
        item: {
          "@type": "Product", name, description,
          image: it.images && it.images[0],
          brand: { "@type": "Brand", name: "ZOON" }
        }
      };
    }
    const name = (it.seo && it.seo.title && it.seo.title.en) || (it.title && it.title.en);
    const description = (it.seo && it.seo.description && it.seo.description.en) || (it.excerpt && it.excerpt.en) || "";
    return {
      "@type": "ListItem", position: i + 1,
      item: {
        "@type": "NewsArticle", headline: name, description,
        image: it.image, datePublished: it.date
      }
    };
  });
  const schema = { "@context": "https://schema.org", "@type": "ItemList", itemListElement: entries };
  return `  <script type="application/ld+json">${JSON.stringify(schema)}</script>\n`;
}

function injectHead(html, extraHTML) {
  if (!extraHTML) return html;
  return html.replace("</head>", extraHTML + "</head>");
}

const server = http.createServer((req, res) => {
  try {
    return handleRequest(req, res);
  } catch (e) {
    console.error("Request handler error:", e);
    if (!res.headersSent) send(res, 500, JSON.stringify({ error: "internal error" }));
  }
});

function handleRequest(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const p = url.pathname;

  /* ---------- API ---------- */
  if (p === "/api/content" && req.method === "GET") {
    const c = readJSON(CONTENT_FILE, null);
    return c ? sendJSON(res, 200, c) : sendJSON(res, 404, { error: "no content.json" });
  }

  if (p === "/api/content" && req.method === "POST") {
    if (!requireAdmin(req, res)) return;
    return readBody(req, 10, raw => {
      if (raw == null) return sendJSON(res, 413, { error: "too large" });
      let json;
      try { json = JSON.parse(raw); }
      catch (e) { return sendJSON(res, 400, { error: "invalid JSON" }); }
      // keep one backup of the previous version
      try { if (fs.existsSync(CONTENT_FILE)) fs.copyFileSync(CONTENT_FILE, CONTENT_FILE + ".bak"); } catch (e) {}
      fs.writeFileSync(CONTENT_FILE, JSON.stringify(json, null, 2));
      sendJSON(res, 200, { ok: true });
    });
  }

  if (p === "/api/upload" && req.method === "POST") {
    if (!requireAdmin(req, res)) return;
    return readBody(req, 15, raw => {
      if (raw == null) return sendJSON(res, 413, { error: "too large" });
      let body;
      try { body = JSON.parse(raw); } catch (e) { return sendJSON(res, 400, { error: "invalid JSON" }); }
      const m = /^data:image\/(png|jpe?g|webp|gif|svg\+xml);base64,(.+)$/.exec(body.data || "");
      if (!m) return sendJSON(res, 400, { error: "unsupported image type" });
      const ext = m[1] === "jpeg" ? "jpg" : m[1] === "svg+xml" ? "svg" : m[1];
      const base = String(body.name || "image").replace(/\.[^.]*$/, "")
        .replace(/[^a-zA-Z0-9_-]+/g, "-").slice(0, 40) || "image";
      const file = `${Date.now()}-${base}.${ext}`;
      fs.mkdirSync(UPLOAD_DIR, { recursive: true });
      fs.writeFileSync(path.join(UPLOAD_DIR, file), Buffer.from(m[2], "base64"));
      sendJSON(res, 200, { ok: true, path: `assets/img/uploads/${file}` });
    });
  }

  if (p === "/api/leads" && req.method === "GET") {
    if (!requireAdmin(req, res)) return;
    return sendJSON(res, 200, readJSON(LEADS_FILE, []));
  }

  if (p === "/api/leads" && req.method === "POST") {
    return readBody(req, 1, raw => {
      if (raw == null) return sendJSON(res, 413, { error: "too large" });
      let lead;
      try { lead = JSON.parse(raw); } catch (e) { return sendJSON(res, 400, { error: "invalid JSON" }); }
      // honeypot: real visitors never fill this hidden field — bots often do.
      // Pretend success so the bot doesn't learn to skip the field.
      if (String(lead.website || "").trim() !== "") return sendJSON(res, 200, { ok: true });
      const leads = readJSON(LEADS_FILE, []);
      leads.unshift({
        id: Date.now(),
        date: new Date().toISOString(),
        name: String(lead.name || "").slice(0, 200),
        company: String(lead.company || "").slice(0, 200),
        email: String(lead.email || "").slice(0, 200),
        phone: String(lead.phone || "").slice(0, 100),
        country: String(lead.country || "").slice(0, 200),
        message: String(lead.message || "").slice(0, 3000)
      });
      fs.writeFileSync(LEADS_FILE, JSON.stringify(leads, null, 2));
      sendJSON(res, 200, { ok: true });
    });
  }

  if (p === "/api/leads" && req.method === "DELETE") {
    if (!requireAdmin(req, res)) return;
    const id = Number(url.searchParams.get("id"));
    const leads = readJSON(LEADS_FILE, []).filter(l => l.id !== id);
    fs.writeFileSync(LEADS_FILE, JSON.stringify(leads, null, 2));
    return sendJSON(res, 200, { ok: true });
  }

  /* ---------- static files ---------- */
  let filePath = decodeURIComponent(p);
  if (filePath === "/") filePath = "/index.html";

  // the admin page and its scripts/styles require the same login as the API
  const ADMIN_ASSETS = ["/admin.html", "/assets/js/admin.js", "/assets/css/admin.css"];
  if (ADMIN_ASSETS.includes(filePath) && !requireAdmin(req, res)) return;

  const abs = path.normalize(path.join(ROOT, filePath));
  if (!abs.startsWith(ROOT)) return send(res, 403, "Forbidden", "text/plain");

  fs.stat(abs, (err, st) => {
    let target = abs;
    if ((err || st.isDirectory()) && fs.existsSync(abs + ".html")) target = abs + ".html";
    else if (err || st.isDirectory()) return send(res, 404, "Not found", "text/plain");
    fs.readFile(target, (e, buf) => {
      if (e) return send(res, 404, "Not found", "text/plain");
      const ext = path.extname(target).toLowerCase();

      const pageKey = PAGE_SEO_KEY[path.basename(target)];
      if (ext === ".html" && pageKey) {
        const content = readJSON(CONTENT_FILE, null);
        let html = buf.toString("utf8");
        if (content && content.seo && content.seo.pages && content.seo.pages[pageKey]) {
          html = injectPageSEO(html, content.seo.pages[pageKey]);
        }
        if (content && pageKey === "catalogue" && Array.isArray(content.products)) {
          html = injectHead(html, buildItemListSchema("product", content.products));
        }
        if (content && pageKey === "news" && Array.isArray(content.news)) {
          html = injectHead(html, buildItemListSchema("news", content.news));
        }
        res.writeHead(200, { "Content-Type": MIME[ext], ...SECURITY_HEADERS });
        return res.end(html);
      }

      res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream", ...SECURITY_HEADERS });
      res.end(buf);
    });
  });
}

/* a single bad request must never take the whole site down for every
   visitor — log it and return a generic 500 instead of crashing */
process.on("uncaughtException", err => console.error("Uncaught exception:", err));
process.on("unhandledRejection", err => console.error("Unhandled rejection:", err));

server.listen(PORT, () => {
  console.log(`ZOON site:  http://localhost:${PORT}`);
  console.log(`ZOON admin: http://localhost:${PORT}/admin.html`);
});
