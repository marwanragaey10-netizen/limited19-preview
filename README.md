# LIMITED 19 — DROP 01 storefront

Static storefront for LIMITED 19 (designed & developed by RI3O Studio). Plain HTML, CSS and JavaScript — no framework, no build step to deploy.

## Structure
- `src/shell.html` — page shell (nav, menu, bag drawer, footer). Edit this, not the root `.html` files.
- `styles.css` — design system and all layouts (dedicated mobile rules).
- `app.js` — catalogue, router, pages, bag, checkout. `CONFIG` and `PRODUCTS` live at the top.
- `index.html`, `shop.html`, `product/*.html`, … — **generated** static pages (see below).
- `tools/serve.js` — local dev server · `tools/prerender.py` — static page generator.
- `vercel.json` — static hosting, clean URLs (`/shop` → `shop.html`), `404.html` for unknown paths.

## Design system
All sizing comes from the tokens at the top of `styles.css` (section 0):
container `--page-max` 1440px with `--gutter` side margins (`--pad` aligns every band to it), section rhythm
`--section` / `--section-sm`, type scale `--fs-display … --fs-label` (clamp), `--control-h` 52px (50px mobile),
`--input-h`, `--swatch`, `--border`, `--gap`, and aspect ratios `--ar-card` 4:5, `--ar-portrait` 3:4,
`--ar-gallery`, `--ar-square`, `--ar-wide`. Breakpoints: desktop ≥1024, tablet 700–1023, mobile ≤699.

## Develop
```
node tools/serve.js 4173        # http://localhost:4173
```

## Regenerate static pages (after editing shell, styles copy or app.js)
```
node tools/serve.js 4173 &
pip install playwright && python3 tools/prerender.py   # CHROME_PATH=/path/to/chrome optional
```
Each route is rendered to real HTML (content, per-page title/description/canonical, product JSON-LD) so search engines,
link previews and visitors without JavaScript see the brand and products. The app takes over after load.

## Colour variants & photography
Each product has `images`: a map from colour to that colour's gallery (`PRODUCTS` in app.js). `pictured` names the colour
shown by default. Selecting a colour — on the product page or on a product card — swaps the images **only if that colour
has its own entry**; otherwise the existing photos stay and the page says "Charcoal photography coming soon — shown in Black"
(a "Shown in …" tag sits on the main image; the bag line says "Image shows …"). The chosen colour travels to the product page
as `?color=charcoal`, is saved with the bag line, and each colour is a separate bag line.

| Product | Colours | Photography |
|---|---|---|
| The Form Knit | Stone, Black, Charcoal | all three |
| The Structure Knit | Charcoal, Stone, Black | all three |
| The Everyday Layer | Black, Stone, Charcoal | all three |
| The Soft Form | Oat, Black, Charcoal | all three |

Variant files live in `assets/products/<slug>/` (e.g. `structure-knit-stone.webp`). The Stone/Charcoal/Black variants for
Structure, Everyday and Soft were cut from the supplied lookbook images (originals in `src/originals/`); most are ~400–500px
wide, so higher-resolution exports will look sharper on large screens.

To add photography: save `assets/products/<slug>/<colour>.webp` (portrait), then add one line to that product's
`images`, e.g. `STONE: [shot('the-soft-form/soft-form-stone', 1200, 1500, '50% 40%', 'Front')]`. Nothing else needs changing.
Keep original files in `src/originals/<slug>/` (not deployed).

## Verified product information (from the original site)
Names, codes, prices (LE 750 / 890 / 820 / 950), descriptions, sizes S–XL, each piece's colour and the Stone / Black /
Charcoal palette the original store offered.

## Still needs real business information
- **Product photography** — the site uses licensed Unsplash knitwear editorials (`PHOTO` in app.js) as stand-ins.
- **Materials / composition** and **garment measurements** — currently "on the care label" and "write to us".
- **Delivery fees and timings** — copy says the fee is confirmed by phone.
- **Exchange policy** — copy is availability-based with no fixed window.
- **Contact inquiry form** — set `CONFIG.web3formsKey` (free key from web3forms.com) so messages are emailed to you directly; until then Submit opens the visitor's email app addressed to `CONFIG.email`.
- **Customer-care email** — `CONFIG.email`. **Instagram** — `CONFIG.instagramHandle` (hidden while empty).
- **Orders** — `CONFIG.orderEndpoint` is null, so checkout runs as a labelled preview. Point it at an endpoint
  (serverless function, Shopify draft-order proxy, form backend) to take real cash-on-delivery orders.
- **Card payment** — hidden until a hosted gateway (Paymob / Kashier / Fawry) is integrated; then set `cardPaymentsLive`.
