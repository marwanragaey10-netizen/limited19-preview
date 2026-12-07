# LIMITED 19 — DROP 01 storefront

Redesigned storefront for LIMITED 19 (design & build: RI3O Studio).
Static site, no build step: plain HTML, CSS and JavaScript.

## Files
- `index.html` — page shell: navigation, menu, bag drawer, footer, SEO meta
- `styles.css` — full design system and every page layout (desktop + dedicated mobile rules)
- `app.js` — catalogue, router, product pages, bag, checkout, policy pages
- `vercel.json` — static hosting + clean-URL rewrites so `/product/the-form-knit` etc. load directly
- `robots.txt`, `sitemap.xml`, `favicon.svg`

## Routes
`/` · `/shop` · `/product/the-form-knit` · `/product/the-structure-knit` · `/product/the-everyday-layer` ·
`/product/the-soft-form` · `/about` · `/checkout` · `/order/confirmation` · `/shipping-returns` ·
`/contact` · `/privacy` · `/terms` · `/access` (hidden page, code `LIMITED19`, kept from the original site)

## Demo status
LIMITED 19 is a concept store built by RI3O Studio for the portfolio. Contact links, the footer
and the checkout point back to RI3O Studio, and checkout is labelled as a demo.

## Turning it into a real store — edit `CONFIG` and `PRODUCTS` at the top of app.js
- `email`, `instagramHandle`: placeholders — set the brand's real contact details.
- `shipping`, `freeShippingOver`, `deliveryDays`: placeholder fees and timings.
- `SIZE_CHART`: placeholder measurements — replace with real garment measurements.
- Product colours, details and fit notes were written for the redesign. Names, codes, prices
  and descriptions come from the original site.
- Images are the same Unsplash photos the original site used. Gallery shots are crops of
  each product photo. Swap in real product photography when it's ready (`PHOTO` in app.js).

## Orders and payments (what's real, what's not)
- Bag, colour/size validation, quantities, subtotal, delivery-by-governorate and checkout
  validation all work in the browser. The bag is saved in localStorage.
- `orderEndpoint: null` → **preview mode**: checkout says so clearly, and nothing is sent or charged.
  Set it to an HTTPS endpoint that accepts the order JSON via POST (serverless function, Shopify
  draft-order proxy, form backend…) to take real cash-on-delivery orders.
- Card payment is shown as "at launch" and can't be selected. Hook up a hosted gateway page
  (Paymob / Kashier / Fawry) server-side, then set `cardPaymentsLive: true`.
  Card details should never be collected on this page.

## Deploy
Push these files to the repo root (replacing the Vite app) or run `vercel` in this folder.
`vercel.json` sets framework to "Other" with no build step, so it works on the existing project
without changing dashboard settings. Update the domain in `robots.txt` / `sitemap.xml`.
