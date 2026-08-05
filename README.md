# ZOON Motor Oil — Website + Admin Panel

Trilingual (EN / 한국어 / RU) website for the Korean motor oil brand **ZOON**, with
a built-in admin panel. Pure static HTML/CSS/JS — no build step, no Node server.
All content lives in **Supabase** (database + image storage + admin login) and is
read directly from the browser, both on the public site and in the admin panel.

- **Hosting:** [Vercel](https://vercel.com) — deploys automatically on every push to `main`
- **Data:** [Supabase](https://supabase.com) — Postgres tables + Storage + Auth
- **Repo:** github.com/Asrgroup1/zoon-oil-website

## How it fits together

```
Browser (any visitor)  ──┐
                          ├──▶  Supabase (public read via Row Level Security)
Admin panel (logged in) ─┘          + public insert-only on the partner-leads table
                                     + full read/write once logged in via Supabase Auth
```

There is no backend server. `assets/js/supabase-client.js` holds the Supabase
project URL and **publishable key** (safe to expose — it only grants what the
database's Row Level Security policies allow, see `supabase/setup.sql`).

## One-time setup (already done for this project — for reference)

1. **Supabase project** created, schema + seed data loaded by running
   `supabase/setup.sql` in Supabase Dashboard → SQL Editor. Re-running it is
   safe (every insert uses `ON CONFLICT DO UPDATE`).
2. **Admin login** created in Supabase Dashboard → Authentication → Users →
   Add user (email + password, "Auto confirm" checked). This is the *only*
   login the admin panel accepts — there is no public sign-up.
3. **Vercel project** created, GitHub repo imported, Application Preset set to
   **Other** (the site is static files, not a Node app).

## Running locally

No install needed — it's static files. Any static server works, e.g.:

```bash
npx serve .
```

Then open `http://localhost:3000`. The site talks to the *real* Supabase
project (same one Vercel uses) — there's no separate local database.

## Admin panel

**`/admin.html`** — requires the Supabase Auth login created above. Covers:
hero slides, statistics, products, news (photo articles or YouTube videos),
team, certifications (OEM / specs / certificates), **SEO**, and settings
(contacts, brand film). Multilingual fields have EN / KO / RU tabs at the top.
Press **Save** — every table is fully rewritten from what's on screen, open
site tabs update instantly (BroadcastChannel), other visitors see changes on
their next page load. **Applications** shows everyone who filled the partner
form, pulled live from the `leads` table.

### SEO section

Per page (Home, About, Catalogue, News, Partnership, Certifications): **Title**,
**Meta Description**, **Keywords**, and an **index / noindex** switch. Because
there's no server to inject these into the raw HTML, they're applied by
JavaScript right after the page loads (`applyPageSEO()` in `main.js`) — Google's
renderer picks these up, but this is a deliberate trade-off of the no-backend
architecture (a server-rendered page would be marginally more SEO-robust).

Each **product** and **news post** has its own optional SEO fields (open the
item in Products/News, scroll to "🔍 SEO"). Since products/news open in an
on-page window rather than their own URL, these feed: (1) JSON-LD structured
data injected into `catalogue.html`/`news.html` for rich results, and (2) the
browser tab title while that item's window is open. Leave blank to fall back
to the item's own name/description.

## Editing content

Use the **admin panel** for everything except:

- **UI labels / translations** (menu names, section headings, button texts) —
  `assets/js/i18n.js` (`en`, `ko`, `ru` blocks).
- **Built-in fallback content** (used only if Supabase is unreachable) —
  `assets/js/data.js`.

## Database schema

See `supabase/setup.sql` — tables for `hero_slides`, `stats`, `products`,
`news`, `team_members`, `settings`, `cert_oem`, `cert_specs`, `cert_cards`,
`seo_pages`, `leads`, plus Row Level Security policies (public read-only on
content, public insert-only on `leads`, full access once authenticated) and
the `zoon-images` Storage bucket admin uploads go to.

## Replacing placeholder images

All images in `assets/img/` are generated SVG placeholders. Replace them with
real photos using the **Upload image** buttons in the admin panel (goes to
Supabase Storage) — no manual file swapping needed.

## Partner form

Submissions on the Partnership page insert directly into Supabase's `leads`
table (public insert-only — visitors can never read other applications) and
appear in the admin panel under **📥 Applications**. A hidden honeypot field
silently drops bot submissions.

## `content.json`

Kept in the repo as a historical snapshot — it's what `supabase/setup.sql`
was generated from. The live site no longer reads it.
