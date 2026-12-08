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

## Colour-variant photography
`PRODUCTS[].variants` maps a colour to its own gallery; colours without an entry use the default `gallery`.
Selecting a colour swaps the main image and thumbnails (desktop grid, mobile swipe gallery, viewer), and the bag and
checkout thumbnails follow the chosen colour.
- The Form Knit: Black → `assets/products/the-form-knit/black.webp`, Charcoal → `charcoal.webp`, Stone → default photography.
- Originals (PNG, not deployed) are kept in `src/originals/`. Each shot sets `pos` (object-position) and optional `zoom`.

## Verified product information (from the original site)
Names, codes, prices (LE 750 / 890 / 820 / 950), descriptions, sizes S–XL, each piece's colour and the Stone / Black /
Charcoal palette the original store offered.

## Still needs real business information
- **Product photography** — the site uses licensed Unsplash knitwear editorials (`PHOTO` in app.js) as stand-ins.
- **Materials / composition** and **garment measurements** — currently "on the care label" and "write to us".
- **Delivery fees and timings** — copy says the fee is confirmed by phone.
- **Exchange policy** — copy is availability-based with no fixed window.
- **Customer-care email** — `CONFIG.email`. **Instagram** — `CONFIG.instagramHandle` (hidden while empty).
- **Orders** — `CONFIG.orderEndpoint` is null, so checkout runs as a labelled preview. Point it at an endpoint
  (serverless function, Shopify draft-order proxy, form backend) to take real cash-on-delivery orders.
- **Card payment** — hidden until a hosted gateway (Paymob / Kashier / Fawry) is integrated; then set `cardPaymentsLive`.
