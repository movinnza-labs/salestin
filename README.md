# SELESTIN Professional — website

Marketing and catalogue website for **SELESTIN Professional** (Xplore Beauty Wellness LLP), built with
**Next.js 16 (App Router)**. There is no CMS, admin panel or database: all pages, products, ranges, banners, blog
posts, navigation, footer and company details live in JSON files in `src/content/`, and every page is built ahead of
time. Customer and salon/distributor enquiries are validated on the server and **emailed** to the company.

| | |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS 4, Lucide icons |
| Content | JSON files in `src/content/`, images and video in `public/media/` |
| Forms | Server actions + Zod validation, honeypot / time-trap / rate-limit spam protection, email via nodemailer |
| SEO | Per-page meta + Open Graph, canonical URLs, `sitemap.xml`, `robots.txt`, Organization / Breadcrumb / Product / BlogPosting JSON-LD |
| Analytics | Google Analytics 4 and Search Console verification, set in `src/content/site-settings.json` |

> Until December 2026 the site used Payload CMS + PostgreSQL. That version is kept in git (tag `payload-cms-final`,
> branch `client-brief`), with a database dump in `D:\salestin-payload-backup-2026-12-17`.

---

## 1. Local development

**Requirements:** Node.js 20.9+ (22 or 24 recommended), pnpm 9+ (`corepack enable`).

```bash
pnpm install
cp .env.example .env     # then fill in the values (see below)
pnpm dev                 # http://localhost:3000
```

| Variable | Required | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SERVER_URL` | yes | Public site URL, no trailing slash. Used for canonical URLs, sitemap, Open Graph images. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM_ADDRESS`, `SMTP_FROM_NAME` | in production | Delivers the enquiry emails (see §4). |

`.env` is git-ignored. Never commit real credentials; `.env.example` holds placeholders only.

Quality checks: `pnpm typecheck`, `pnpm lint`, `pnpm build`.

---

## 2. Editing content

Edit the files below, then redeploy (`pnpm dev` shows changes immediately). `src/content/types.ts` describes every
field.

| File | What it controls |
|---|---|
| `pages.json` | Home (`slug: home`), About Us, Salon Partner, Contact, Home v2, Home v3 — each a list of blocks in `layout` |
| `products.json` | Products: images & gallery, before & after pairs, size, summary, description, badges, free-from, `professionalOnly`, range, category, audience, concerns, benefits, ingredients, SEO (`meta`). `featured: true` = best seller; `sortOrder` sets the order. |
| `ranges.json` | Nano Silk Arginina, Keratin Shine Bond, Morocco Argan Serum, Skincare, Premium Wax, Brazilian Pro Liss, Blonde Elevation — each with a story; page at `/ranges/<slug>` |
| `categories.json` | Hair Care, Skin Care, Waxing (shop filter and `/collections/<slug>`) |
| `banners.json` | Home hero slides (`placement: "hero"`) and offers (`placement: "offer"`); `active`, optional `startsAt` / `endsAt` |
| `posts.json` | Blog posts (`/blog`, `/blog/<slug>`, 9 per page) — currently empty |
| `site-settings.json` | Company name, address, phone, email, WhatsApp, Google Maps embed, SEO defaults, GA4 ID, Search Console code, enquiry email |
| `header.json`, `footer.json` | Announcement bar, navigation (items with `subLinks` become dropdowns), header button, footer columns |
| `media.json` | Alt text, size and focal point of each file in `public/media/` |

### References between files

- **Images** by file name: `"image": "argan-serum.jpg"` → `public/media/argan-serum.jpg`. To add one, put the file in
  `public/media/` and add an entry to `media.json` (at least `id`, `alt`, `width`, `height`, `sizes: {}`; `alt` is
  required for accessibility and SEO). Videos work the same way (`"mimeType": "video/mp4"`).
- **Products, ranges, categories** by slug: `"range": "brazilian-pro-liss"`, `"products": ["prolonger-shampoo", …]`.
- **Links:** `{ "type": "internal", "reference": { "relationTo": "pages", "value": "contact" }, "label": "…" }`
  (`relationTo`: `pages`, `products`, `product-categories`, `ranges` or `posts`), or
  `{ "type": "custom", "url": "/shop", "label": "…" }`. A link whose target is `null` is hidden (the footer's
  Privacy Policy and Terms links wait for those pages).

An unknown image or slug stops the build with a message naming it, so mistakes never reach the live site.

### Adding a product

1. Put the photos in `public/media/` and add them to `media.json`.
2. Copy an existing entry in `products.json`, give it a new `id` (any unused number) and `slug`, and fill in the
   fields. `audience` is `salon` and/or `home`; `concerns` and `freeFrom` use the values in
   `src/lib/productOptions.ts` (add new options there).
3. Run `pnpm dev`, check `/products/<slug>` and `/shop`, then deploy.

### Pages and blocks

Each page's `layout` is a list of blocks; `blockType` picks the component in `src/components/blocks/`:
`banners` · `heroSlider` · `pageHero` · `featureStrip` · `rangeGrid` · `categoryGrid` · `splitContent` · `pillars` ·
`productSteps` · `productGrid` · `ctaBanner` · `contactSection` · `richText` · `companyDetails` · editorial blocks
(`editorialHero`, `marquee`, `manifesto`, `pillarIndex`, `productCarousel`, `ingredientSpotlight`, `statementCta`) ·
studio blocks (`splitHero`, `taglineStrip`, `statement`, `ctaBand`) · `treatmentCards` · `productShowcase`.
Rich-text fields use Lexical JSON, rendered by `src/components/ui/RichText.tsx`.

**Policy pages:** Privacy Policy and Terms were unpublished drafts and are not in `pages.json` yet. Add them as pages
(slugs `privacy-policy`, `terms-and-conditions`) with a `richText` block, and set the two footer links in
`footer.json` to those slugs.

### Alternative homepages

`/home-v2` (editorial) and `/home-v3` (studio) are hidden from search engines. To make one the live homepage, change
the current home page's slug to `home-v1` with `"hideFromSearch": true`, then change the chosen page's slug to `home`
and remove its `hideFromSearch`. The model photos used by v3 are AI-generated stand-ins; replace them with real
photography before launch.

---

## 3. Deployment

The site is a standard Node.js Next.js app with no database, so it runs on Railway, Hostinger (Node.js hosting),
Vercel, a VPS or Docker. All pages are pre-built; only the two enquiry forms run on the server.

### Railway (kept cheap)

The `Dockerfile` follows *Reducing Railway Billing* (Movinnza, Oct 2026): `node:22-slim`, multi-stage, only the
Next.js **standalone** server in the image, non-root user, `MALLOC_ARENA_MAX=2`. `next.config.ts` uses WebP only,
1-year image caching and fewer image sizes. `railway.json`: Dockerfile builder, 1 replica, healthcheck
`/robots.txt`, sleep off.

1. Create a Railway project with one service from this GitHub repo (no database or volume needed).
2. Variables: `NEXT_PUBLIC_SERVER_URL` (`https://selestinprofessional.com`) and the `SMTP_*` values.
3. Deploy, then connect the domain under **Networking → Custom domain** and submit `/sitemap.xml` in Search Console.
4. Settings: usage alert just above a normal month (no low hard limit), PR environments off. Watch
   **Metrics → Memory** for a day or two after deploying.
5. Recommended: Cloudflare in front (caches images, CSS, JS; `www` redirect there; Bot Fight Mode if needed).

### Hostinger (Node.js Web App)

1. hPanel → **Websites → Add website → Node.js Apps** (or the existing app) → **Import Git repository**:
   `movinnza-labs/salestin`, branch `nextjs-only` (or `main` once it is updated).
2. Build settings: framework **Next.js**, Node **22.x**, build command `npm run build`, start command
   `npm run start`, output directory `.next` (Hostinger detects pnpm from the lockfile).
3. Environment variables: `NEXT_PUBLIC_SERVER_URL` (the site URL, no trailing slash), the `SMTP_*` values, and
   optionally `MALLOC_ARENA_MAX=2`.
4. Deploy, then connect the domain and turn on SSL in hPanel.

Hostinger copies the app folder, which breaks pnpm's usual symlinked `node_modules`; `nodeLinker: hoisted`
(`pnpm-workspace.yaml`, `.npmrc`) prevents that. The standalone output is only used in the Docker image
(`BUILD_STANDALONE=true`), because Hostinger runs `next start` itself.

### Other hosts

```bash
pnpm install --frozen-lockfile
pnpm build
pnpm start          # PORT defaults to 3000
```

> The build and dev scripts use webpack (`--webpack`) because Next 16's Turbopack fails to resolve
> `next/font/google` in this project. pnpm uses a flat (`nodeLinker: hoisted`) `node_modules` (needed by hosts such
> as Hostinger that copy the app folder) and is pinned with `packageManager`.

---

## 4. Enquiry forms & email

- **Customer form** (Contact page): name*, email*, phone, salon/business, city, enquiry type*, product, message*.
  `/contact?product=<slug>` preselects a product (used by every "Enquire" button).
- **Salon / distributor form** (Salon Partner page): salon or distributor*, name*, business name*, phone/WhatsApp*,
  email*, city*, message.
- Validation runs on the server (Zod, `src/lib/validation/inquiry.ts`); errors are shown per field.
- Spam protection: hidden honeypot field, minimum fill time, 5 submissions / 10 min per IP.
- Each enquiry is **emailed** to `enquiryNotificationEmail` in `site-settings.json` (falls back to `email`), with the
  sender as reply-to. **Enquiries are not stored anywhere else**: a success message is only shown after the SMTP
  server accepted the email. Without `SMTP_HOST`, development prints the enquiry in the terminal; production shows
  an error asking visitors to phone, WhatsApp or email instead.

---

## 5. Project structure

```
src/
  app/
    (frontend)/            pages: home, [slug], shop, ranges, products, collections, blog, actions.ts (forms)
    sitemap.ts robots.ts icon.svg
  content/                 site content (JSON) + types.ts
  components/
    blocks/                one React component per block + RenderBlocks
    layout/ product/ forms/ ui/   header, footer, product card/gallery/before-after/shop, forms, primitives
  lib/                     content loading (content.ts), product options, SEO, links, media, WhatsApp, validation
public/brand/              logo SVGs and favicon
public/media/              content images and video (with pre-made 400/900/1200 px sizes)
```

---

## 6. Content notes — please review with the client

Source material: `salestin final.pdf` (12 image-based brochure pages), `logo.cdr.zip` (CorelDRAW logo) and the
client brief (Nov 2026).

1. **Brand spelling.** The logo and brochure spell the brand **SELĒSTIN / SELESTIN Professional**; the site uses the
   logo spelling. The back page of the brochure misspells it “SELESTN” — not used.
2. **Logo.** The CDR file only contained a 256 px preview, so the logo was vector-traced from the brochure.
   Please replace `public/brand/logo*.svg` and `src/components/ui/logoPath.ts` with an official SVG export.
3. **Address:** the brochure read “Banner Pune Maharashta”; following the brief (“Baner office”) it is now
   “E-602, Green Zone, Sr. No. 57+58, Baner, Pune, Maharashtra 411038”. Please confirm.
4. **Products vs. the brief.** The brief lists Nano Silk Arginina as five products (incl. Smoothing Mask). The site
   also has **Smoothing Prolonger Shampoo (300 ml)** from the brochure, placed in Nano Silk Arginina. The brochure
   shows Smoothing Mask (250 ml) and Smoothing Prolonger Shampoo (300 ml) as smaller, home-care sizes, but the brief
   says the range is for salons, so both are set to *Salon*. Confirm whether to keep, move or hide them.
5. **Shop filters to confirm:** each product's audience and concerns were assigned from the brochure wording
   (`audience` and `concerns` in `src/content/products.json`). *Professional only* is set on the products labelled “Professional Use /
   Only” in the brochure (Pre Clarifying Shampoo, Protein Hair Treatment, Prolonger Shampoo).
6. **Salon Partner benefits** are written neutrally from the brochure; commercial terms (margins, minimum order,
   training) are for the client to add.
7. **Skincare** has no specific products yet, so its range page shows an enquiry prompt. “Clinically proven results”
   is the brochure's claim — confirm it can be substantiated.
8. **Corrected typo:** brochure page 9 “REJJENATE & HYDRATE” is shown as “Rejuvenate & Hydrate”.
9. **Kept as written:** “Our Believe”, “Vegetables Oil”, “Liposoluable”, “Arginia / Arginina / Arginine”,
   “Sulfate / Sulphate”, “Sodium & Paraben Free” (Prolonger Shampoo label).
10. **Waiting for the client:** WhatsApp number, GA4 measurement ID, Search Console code, policy texts, blog posts,
    before & after photos, offers for the home page, domain access.
11. Product photos are cropped from the brochure. For sharper pages, add original photography to `public/media/` + `media.json`.
