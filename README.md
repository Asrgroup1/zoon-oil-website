# ZOON Motor Oil — Website + Admin Panel

Modern trilingual (EN / 한국어 / RU) website for the Korean motor oil brand **ZOON**,
with a built-in admin panel that edits all site content.

## How to run

```bash
node server.js
```

- Website: **http://localhost:4173**
- Admin panel: **http://localhost:4173/admin.html** (login required — see Security below)

The server (plain Node.js, no dependencies) serves the site and stores:
- `content.json` — all editable content (a `.bak` backup is kept on every save)
- `leads.json` — partner applications submitted through the website form
- `assets/img/uploads/` — images uploaded from the admin panel

## Security

The admin panel and every content-changing API route require a login
(HTTP Basic Auth). Set these **before deploying** (in Render: Dashboard →
your service → **Environment**):

| Variable | Purpose |
|---|---|
| `ADMIN_USER` | Admin username |
| `ADMIN_PASS` | Admin password — pick something long and unique |

If you run `node server.js` locally without setting them, a random
password is generated and printed to the terminal on every startup —
convenient for testing, but it changes on every restart, so always set
real values in production.

Also built in:
- **Brute-force protection** — 6 wrong login attempts from the same IP blocks it for 10 minutes.
- **Spam protection** on the partner form — a hidden field bots tend to auto-fill; real
  submissions are unaffected.
- **Security headers** (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`) on every response.
- A single bad request can't crash the server for other visitors — errors are caught and logged instead.

## Admin panel

Everything is editable: hero slides (texts + banner images), statistics, products,
news (photo articles or YouTube videos), team, certifications (OEM / specs / certificates),
**SEO**, contacts and the brand film. Multilingual fields have EN / KO / RU tabs at the top.
Press **Save** — open site tabs update instantly (BroadcastChannel), other visitors
see changes on their next page load. "Applications" shows everyone who filled the
partner form.

### SEO section

The **🔍 SEO** tab lets you set, per page (Home, About, Catalogue, News, Partnership,
Certifications), the exact **Title**, **Meta Description** and **Keywords** search
engines show — plus an **index / noindex** switch to hide a page from Google entirely.
These are written straight into the page's HTML by `server.js` on every request, so
Google sees them without needing to run any JavaScript.

Each **product** and **news post** also has its own optional SEO fields (open the
item in the Products/News section and scroll to the "🔍 SEO" part at the bottom).
Products and news currently open in an on-page window rather than their own URL, so
these overrides feed two things instead of a separate indexable page: (1) structured
data (`Product`/`NewsArticle` JSON-LD) embedded in `catalogue.html`/`news.html`,
which is what allows Google to show rich results, and (2) the browser tab title
while that item's window is open. Leave them blank to fall back to the item's own
name/description automatically.

**Deploying to static hosting** (Netlify, GitHub Pages, shared hosting): edit
everything locally in the admin, then upload the whole folder *except* `server.js`,
`admin.html`, `assets/js/admin.js` and `leads.json`. The site reads the uploaded
`content.json` directly, so all your edits are live. (The partner form only stores
applications when the Node server runs — on static hosting connect Formspree instead.)

## Pages

| File | Page |
|---|---|
| `index.html` | Homepage — 3-banner hero slider, stats, about preview, hero products, latest news, team, partner CTA |
| `about.html` | Mission/vision, stats, product categories, YouTube brand film, team |
| `catalogue.html` | All products with oil-type & vehicle-type filters; click a product for the detail window (4-photo slider, specs, sizes, related products) |
| `news.html` | All news; click a card for the detail window (photo article or YouTube video + article) |
| `partnership.html` | Advantages + become-a-partner contact form |
| `certifications.html` | OEM approvals, industry specifications, certificates |

## Editing content

Use the **admin panel** — it covers hero slides, stats, products, news, team,
certifications, contacts and videos. Two things still live in code:

- **UI labels / translations** (menu names, section headings, button texts) —
  `assets/js/i18n.js` (`en`, `ko`, `ru` blocks). The third language is currently
  Russian; to change it, replace the `ru` block and the `РУ` button label in `assets/js/main.js`.
- **Built-in fallback content** (used only when no `content.json` is available) — `assets/js/data.js`.

## Replacing placeholder images

All images in `assets/img/` are generated SVG placeholders. Replace them with real
photos using the **Upload image** buttons in the admin panel (recommended), or swap
the files directly:

- `banner-1..3.svg` — homepage hero campaign banners (recommend ≥1920×900 JPG)
- `about-banner.svg` — about preview photo
- `p1-1.svg … p8-4.svg` — product photos, 4 per product (square, ≥800×800)
- `news-1..5.svg` — news cover images (16:9)
- `team-1..4.svg` — team portraits
- `cert-*.svg` — certificate badges

## Partner form

Applications submitted on the Partnership page are saved to `leads.json` and shown
in the admin panel under **📥 Applications** (with a counter badge). On static hosting
without the Node server, connect [Formspree](https://formspree.io) or a similar service.
