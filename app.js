/* ==========================================================================
   LIMITED 19 — storefront application
   Plain JavaScript, no build step. Sections:
   1. Config        2. Catalogue      3. Helpers       4. Bag (state)
   5. Views         6. Router         7. UI behaviours 8. Boot
   ========================================================================== */
{
'use strict';

/* --------------------------------------------------------------------------
   1. CONFIG — edit these values before launch
   -------------------------------------------------------------------------- */
const CONFIG = {
  currency: 'LE',
  // Contact details shown across the site. Confirm before launch.
  // This is a concept demo: contact links point to the studio that built it.
  email: 'ri3ostudio19@gmail.com',
  instagramHandle: 'ri3o_studio',
  studioUrl: 'https://ri3o-studio.vercel.app',
  // Delivery fees by zone (EGP) and free-delivery threshold.
  shipping: { cairo: 75, delta: 90, far: 110 },
  freeShippingOver: 2500,
  deliveryDays: { cairo: '2–3 business days', delta: '3–5 business days', far: '4–6 business days' },
  maxQtyPerLine: 5,
  // Set to an HTTPS endpoint (Shopify app proxy, serverless function, form
  // backend…) that accepts the order JSON via POST. While null, checkout runs
  // in clearly-labelled PREVIEW mode: nothing is transmitted, no payment taken.
  orderEndpoint: null,
  // Card payments must go through a hosted gateway page (e.g. Paymob, Kashier,
  // Fawry). Set to true only once that redirect is wired up server-side.
  cardPaymentsLive: false,
};

/* --------------------------------------------------------------------------
   2. CATALOGUE — DROP 01 (names, codes and prices from the original site)
   -------------------------------------------------------------------------- */
const PHOTO = {
  form: '1576566588028-4147f3842f27',
  structure: '1618354691373-d851c5c3a990',
  everyday: '1620799140408-edc6dcb6d633',
  soft: '1608234807905-4466023792f5',
  campaign: '1483985988355-763728e1935b',
};

const COLORS = {
  STONE: '#c8c0b3', OAT: '#ddd2bf', CHARCOAL: '#4a4845', BLACK: '#171716', IVORY: '#efe9de',
};

// Gallery shots are art-directed crops of each product's photograph.
const SHOTS = [
  { label: 'Front' },
  { label: 'Texture', fp: [0.5, 0.42, 2.2] },
  { label: 'Detail', fp: [0.5, 0.72, 1.7] },
  { label: 'Silhouette', fp: [0.5, 0.5, 1.25] },
];

const PRODUCTS = [
  {
    slug: 'the-form-knit', code: 'L19 / 001', name: 'The Form Knit', price: 750,
    colors: ['STONE', 'CHARCOAL', 'BLACK'], pictured: 'STONE', tone: 'light',
    photo: PHOTO.form,
    short: 'A considered silhouette with a quiet texture.',
    description: 'A considered silhouette. Quiet texture. Designed to become part of your everyday uniform — easy over a slip skirt, sharp with tailored trousers.',
    details: ['Relaxed body, dropped shoulder', 'Ribbed crew neck, cuffs and hem', 'Mid-weight knit for layering', 'Hip length'],
    fit: 'Relaxed fit. True to size; size down for a closer shape.',
  },
  {
    slug: 'the-structure-knit', code: 'L19 / 002', name: 'The Structure Knit', price: 890,
    colors: ['CHARCOAL', 'BLACK', 'STONE'], pictured: 'CHARCOAL', tone: 'dark',
    photo: PHOTO.structure,
    short: 'A clean shape with deliberate weight.',
    description: 'A clean shape with a deliberate weight. Nothing added without a reason. A firm, dense knit that holds its line from shoulder to hem.',
    details: ['Structured, boxy body', 'High ribbed neckline', 'Heavier-gauge knit', 'Slightly cropped length'],
    fit: 'Boxy fit with a slightly cropped length. True to size.',
  },
  {
    slug: 'the-everyday-layer', code: 'L19 / 003', name: 'The Everyday Layer', price: 820,
    colors: ['BLACK', 'CHARCOAL', 'OAT'], pictured: 'BLACK', tone: 'dark',
    photo: PHOTO.everyday,
    short: 'An understated layer built for repeat wear.',
    description: 'An understated layer built around comfort, proportion and repeat wear. The piece you reach for first on a cold morning.',
    details: ['Straight, easy body', 'Soft rib trims', 'Light-to-mid weight knit', 'Regular length'],
    fit: 'Regular fit. True to size.',
  },
  {
    slug: 'the-soft-form', code: 'L19 / 004', name: 'The Soft Form', price: 950,
    colors: ['OAT', 'IVORY', 'STONE'], pictured: 'OAT', tone: 'light',
    photo: PHOTO.soft,
    short: 'Soft in feel. Strong in form.',
    description: 'Soft in feel. Strong in form. The final piece of the first collection — a generous knit with a brushed hand and a confident volume.',
    details: ['Generous, oversized body', 'Brushed, soft-touch finish', 'Deep ribbed cuffs', 'Longline length'],
    fit: 'Oversized fit. Size down for a less voluminous look.',
  },
];
const bySlug = Object.fromEntries(PRODUCTS.map(p => [p.slug, p]));

const SIZE_CHART = [
  // cm, garment measurements
  { size: 'S', bust: '104', length: '62', sleeve: '57', fits: 'UK 6–8 / EU 34–36' },
  { size: 'M', bust: '110', length: '64', sleeve: '58', fits: 'UK 10 / EU 38' },
  { size: 'L', bust: '116', length: '66', sleeve: '59', fits: 'UK 12 / EU 40' },
  { size: 'XL', bust: '122', length: '68', sleeve: '60', fits: 'UK 14 / EU 42' },
];
const SIZES = SIZE_CHART.map(s => s.size);

const GOVERNORATES = [
  ['Cairo', 'cairo'], ['Giza', 'cairo'], ['Qalyubia', 'cairo'],
  ['Alexandria', 'delta'], ['Beheira', 'delta'], ['Dakahlia', 'delta'], ['Damietta', 'delta'],
  ['Gharbia', 'delta'], ['Kafr El Sheikh', 'delta'], ['Monufia', 'delta'], ['Sharqia', 'delta'],
  ['Ismailia', 'delta'], ['Port Said', 'delta'], ['Suez', 'delta'],
  ['Faiyum', 'far'], ['Beni Suef', 'far'], ['Minya', 'far'], ['Asyut', 'far'], ['Sohag', 'far'],
  ['Qena', 'far'], ['Luxor', 'far'], ['Aswan', 'far'], ['Red Sea', 'far'], ['New Valley', 'far'],
  ['Matrouh', 'far'], ['North Sinai', 'far'], ['South Sinai', 'far'],
];

/* --------------------------------------------------------------------------
   3. HELPERS
   -------------------------------------------------------------------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => `${CONFIG.currency} ${Number(n).toLocaleString('en-US')}`;
const cap = s => s.charAt(0) + s.slice(1).toLowerCase();
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage unavailable */ } },
};
const IG_URL = `https://www.instagram.com/${CONFIG.instagramHandle}/`;

// Unsplash (imgix) URL builder: crops to an exact ratio, optional focal zoom.
function src(id, w, ratio = 1.25, fp) {
  const h = Math.round(w * ratio);
  let u = `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&h=${h}&q=78`;
  if (fp) u += `&crop=focalpoint&fp-x=${fp[0]}&fp-y=${fp[1]}&fp-z=${fp[2]}`;
  return u;
}
/**
 * Responsive <img> inside a texture frame.
 * sizes: CSS sizes attribute. ratio: height / width. eager: above the fold.
 */
function pic(id, { alt = '', ratio = 1.25, fp, sizes = '100vw', eager = false, cls = '', widths = [480, 800, 1200, 1600] } = {}) {
  const set = widths.map(w => `${src(id, w, ratio, fp)} ${w}w`).join(', ');
  return `<div class="frame ${cls}"><img src="${src(id, widths[1], ratio, fp)}" srcset="${set}" sizes="${sizes}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></div>`;
}
const dots = cs => `<span class="dots" aria-label="Colours: ${cs.map(cap).join(', ')}">${cs.map(c => `<i class="dot" style="background:${COLORS[c]}"></i>`).join('')}</span>`;
const arrow = '<span class="arr" aria-hidden="true">→</span>';

/* --------------------------------------------------------------------------
   4. BAG STATE
   -------------------------------------------------------------------------- */
const BAG_KEY = 'l19_bag_v1';
let bag = store.get(BAG_KEY, []).filter(l => bySlug[l.slug] && SIZES.includes(l.size));

const bagCount = () => bag.reduce((s, l) => s + l.qty, 0);
const bagSubtotal = () => bag.reduce((s, l) => s + bySlug[l.slug].price * l.qty, 0);
function saveBag() { store.set(BAG_KEY, bag); renderBag(); }
function addToBag(slug, color, size, qty) {
  const key = `${slug}|${color}|${size}`;
  const line = bag.find(l => l.key === key);
  if (line) line.qty = Math.min(CONFIG.maxQtyPerLine, line.qty + qty);
  else bag.push({ key, slug, color, size, qty: Math.min(CONFIG.maxQtyPerLine, qty) });
  saveBag();
  const c = $('#bagCount'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump');
}
function setQty(key, qty) {
  const line = bag.find(l => l.key === key); if (!line) return;
  if (qty <= 0) bag = bag.filter(l => l.key !== key);
  else line.qty = Math.min(CONFIG.maxQtyPerLine, qty);
  saveBag();
}
function shippingFor(zone, subtotal) {
  if (subtotal >= CONFIG.freeShippingOver) return 0;
  return zone ? CONFIG.shipping[zone] : null;
}

/* --------------------------------------------------------------------------
   5. VIEWS
   -------------------------------------------------------------------------- */
function card(p, i, { sizes = '(max-width: 860px) 50vw, 45vw' } = {}) {
  return `
  <article class="card rv ${i % 2 ? 'd1' : ''}">
    <a class="card-media" href="/product/${p.slug}" data-link aria-label="${esc(p.name)} — ${money(p.price)}">
      <span class="card-num">${p.code}</span>
      ${pic(p.photo, { alt: `${p.name} in ${cap(p.pictured)}`, sizes, cls: 'main' })}
      ${pic(p.photo, { alt: '', sizes, fp: SHOTS[1].fp, cls: 'alt' })}
      <span class="card-cta">View piece ${arrow}</span>
    </a>
    <div class="card-info">
      <h3><a href="/product/${p.slug}" data-link>${esc(p.name)}</a></h3>
      <span class="price">${money(p.price)}</span>
      <p class="sub">${esc(p.short)}</p>
      <div class="card-meta">${dots(p.colors)}<span class="label">${p.colors.length} colours · S–XL</span></div>
    </div>
  </article>`;
}

const views = {};

/* ----- Home ----- */
views.home = () => ({
  title: 'LIMITED 19 — DROP 01 · Winter Knitwear',
  description: 'LIMITED 19 is an independent womenswear label. DROP 01: four winter knit pieces, produced in limited quantities. Cash on delivery across Egypt.',
  dark: true,
  html: `
  <section class="hero" id="hero">
    <div class="hero-media">${pic(PHOTO.soft, { alt: 'The Soft Form knit — LIMITED 19 Drop 01', ratio: 1.1, eager: true, widths: [800, 1200, 1800, 2400] })}</div>
    <figure class="hero-inset hero-fade">
      ${pic(PHOTO.form, { alt: 'The Form Knit in Stone', sizes: '250px', fp: SHOTS[1].fp, ratio: 1.33, widths: [300, 500, 700] })}
      <figcaption>L19 / 001 — The Form Knit</figcaption>
    </figure>
    <div class="hero-content">
      <h1 class="display"><span class="hl"><span>Drop</span></span><span class="hl"><span><em>Zero</em> One</span></span></h1>
      <div class="hero-side hero-fade">
        <div class="hero-meta label"><span>Winter 2026</span><span>04 pieces</span><span>Limited production</span></div>
        <p>Four knit pieces, made in small numbers and not repeated. Quiet in design, considered in weight, built to be worn every cold day of the season.</p>
        <a class="btn btn--light" href="/shop" data-link>Shop the collection ${arrow}</a>
      </div>
    </div>
    <span class="scroll-cue" aria-hidden="true"></span>
  </section>

  <div class="strip" aria-hidden="true"><div class="strip-track">${Array(2).fill(['Drop 01 — available now', 'Cash on delivery across Egypt', `Free delivery over ${money(CONFIG.freeShippingOver)}`, '14-day exchanges', 'Limited production — never restocked']).flat().map(t => `<span>${t}</span>`).join('')}</div></div>

  <section class="intro-sec" aria-labelledby="introTitle">
    <span class="label rv">LIMITED 19 — an independent label</span>
    <h2 id="introTitle" class="rv d1">Clothing doesn't need to be loud to be remembered. We make <em>small collections</em> of carefully selected pieces — and when they're gone, they're gone.</h2>
    <div class="intro-cols">
      <div class="rv"><h3>Less, but better</h3><p>Every drop is edited down to the pieces that earn their place. No fillers, no endless variations.</p></div>
      <div class="rv d1"><h3>Limited means limited</h3><p>Each piece is produced in a small, numbered run. We don't restock a drop once it sells through.</p></div>
      <div class="rv d2"><h3>Made to be worn</h3><p>Shape, weight and texture come first — so you reach for it again and again, all winter long.</p></div>
    </div>
  </section>

  <section class="collection" id="drop-01" aria-labelledby="dropTitle">
    <div class="sec-head">
      <h2 id="dropTitle" class="display rv">Drop <em>01</em></h2>
      <p class="rv d1">Four pieces. One statement. Each available in three colours and sizes S to XL.</p>
    </div>
    <div class="grid">${PRODUCTS.map((p, i) => card(p, i, { sizes: i === 0 || i === 3 ? '(max-width: 860px) 50vw, 58vw' : '(max-width: 860px) 50vw, 42vw' })).join('')}</div>
  </section>

  <section class="editorial" aria-labelledby="edTitle">
    <div class="ed-grid">
      <div class="ed-big rv-img">${pic(PHOTO.campaign, { alt: 'LIMITED 19 Drop 01 campaign', sizes: '(max-width: 860px) 100vw, 58vw' })}</div>
      <div class="ed-copy">
        <span class="label rv" style="color:rgba(243,240,235,.6)">The campaign — Winter 2026</span>
        <h2 id="edTitle" class="display rv d1">Not made for <em>everyone.</em></h2>
        <p class="rv d2">LIMITED 19 started with a simple rule: make fewer things, and make them matter. Drop 01 is four ideas about winter dressing — the uniform knit, the structured layer, the everyday piece and the soft statement.</p>
        <p class="rv d2">The shape. The weight. The texture. The way something sits on the body. That's where the work goes.</p>
        <a class="text-link rv d3" href="/about" data-link>Read our story ${arrow}</a>
      </div>
      <div class="ed-small rv-img">${pic(PHOTO.structure, { alt: 'The Structure Knit, close detail', sizes: '25vw', fp: SHOTS[2].fp, ratio: 1.33 })}</div>
      <p class="ed-quote rv">“Four pieces. One drop. Nothing extra.”</p>
      <div class="ed-row">
        <div class="rv-img">${pic(PHOTO.everyday, { alt: 'The Everyday Layer', sizes: '(max-width: 860px) 50vw, 25vw', ratio: 1.33, cls: 'f1' })}<p class="ed-cap label">L19 / 003 — The Everyday Layer</p></div>
        <div class="rv-img d1">${pic(PHOTO.soft, { alt: 'The Soft Form, texture detail', sizes: '(max-width: 860px) 100vw, 42vw', ratio: 0.69, fp: [0.5, 0.45, 1.6], cls: 'f2' })}<p class="ed-cap label">L19 / 004 — The Soft Form</p></div>
        <div class="rv-img d2">${pic(PHOTO.form, { alt: 'The Form Knit', sizes: '(max-width: 860px) 50vw, 25vw', ratio: 1, fp: [0.5, 0.55, 1.4], cls: 'f3' })}<p class="ed-cap label">L19 / 001 — The Form Knit</p></div>
      </div>
    </div>
  </section>

  <section class="pillars" aria-labelledby="pillarsTitle">
    <div class="sec-head" style="border:0">
      <h2 id="pillarsTitle" class="display rv" style="font-size:clamp(40px,5vw,76px)">The <em>details</em></h2>
      <p class="rv d1">What you can expect from every LIMITED 19 order.</p>
    </div>
    <div class="pillars-grid">
      <div class="pillar rv"><span class="num">i.</span><h3>Limited runs</h3><p>Small numbered production for every piece. Once a drop sells through, it isn't remade.</p></div>
      <div class="pillar rv d1"><span class="num">ii.</span><h3>Considered knits</h3><p>Chosen for hand-feel, weight and how they wear over time. Full care notes on every product page.</p></div>
      <div class="pillar rv d2"><span class="num">iii.</span><h3>Delivery across Egypt</h3><p>All 27 governorates, ${CONFIG.deliveryDays.cairo} in Cairo & Giza. Pay cash when it arrives. Free over ${money(CONFIG.freeShippingOver)}.</p></div>
      <div class="pillar rv d3"><span class="num">iv.</span><h3>Easy exchanges</h3><p>14 days to exchange size or colour. Inspect your order at the door before you pay.</p></div>
    </div>
  </section>

  <section class="closing">
    ${pic(PHOTO.everyday, { alt: '', ratio: 0.7, widths: [800, 1200, 1800, 2400], fp: [0.5, 0.5, 1.15] })}
    <div class="closing-inner">
      <span class="label rv">Drop 01 — while it lasts</span>
      <h2 class="display rv d1">Not more.<br>Just <em>enough.</em></h2>
      <a class="btn btn--light rv d2" href="/shop" data-link>Shop Drop 01 ${arrow}</a>
    </div>
  </section>

  <section class="insta" aria-labelledby="igTitle">
    <div class="sec-head">
      <h2 id="igTitle" class="display rv" style="font-size:clamp(40px,5vw,76px)">@limited<em>19</em></h2>
      <p class="rv d1">Drop 01, as worn. The campaign and the pieces, up close.</p>
    </div>
    <div class="insta-grid">
      ${[[PHOTO.soft, [0.5, 0.4, 1.8]], [PHOTO.form], [PHOTO.campaign, [0.5, 0.5, 1.5]], [PHOTO.structure], [PHOTO.everyday, [0.5, 0.35, 2]], [PHOTO.form, [0.5, 0.7, 2]]]
        .map(([id, fp], i) => `<div class="tile rv ${['', 'd1', 'd2'][i % 3]}">${pic(id, { alt: '', ratio: 1, fp, sizes: '(max-width: 860px) 33vw, 16vw', widths: [300, 500, 700] })}</div>`).join('')}
    </div>
  </section>`,
  mount: mountHome,
});

function mountHome() {
  const hero = $('#hero');
  requestAnimationFrame(() => setTimeout(() => hero && hero.classList.add('ready'), introPlaying ? 900 : 60));
}

/* ----- Shop ----- */
views.shop = () => ({
  title: 'Shop Drop 01 — LIMITED 19',
  description: 'Shop all four pieces of LIMITED 19 Drop 01 — winter knitwear in limited quantities. Sizes S–XL. Cash on delivery across Egypt.',
  html: `
  <section class="page-head">
    <span class="label rv">Shop — Drop 01</span>
    <h1 class="display rv d1">The <em>collection</em></h1>
    <p class="rv d2">Four knit pieces, each in three colours and four sizes. Produced once, in small numbers.</p>
  </section>
  <div class="shop-bar">
    <div class="chips" role="group" aria-label="Filter by tone">
      <button class="chip" data-tone="all" aria-pressed="true">All (4)</button>
      <button class="chip" data-tone="light" aria-pressed="false">Light tones</button>
      <button class="chip" data-tone="dark" aria-pressed="false">Dark tones</button>
    </div>
    <label class="select-wrap"><span class="label" style="margin-right:10px;color:var(--grey)">Sort</span>
      <select id="sort" aria-label="Sort products">
        <option value="featured">Featured</option>
        <option value="asc">Price, low to high</option>
        <option value="desc">Price, high to low</option>
      </select>
    </label>
  </div>
  <section class="shop-grid-wrap"><div class="grid grid--even" id="shopGrid"></div></section>`,
  mount() {
    let tone = 'all', sort = 'featured';
    const draw = () => {
      let list = PRODUCTS.filter(p => tone === 'all' || p.tone === tone);
      if (sort === 'asc') list = [...list].sort((a, b) => a.price - b.price);
      if (sort === 'desc') list = [...list].sort((a, b) => b.price - a.price);
      $('#shopGrid').innerHTML = list.map((p, i) => card(p, i)).join('') || '<p class="empty-state">No pieces match.</p>';
      afterRender();
    };
    $$('.chip').forEach(b => b.addEventListener('click', () => {
      tone = b.dataset.tone;
      $$('.chip').forEach(c => c.setAttribute('aria-pressed', String(c === b)));
      draw();
    }));
    $('#sort').addEventListener('change', e => { sort = e.target.value; draw(); });
    draw();
  },
});

/* ----- Product ----- */
views.product = (slug) => {
  const p = bySlug[slug];
  if (!p) return views.notfound();
  const others = PRODUCTS.filter(x => x !== p);
  return {
    title: `${p.name} — ${money(p.price)} · LIMITED 19`,
    description: `${p.description} Sizes S–XL. ${p.colors.map(cap).join(', ')}. Cash on delivery across Egypt.`,
    image: src(p.photo, 1200, 0.525),
    ld: {
      '@context': 'https://schema.org', '@type': 'Product', name: p.name, sku: p.code.replace(/\s/g, ''),
      brand: { '@type': 'Brand', name: 'LIMITED 19' }, description: p.description, image: [src(p.photo, 1200)],
      color: p.colors.map(cap).join(', '), size: SIZES.join(', '),
      offers: { '@type': 'Offer', priceCurrency: 'EGP', price: p.price, availability: 'https://schema.org/LimitedAvailability', url: location.origin + `/product/${p.slug}` },
    },
    html: `
    <nav class="crumbs label" aria-label="Breadcrumb"><a href="/" data-link>Home</a><span>/</span><a href="/shop" data-link>Drop 01</a><span>/</span><span aria-current="page">${esc(p.name)}</span></nav>
    <section class="pdp">
      <div class="gallery-wrap">
        <div class="gallery" id="gallery" aria-label="${esc(p.name)} images">
          ${SHOTS.map((s, i) => `<button type="button" data-i="${i}" aria-label="View ${s.label.toLowerCase()} image larger">${pic(p.photo, { alt: `${p.name} — ${s.label.toLowerCase()}`, fp: s.fp, eager: i === 0, sizes: i === 0 ? '(max-width: 960px) 100vw, 58vw' : '(max-width: 960px) 100vw, 29vw' })}</button>`).join('')}
        </div>
        <div class="gallery-nav" aria-hidden="true">${SHOTS.map((_, i) => `<span class="${i ? '' : 'on'}"></span>`).join('')}</div>
      </div>

      <div class="buy" id="buy">
        <div class="buy-top">
          <span class="label muted">${p.code} — Drop 01</span>
          <h1>${esc(p.name)}</h1>
          <div class="price-row"><span class="price">${money(p.price)}</span><span class="label muted">Limited production</span></div>
        </div>
        <p class="desc">${esc(p.description)}</p>

        <div class="opt" id="optColor">
          <div class="opt-head"><span class="label">Colour <b id="colorName">— select</b></span><span class="fine">Pictured in ${cap(p.pictured)}</span></div>
          <div class="swatches" role="radiogroup" aria-label="Colour">
            ${p.colors.map(c => `<button type="button" class="swatch" role="radio" aria-checked="false" data-color="${c}" aria-label="${cap(c)}" title="${cap(c)}"><i style="background:${COLORS[c]}"></i></button>`).join('')}
          </div>
          <p class="opt-error" id="colorErr">Please choose a colour.</p>
        </div>

        <div class="opt" id="optSize">
          <div class="opt-head"><span class="label">Size <b id="sizeName">— select</b></span><button type="button" class="guide-btn" data-open-guide>Size guide</button></div>
          <div class="sizes" role="radiogroup" aria-label="Size">
            ${SIZES.map(s => `<button type="button" class="size" role="radio" aria-checked="false" data-size="${s}">${s}</button>`).join('')}
          </div>
          <p class="opt-error" id="sizeErr">Please choose a size.</p>
        </div>

        <div class="buy-actions">
          <div class="qty" aria-label="Quantity">
            <button type="button" data-q="-1" aria-label="Decrease quantity">−</button>
            <output id="qtyOut" aria-live="polite">1</output>
            <button type="button" data-q="1" aria-label="Increase quantity">+</button>
          </div>
          <button class="btn" id="addBtn" type="button">Add to bag — ${money(p.price)}</button>
        </div>

        <ul class="assure">
          <li>Cash on delivery — inspect before you pay</li>
          <li>Delivery in ${CONFIG.deliveryDays.cairo} in Cairo & Giza, all of Egypt in up to 6 days</li>
          <li>14-day size and colour exchanges</li>
        </ul>

        <div class="acc">
          <details open><summary>Details</summary><div class="acc-body"><ul>${p.details.map(d => `<li>${esc(d)}</li>`).join('')}</ul></div></details>
          <details><summary>Size &amp; fit</summary><div class="acc-body"><p>${esc(p.fit)}</p><p><button type="button" class="guide-btn" data-open-guide>Open the size guide</button></p></div></details>
          <details><summary>Material &amp; care</summary><div class="acc-body"><p>Soft-handle winter knit, chosen for warmth without bulk. The exact composition is printed on the garment's care label.</p><ul><li>Hand wash cold or machine wash on a wool cycle</li><li>Dry flat in shape, away from direct heat</li><li>Fold — never hang — to keep the shape</li><li>Cool iron on the reverse if needed</li></ul></div></details>
          <details><summary>Delivery &amp; exchanges</summary><div class="acc-body"><p>Cairo & Giza: ${money(CONFIG.shipping.cairo)}, ${CONFIG.deliveryDays.cairo}. Alexandria, Delta & Canal: ${money(CONFIG.shipping.delta)}, ${CONFIG.deliveryDays.delta}. Upper Egypt, Red Sea, Sinai, Matrouh & New Valley: ${money(CONFIG.shipping.far)}, ${CONFIG.deliveryDays.far}. Free delivery on orders over ${money(CONFIG.freeShippingOver)}.</p><p>Exchanges within 14 days of delivery for unworn pieces with tags attached. <a href="/shipping-returns" data-link class="link-u" style="border-bottom:1px solid">Full policy</a>.</p></div></details>
        </div>
      </div>
    </section>

    <section class="related" aria-labelledby="relTitle">
      <div class="sec-head"><h2 id="relTitle" class="display" style="font-size:clamp(40px,5vw,72px)">Complete <em>the drop</em></h2><a class="text-link" href="/shop" data-link>View all ${arrow}</a></div>
      <div class="related-grid">${others.map((x, i) => card(x, i, { sizes: '(max-width: 960px) 50vw, 32vw' })).join('')}</div>
    </section>

    <div class="mbar" id="mbar" aria-hidden="true">
      <div class="mbar-info"><strong>${esc(p.name)}</strong><span id="mbarSel">${money(p.price)}</span></div>
      <button class="btn" id="mbarBtn" type="button" tabindex="-1">Add to bag</button>
    </div>

    <div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Image viewer">
      <div class="lb-head"><span class="label" id="lbCount">1 / ${SHOTS.length}</span><button class="icon-btn" id="lbClose" type="button">Close</button></div>
      <div class="lb-stage" id="lbStage"></div>
    </div>`,
    mount: () => mountProduct(p),
  };
};

function mountProduct(p) {
  const sel = { color: null, size: null, qty: 1 };
  const optC = $('#optColor'), optS = $('#optSize');

  $$('.swatch').forEach(b => b.addEventListener('click', () => {
    sel.color = b.dataset.color;
    $$('.swatch').forEach(x => x.setAttribute('aria-checked', String(x === b)));
    $('#colorName').textContent = `— ${cap(sel.color)}`;
    optC.classList.remove('invalid'); sync();
  }));
  $$('.size').forEach(b => b.addEventListener('click', () => {
    sel.size = b.dataset.size;
    $$('.size').forEach(x => x.setAttribute('aria-checked', String(x === b)));
    $('#sizeName').textContent = `— ${sel.size}`;
    optS.classList.remove('invalid'); sync();
  }));
  // Arrow-key support inside radio groups
  $$('[role="radiogroup"]').forEach(g => g.addEventListener('keydown', e => {
    if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
    const items = $$('[role="radio"]', g); const i = items.indexOf(document.activeElement);
    const n = items[(i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length];
    n.focus(); n.click(); e.preventDefault();
  }));

  const qBtns = $$('.buy [data-q]');
  qBtns.forEach(b => b.addEventListener('click', () => {
    sel.qty = Math.max(1, Math.min(CONFIG.maxQtyPerLine, sel.qty + Number(b.dataset.q))); sync();
  }));

  function sync() {
    $('#qtyOut').textContent = sel.qty;
    qBtns[0].disabled = sel.qty <= 1; qBtns[1].disabled = sel.qty >= CONFIG.maxQtyPerLine;
    const total = money(p.price * sel.qty);
    $('#addBtn').innerHTML = !sel.color ? 'Select a colour' : !sel.size ? 'Select a size' : `Add to bag — ${total}`;
    $('#mbarSel').textContent = sel.color && sel.size ? `${cap(sel.color)} · ${sel.size} · ${total}` : money(p.price);
    $('#mbarBtn').textContent = sel.color && sel.size ? 'Add to bag' : 'Choose options';
  }

  function attemptAdd() {
    optC.classList.toggle('invalid', !sel.color);
    optS.classList.toggle('invalid', !sel.size);
    if (!sel.color || !sel.size) {
      const first = !sel.color ? optC : optS;
      first.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
      toast(!sel.color ? 'Choose a colour first' : 'Choose a size first');
      return;
    }
    addToBag(p.slug, sel.color, sel.size, sel.qty);
    openBag();
  }
  $('#addBtn').addEventListener('click', attemptAdd);
  $('#mbarBtn').addEventListener('click', attemptAdd);
  sync();

  // Mobile sticky bar: show when the main add button is out of view
  const mbar = $('#mbar');
  const io = new IntersectionObserver(([e]) => {
    const show = !e.isIntersecting && e.boundingClientRect.top < 0 && innerWidth <= 960;
    mbar.classList.toggle('show', show); document.body.classList.toggle('has-mbar', show);
    $('#mbarBtn').tabIndex = show ? 0 : -1; mbar.setAttribute('aria-hidden', String(!show));
  });
  io.observe($('#addBtn'));
  cleanups.push(() => { io.disconnect(); document.body.classList.remove('has-mbar'); });

  // Gallery: mobile swipe indicator + desktop lightbox
  const gal = $('#gallery'), bars = $$('.gallery-nav span');
  gal.addEventListener('scroll', () => {
    const i = Math.round(gal.scrollLeft / gal.clientWidth);
    bars.forEach((b, j) => b.classList.toggle('on', j === i));
  }, { passive: true });

  const lb = $('#lightbox'); let cur = 0; let lastFocus;
  const showLb = i => {
    cur = (i + SHOTS.length) % SHOTS.length;
    $('#lbStage').innerHTML = `${pic(p.photo, { alt: `${p.name} — ${SHOTS[cur].label.toLowerCase()}`, fp: SHOTS[cur].fp, sizes: '80vh', widths: [800, 1200, 1600, 2000] })}
      <button class="lb-arrow lb-prev" type="button" aria-label="Previous image">←</button><button class="lb-arrow lb-next" type="button" aria-label="Next image">→</button>`;
    $('#lbCount').textContent = `${cur + 1} / ${SHOTS.length}`;
    $('.lb-prev', lb).onclick = () => showLb(cur - 1);
    $('.lb-next', lb).onclick = () => showLb(cur + 1);
    afterRender();
  };
  const closeLb = () => { lb.classList.remove('open'); unlock(); lastFocus && lastFocus.focus(); };
  $$('button', gal).forEach(b => b.addEventListener('click', () => {
    if (innerWidth <= 960) return; // swipe gallery on mobile
    lastFocus = b; showLb(Number(b.dataset.i)); lb.classList.add('open'); lock(); $('#lbClose').focus();
  }));
  $('#lbClose').addEventListener('click', closeLb);
  const onKey = e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowRight') showLb(cur + 1);
    if (e.key === 'ArrowLeft') showLb(cur - 1);
  };
  document.addEventListener('keydown', onKey);
  cleanups.push(() => document.removeEventListener('keydown', onKey));
}

/* ----- Size guide modal (shared) ----- */
function openGuide() {
  let m = $('#guide');
  if (!m) {
    m = document.createElement('div');
    m.className = 'modal'; m.id = 'guide';
    m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'guideTitle');
    m.innerHTML = `<div class="modal-card">
      <div class="modal-head"><div><span class="label muted">Drop 01</span><h2 id="guideTitle">Size guide</h2></div><button class="icon-btn" type="button" data-close>Close</button></div>
      <p class="fine">Garment measurements in centimetres, measured flat and doubled for bust. Allow ±1 cm.</p>
      <div class="table-scroll"><table><thead><tr><th>Size</th><th>Bust</th><th>Length</th><th>Sleeve</th><th>Usually fits</th></tr></thead>
      <tbody>${SIZE_CHART.map(r => `<tr><td><b>${r.size}</b></td><td>${r.bust}</td><td>${r.length}</td><td>${r.sleeve}</td><td>${r.fits}</td></tr>`).join('')}</tbody></table></div>
      <p class="fine">Between sizes? Take the smaller size for a neater shape, the larger for a relaxed drape. Each product page notes its own fit.</p>
    </div>`;
    document.body.appendChild(m);
    m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-close]')) closeGuide(); });
  }
  m._return = document.activeElement;
  requestAnimationFrame(() => m.classList.add('open'));
  lock(); $('[data-close]', m).focus();
}
function closeGuide() { const m = $('#guide'); if (!m) return; m.classList.remove('open'); unlock(); m._return && m._return.focus(); }

/* ----- About ----- */
views.about = () => ({
  title: 'About — LIMITED 19',
  description: 'LIMITED 19 is an independent womenswear label built around small, intentional collections. Less, but better.',
  dark: true,
  html: `
  <section class="about-hero">
    ${pic(PHOTO.campaign, { alt: 'LIMITED 19 campaign', ratio: 0.66, eager: true, widths: [800, 1200, 1800, 2400] })}
    <div class="about-hero-inner">
      <span class="label">About — Est. 2026</span>
      <h1 class="display">Not made<br>for <em>everyone.</em></h1>
    </div>
  </section>
  <section class="chapters">
    ${[
      ['The idea', 'Less,<br><em>but better.</em>', "LIMITED 19 was built around a simple idea: clothing doesn't need to be loud to be remembered. We create small, intentional collections where every piece has a purpose.", PHOTO.form],
      ['The rule', 'Limited means<br><em>limited.</em>', "We don't believe in endless drops. Each collection is produced in limited quantities and never restocked. This is about making every piece matter — to us, and to the person who wears it.", PHOTO.structure],
      ['The approach', 'Quiet<br><em>design.</em>', 'The shape. The weight. The texture. The way something sits on the body. The goal is simple: make something you want to wear again and again.', PHOTO.everyday],
      ['The future', 'This is<br><em>only 01.</em>', 'Drop 01 is the beginning. Four pieces. Four ideas. One first statement. There will be more — but never too much.', PHOTO.soft],
    ].map(([k, h, t, id], i) => `
      <article class="chapter">
        <div class="chapter-media rv-img">${pic(id, { alt: '', sizes: '(max-width: 860px) 100vw, 50vw', fp: i % 2 ? SHOTS[1].fp : undefined })}</div>
        <div class="chapter-copy"><span class="label muted rv">0${i + 1} — ${k}</span><h2 class="display rv d1">${h}</h2><p class="rv d2">${t}</p></div>
      </article>`).join('')}
  </section>
  <section class="closing" style="min-height:70vh">
    ${pic(PHOTO.soft, { alt: '', ratio: 0.7, fp: [0.5, 0.5, 1.3], widths: [800, 1200, 1800] })}
    <div class="closing-inner"><h2 class="display rv">Four pieces.<br><em>One drop.</em></h2><a class="btn btn--light rv d1" href="/shop" data-link>Shop the collection ${arrow}</a></div>
  </section>`,
});

/* ----- Checkout ----- */
views.checkout = () => {
  if (!bag.length) return {
    title: 'Checkout — LIMITED 19', description: 'Checkout',
    html: `<section class="nf"><div><span class="label muted">Checkout</span><h1 class="display" style="font-size:clamp(50px,8vw,110px)">Your bag<br>is <em>empty.</em></h1><a class="btn" href="/shop" data-link>Shop Drop 01 ${arrow}</a></div></section>`,
  };
  const preview = !CONFIG.orderEndpoint;
  return {
    title: 'Checkout — LIMITED 19',
    description: 'Secure checkout — cash on delivery across Egypt.',
    noindex: true,
    html: `
    <section class="checkout">
      <div class="co-main">
        <div style="display:grid;gap:14px">
          <div class="steps label"><a href="#" data-open-bag>Bag</a><span>/</span><span aria-current="step">Details &amp; delivery</span><span>/</span><span>Confirmation</span></div>
          <h1>Checkout</h1>
        </div>
        ${preview ? `<div class="notice" role="note"><span><b>Demo store.</b> LIMITED 19 is a concept storefront designed and built by <a href="${CONFIG.studioUrl}" target="_blank" rel="noopener" style="border-bottom:1px solid">RI3O Studio</a>. You can try the full checkout — orders placed here are not processed and no payment is taken.</span></div>` : ''}
        <form id="coForm" novalidate>
          <fieldset>
            <legend>Contact</legend>
            <div class="fields">
              ${field('name', 'Full name', { auto: 'name', full: true })}
              <div class="field" id="f-phone"><label for="phone">Mobile number</label><div class="phone-wrap"><span>+20</span><input id="phone" name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="10 1234 5678" required></div><span class="msg">Enter a valid Egyptian mobile number (e.g. 010 1234 5678).</span></div>
              ${field('email', 'Email', { type: 'email', auto: 'email', optional: true, msg: 'Enter a valid email address.' })}
            </div>
          </fieldset>
          <fieldset style="margin-top:34px">
            <legend>Delivery address</legend>
            <div class="fields">
              <div class="field full" id="f-gov"><label for="gov">Governorate</label>
                <select id="gov" name="gov" autocomplete="address-level1" required><option value="">Select governorate</option>${GOVERNORATES.map(([g]) => `<option>${g}</option>`).join('')}</select>
                <span class="msg">Please select your governorate.</span></div>
              ${field('area', 'City / area', { auto: 'address-level2', placeholder: 'e.g. Zamalek, Smouha, New Cairo', full: true })}
              ${field('street', 'Street address', { auto: 'address-line1', placeholder: 'Street name and building number', full: true })}
              ${field('apt', 'Floor & apartment', { optional: true, auto: 'address-line2' })}
              ${field('landmark', 'Nearest landmark', { optional: true })}
              <div class="field full"><label for="notes">Delivery notes <span class="opt-t">(optional)</span></label><textarea id="notes" name="notes" placeholder="Best time to call, gate code…"></textarea></div>
            </div>
          </fieldset>
          <fieldset style="margin-top:34px">
            <legend>Payment</legend>
            <div class="pay-opts">
              <label class="pay"><input type="radio" name="pay" value="cod" checked><span><strong>Cash on delivery</strong><small>Pay the courier in cash when your order arrives. Inspect before paying.</small></span><span class="tag">Available</span></label>
              <label class="pay ${CONFIG.cardPaymentsLive ? '' : 'disabled'}"><input type="radio" name="pay" value="card" ${CONFIG.cardPaymentsLive ? '' : 'disabled'}><span><strong>Card — Visa / Mastercard</strong><small>Paid on the payment provider's secure page. We never see or store your card details.</small></span><span class="tag">${CONFIG.cardPaymentsLive ? 'Secure' : 'At launch'}</span></label>
            </div>
            ${CONFIG.cardPaymentsLive ? '' : `<p class="fine">Online card payment will open when the store's payment gateway is connected. Cash on delivery is available for every order today.</p>`}
          </fieldset>
          <div style="margin-top:34px;display:grid;gap:14px">
            <button class="btn btn--block" type="submit" id="placeBtn">${preview ? 'Place demo order' : 'Place order'} — <span id="placeTotal"></span></button>
            <p class="fine">By placing your order you agree to our <a href="/terms" data-link style="border-bottom:1px solid">terms of sale</a> and <a href="/privacy" data-link style="border-bottom:1px solid">privacy policy</a>.</p>
          </div>
        </form>
      </div>
      <aside class="co-side" id="coSide" aria-label="Order summary">
        <div class="co-side-inner">
          <button class="co-toggle" type="button" id="coToggle" aria-expanded="false"><span>Show order summary (${bagCount()})</span><strong id="coToggleTotal"></strong></button>
          <h2>Order summary</h2>
          <div class="co-detail" id="coDetail"></div>
        </div>
      </aside>
    </section>`,
    mount: mountCheckout,
  };
};
function field(id, label, { type = 'text', auto = '', optional = false, full = false, placeholder = '', msg = 'This field is required.' } = {}) {
  return `<div class="field ${full ? 'full' : ''}" id="f-${id}"><label for="${id}">${label}${optional ? ' <span class="opt-t">(optional)</span>' : ''}</label><input id="${id}" name="${id}" type="${type}" ${auto ? `autocomplete="${auto}"` : ''} ${placeholder ? `placeholder="${esc(placeholder)}"` : ''} ${optional ? '' : 'required'}><span class="msg">${msg}</span></div>`;
}

function mountCheckout() {
  const form = $('#coForm'); if (!form) return;
  const zoneOf = g => (GOVERNORATES.find(x => x[0] === g) || [])[1];
  const draw = () => {
    const sub = bagSubtotal(); const zone = zoneOf(form.gov.value);
    const ship = shippingFor(zone, sub);
    const total = sub + (ship || 0);
    $('#coDetail').innerHTML = `
      ${bag.map(l => { const p = bySlug[l.slug]; return `<div class="co-line"><div class="frame"><span class="q">${l.qty}</span><img src="${src(p.photo, 200)}" alt="" class="is-loaded"></div><div><h3>${esc(p.name)}</h3><small>${cap(l.color)} · ${l.size}</small></div><span class="price">${money(p.price * l.qty)}</span></div>`; }).join('')}
      <div class="co-sums">
        <div class="sum-row"><span>Subtotal</span><strong>${money(sub)}</strong></div>
        <div class="sum-row"><span>Delivery${zone ? ` — ${esc(form.gov.value)}` : ''}</span><strong>${ship === 0 ? 'Free' : ship == null ? 'Select governorate' : money(ship)}</strong></div>
        ${zone ? `<div class="sum-row fine"><span>Estimated arrival</span><span>${CONFIG.deliveryDays[zone]}</span></div>` : ''}
        <div class="sum-row total"><span>Total</span><strong>${money(total)}</strong></div>
      </div>`;
    $('#placeTotal').textContent = money(total);
    $('#coToggleTotal').textContent = money(total);
  };
  draw();
  checkoutRedraw = draw;
  cleanups.push(() => { checkoutRedraw = null; });
  form.gov.addEventListener('change', () => { draw(); validate('gov'); });
  $('#coToggle').addEventListener('click', e => {
    const side = $('#coSide'); const open = side.classList.toggle('expanded');
    e.currentTarget.setAttribute('aria-expanded', String(open));
    e.currentTarget.firstElementChild.textContent = `${open ? 'Hide' : 'Show'} order summary (${bagCount()})`;
  });

  const rules = {
    name: v => v.trim().length >= 3,
    phone: v => /^0?1[0125]\d{8}$/.test(v.replace(/[\s-]/g, '')),
    email: v => !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
    gov: v => !!v,
    area: v => v.trim().length >= 2,
    street: v => v.trim().length >= 4,
  };
  function validate(k) {
    const ok = rules[k](form[k].value);
    $(`#f-${k}`).classList.toggle('err', !ok);
    form[k].setAttribute('aria-invalid', String(!ok));
    return ok;
  }
  Object.keys(rules).forEach(k => form[k].addEventListener('blur', () => { if (form[k].value) validate(k); }));
  Object.keys(rules).forEach(k => form[k].addEventListener('input', () => { if ($(`#f-${k}`).classList.contains('err')) validate(k); }));

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const bad = Object.keys(rules).filter(k => !validate(k));
    if (bad.length) { form[bad[0]].focus(); toast('Please check the highlighted fields'); return; }
    const zone = zoneOf(form.gov.value); const sub = bagSubtotal(); const ship = shippingFor(zone, sub);
    const order = {
      ref: 'L19-' + Date.now().toString(36).toUpperCase().slice(-6),
      createdAt: new Date().toISOString(),
      customer: { name: form.name.value.trim(), phone: '+20' + form.phone.value.replace(/\D/g, '').replace(/^0/, ''), email: form.email.value.trim() },
      address: { governorate: form.gov.value, area: form.area.value.trim(), street: form.street.value.trim(), apartment: form.apt.value.trim(), landmark: form.landmark.value.trim(), notes: form.notes.value.trim() },
      payment: 'cash_on_delivery',
      items: bag.map(l => ({ code: bySlug[l.slug].code, name: bySlug[l.slug].name, color: l.color, size: l.size, qty: l.qty, unitPrice: bySlug[l.slug].price })),
      subtotal: sub, shipping: ship, total: sub + ship, currency: 'EGP',
      preview: !CONFIG.orderEndpoint,
    };
    const btn = $('#placeBtn'); btn.disabled = true; btn.textContent = 'Placing order…';
    if (CONFIG.orderEndpoint) {
      try {
        const r = await fetch(CONFIG.orderEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(order) });
        if (!r.ok) throw new Error(r.status);
      } catch {
        btn.disabled = false; btn.innerHTML = `Place order — <span id="placeTotal">${money(order.total)}</span>`;
        toast('We could not place your order. Please try again.'); return;
      }
    } else {
      await new Promise(r => setTimeout(r, 700));
    }
    try { sessionStorage.setItem('l19_last_order', JSON.stringify(order)); } catch { /* ignore */ }
    lastOrder = order;
    bag = []; saveBag();
    navigate('/order/confirmation');
  });
}

/* ----- Confirmation ----- */
let lastOrder = null;
views.confirmation = () => {
  let o = lastOrder;
  if (!o) { try { o = JSON.parse(sessionStorage.getItem('l19_last_order')); } catch { o = null; } }
  if (!o) return views.notfound();
  return {
    title: 'Order confirmation — LIMITED 19', description: 'Order confirmation', noindex: true,
    html: `
    <section class="confirm">
      <div class="confirm-copy">
        <span class="label muted">${o.preview ? 'Demo order — not processed' : 'Order received'}</span>
        <h1 class="display">Thank you,<br><em>${esc(o.customer.name.split(' ')[0])}.</em></h1>
        ${o.preview
          ? `<p>This is the confirmation a customer would see. Because LIMITED 19 is a demo store, <b>this order was not processed — nothing will be delivered or charged</b>.</p><p>Want a store like this for your brand? <a href="${CONFIG.studioUrl}" target="_blank" rel="noopener" style="border-bottom:1px solid">Talk to RI3O Studio</a>.</p>`
          : `<p>We've received your order. Our team will call ${esc(o.customer.phone)} to confirm the details before it ships. You'll pay the courier in cash on delivery.</p>`}
        <p>Reference <b>${esc(o.ref)}</b></p>
        <div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn" href="/shop" data-link>Continue shopping ${arrow}</a><a class="btn btn--ghost" href="/shipping-returns" data-link>Delivery info</a></div>
      </div>
      <div class="confirm-box">
        <span class="label">Summary</span>
        ${o.items.map(i => `<div class="sum-row"><span>${esc(i.name)} — ${cap(i.color)}, ${i.size} × ${i.qty}</span><strong>${money(i.unitPrice * i.qty)}</strong></div>`).join('')}
        <dl class="kv" style="border-top:1px solid var(--line);padding-top:16px">
          <dt>Subtotal</dt><dd>${money(o.subtotal)}</dd>
          <dt>Delivery</dt><dd>${o.shipping ? money(o.shipping) : 'Free'}</dd>
          <dt><b>Total</b></dt><dd><b>${money(o.total)}</b></dd>
          <dt>Payment</dt><dd>Cash on delivery</dd>
          <dt>Deliver to</dt><dd>${esc([o.address.street, o.address.apartment, o.address.area, o.address.governorate].filter(Boolean).join(', '))}</dd>
          <dt>Phone</dt><dd>${esc(o.customer.phone)}</dd>
        </dl>
      </div>
    </section>`,
  };
};

/* ----- Policy pages ----- */
const prose = (title, kicker, sections, extra = '') => ({
  title: `${title} — LIMITED 19`,
  description: `${title} for LIMITED 19 orders in Egypt.`,
  html: `
  <section class="prose-page">
    <div class="prose-nav">
      <span class="label muted">${kicker}</span>
      <h1 class="display">${title}</h1>
      <nav aria-label="On this page">${sections.map(([id, h]) => `<a href="#${id}">${h}</a>`).join('')}</nav>
    </div>
    <div class="prose">${sections.map(([id, h, body]) => `<section id="${id}"><h2>${h}</h2>${body}</section>`).join('')}${extra}</div>
  </section>`,
});

views['shipping-returns'] = () => prose('Shipping & returns', 'Help', [
  ['delivery', 'Delivery across Egypt', `<p>We deliver to all 27 governorates with a tracked courier. Orders are confirmed by phone before dispatch.</p>
    <div class="table-scroll"><table><thead><tr><th>Zone</th><th>Fee</th><th>Arrives in</th></tr></thead><tbody>
    <tr><td>Cairo, Giza & Qalyubia</td><td>${money(CONFIG.shipping.cairo)}</td><td>${CONFIG.deliveryDays.cairo}</td></tr>
    <tr><td>Alexandria, Delta & Canal</td><td>${money(CONFIG.shipping.delta)}</td><td>${CONFIG.deliveryDays.delta}</td></tr>
    <tr><td>Upper Egypt, Red Sea, Sinai, Matrouh & New Valley</td><td>${money(CONFIG.shipping.far)}</td><td>${CONFIG.deliveryDays.far}</td></tr>
    </tbody></table></div><p>Delivery is free on orders over ${money(CONFIG.freeShippingOver)}.</p>`],
  ['payment', 'Payment', `<p>Pay in cash to the courier on delivery. You're welcome to inspect your pieces at the door before paying. Online card payment (Visa / Mastercard) will be offered through a secure hosted payment page once it launches.</p>`],
  ['exchanges', 'Exchanges & returns', `<ul><li>Exchange size or colour within 14 days of delivery, subject to availability.</li><li>Pieces must be unworn, unwashed, with original tags and packaging.</li><li>Faulty or incorrect items are exchanged or refunded at no cost to you.</li><li>To start an exchange, contact us with your order reference.</li></ul>`],
  ['sizing', 'Size guide', `<p>Garment measurements in centimetres. Each product page notes its own fit.</p><div class="table-scroll"><table><thead><tr><th>Size</th><th>Bust</th><th>Length</th><th>Sleeve</th><th>Usually fits</th></tr></thead><tbody>${SIZE_CHART.map(r => `<tr><td>${r.size}</td><td>${r.bust}</td><td>${r.length}</td><td>${r.sleeve}</td><td>${r.fits}</td></tr>`).join('')}</tbody></table></div>`],
]);

views.privacy = () => prose('Privacy policy', 'Legal', [
  ['collect', 'What we collect', `<p>When you place an order we collect your name, mobile number, optional email and delivery address. We use these only to confirm, deliver and support your order.</p>`],
  ['share', 'Who we share it with', `<p>Your name, phone and address are shared with our delivery partner to complete your delivery. We never sell your data.</p>`],
  ['storage', 'On this device', `<p>Your shopping bag is saved in your browser's local storage so it's still there when you return. No advertising or tracking cookies are used on this site.</p>`],
  ['rights', 'Your choices', `<p>You can ask us to view, correct or delete your information at any time by emailing <span class="mail-text"></span>.</p>`],
]);

views.terms = () => prose('Terms of sale', 'Legal', [
  ['orders', 'Orders', `<p>An order is confirmed once our team has verified it by phone. Because every drop is produced in limited quantities, we may cancel an order if a piece sells out before confirmation — you won't be charged.</p>`],
  ['prices', 'Prices', `<p>Prices are in Egyptian pounds and include applicable taxes. Delivery fees are shown at checkout before you place your order.</p>`],
  ['delivery', 'Delivery & payment', `<p>See <a href="/shipping-returns" data-link>shipping & returns</a> for fees, timings, payment and exchange conditions.</p>`],
  ['contact', 'Contact', `<p>Questions about an order? Email <span class="mail-text"></span>.</p>`],
]);

views.contact = () => ({
  title: 'Contact — LIMITED 19',
  description: 'LIMITED 19 is a concept store by RI3O Studio. Contact the studio about building a store like this.',
  html: `
  <section class="prose-page">
    <div class="prose-nav"><span class="label muted">Help</span><h1 class="display">Contact</h1></div>
    <div class="prose">
      <section><p style="font:300 clamp(26px,3vw,38px)/1.2 var(--serif);color:var(--ink)">LIMITED 19 is a concept fashion store, designed and built by RI3O Studio. Want one like it for your brand? Get in touch with the studio.</p></section>
      <div class="contact-grid">
        <div><span class="label muted">Email the studio</span><a class="mail-link" href="#" data-mail style="border:0"></a></div>
        <div><span class="label muted">Instagram</span><a href="${IG_URL}" target="_blank" rel="noopener" style="border:0">@${esc(CONFIG.instagramHandle)}</a></div>
        <div><span class="label muted">Studio website</span><a href="${CONFIG.studioUrl}" target="_blank" rel="noopener" style="border:0">ri3o-studio.vercel.app</a></div>
        <div><span class="label muted">Based in</span><span>Cairo, Egypt</span></div>
      </div>
      <section><a class="btn" href="${CONFIG.studioUrl}" target="_blank" rel="noopener">Start a project with RI3O ${arrow}</a></section>
    </div>
  </section>`,
});

/* ----- Private access (kept from the original site) ----- */
views.access = () => ({
  title: 'Private access — LIMITED 19', description: 'You weren’t supposed to find this.', dark: true, noindex: true,
  html: `
  <section class="access"><div class="access-inner" id="accessInner">
    <span class="label" style="color:rgba(243,240,235,.6)">You weren't supposed to find this</span>
    <h1 class="display">Access<br><em>required.</em></h1>
    <form id="accessForm" autocomplete="off"><input id="code" aria-label="Access code" placeholder="Code" maxlength="20"><button type="submit">Enter →</button></form>
    <p class="msg" id="accessMsg" role="status"></p>
  </div></section>`,
  mount() {
    $('#accessForm').addEventListener('submit', e => {
      e.preventDefault();
      if ($('#code').value.trim().toUpperCase() === 'LIMITED19') {
        $('#accessInner').innerHTML = `<span class="label" style="color:rgba(243,240,235,.6)">Access granted</span><h1 class="display">You found<br><em>the other side.</em></h1><p style="color:rgba(243,240,235,.7);max-width:40ch">This space was never meant to be public. Drop 01 is yours before anyone else's.</p><a class="btn btn--light" href="/shop" data-link>Enter Drop 01 ${arrow}</a>`;
      } else { $('#accessMsg').textContent = 'Wrong code.'; }
    });
  },
});

views.notfound = () => ({
  title: 'Not found — LIMITED 19', description: 'Page not found.', noindex: true,
  html: `<section class="nf"><div><span class="label muted">404</span><h1 class="display">Not <em>here.</em></h1><p class="muted">This page doesn't exist — or it sold out.</p><a class="btn" href="/shop" data-link>Shop Drop 01 ${arrow}</a></div></section>`,
});

/* --------------------------------------------------------------------------
   6. ROUTER (History API; vercel.json rewrites all paths to index.html)
   -------------------------------------------------------------------------- */
let cleanups = [];
let checkoutRedraw = null;
function resolve(path) {
  const parts = path.replace(/\/+$/, '').split('/').filter(Boolean);
  if (!parts.length) return { key: 'home', view: views.home() };
  if (parts[0] === 'product' && parts[1]) return { key: 'product', view: views.product(parts[1]) };
  if (parts[0] === 'order' && parts[1] === 'confirmation') return { key: 'confirmation', view: views.confirmation() };
  const v = views[parts[0]];
  if (parts.length === 1 && v && !['product', 'confirmation', 'notfound'].includes(parts[0])) return { key: parts[0], view: v() };
  return { key: 'notfound', view: views.notfound() };
}

function setMeta(v, path) {
  document.title = v.title;
  const set = (sel, attr, val) => { let el = $(sel); if (!el) { el = document.createElement(sel.startsWith('link') ? 'link' : 'meta'); const m = sel.match(/\[(\w+(?::\w+)?)="([^"]+)"\]/); el.setAttribute(m[1], m[2]); document.head.appendChild(el); } el.setAttribute(attr, val); };
  set('meta[name="description"]', 'content', v.description);
  set('meta[property="og:title"]', 'content', v.title);
  set('meta[property="og:description"]', 'content', v.description);
  if (v.image) set('meta[property="og:image"]', 'content', v.image);
  set('link[rel="canonical"]', 'href', location.origin + path);
  set('meta[name="robots"]', 'content', v.noindex ? 'noindex' : 'index, follow');
  $('#ld-page')?.remove();
  if (v.ld) { const s = document.createElement('script'); s.type = 'application/ld+json'; s.id = 'ld-page'; s.textContent = JSON.stringify(v.ld); document.head.appendChild(s); }
}

const main = $('#main');
let firstRender = true;
function render(path, hash) {
  cleanups.forEach(f => f()); cleanups = [];
  $('#toast').classList.remove('show');
  const { key, view } = resolve(path);
  const paint = () => {
    main.innerHTML = `<div class="page" data-view="${key}">${view.html}</div>`;
    main.classList.remove('leaving');
    setMeta(view, path);
    document.body.dataset.view = key;
    navTheme.dark = !!view.dark;
    $$('.nav-left a').forEach(a => { if (a.getAttribute('href') === path) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    view.mount && view.mount();
    afterRender();
    const target = hash && document.getElementById(hash.slice(1));
    if (target) requestAnimationFrame(() => target.scrollIntoView({ behavior: firstRender || reduced ? 'auto' : 'smooth' }));
    else window.scrollTo({ top: 0, behavior: 'instant' });
    updateNav();
    if (!firstRender) main.focus({ preventScroll: true });
    firstRender = false;
  };
  if (firstRender || reduced) paint();
  else { main.classList.add('leaving'); setTimeout(paint, 200); }
}

function navigate(url) {
  const u = new URL(url, location.origin);
  const samePage = u.pathname === location.pathname;
  history.pushState({}, '', u.pathname + u.hash);
  closeMenu(); closeBag(true);
  if (samePage && u.hash) {
    const t = document.getElementById(u.hash.slice(1));
    if (t) { t.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); return; }
  }
  render(u.pathname, u.hash);
}

document.addEventListener('click', e => {
  const a = e.target.closest('a[data-link]');
  if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) { e.preventDefault(); navigate(a.getAttribute('href')); return; }
  if (e.target.closest('[data-open-guide]')) { openGuide(); return; }
  if (e.target.closest('[data-open-bag]')) { e.preventDefault(); openBag(); return; }
  const qb = e.target.closest('[data-line-q]');
  if (qb) { const l = bag.find(x => x.key === qb.dataset.key); if (l) setQty(l.key, l.qty + Number(qb.dataset.lineQ)); return; }
  const rm = e.target.closest('[data-remove]');
  if (rm) { setQty(rm.dataset.remove, 0); toast('Removed from bag'); return; }
  if (e.target.closest('#goCheckout')) { navigate('/checkout'); return; }
  // In-page anchors on prose pages
  const ia = e.target.closest('a[href^="#"]:not([data-mail]):not([data-ig])');
  if (ia && ia.getAttribute('href').length > 1) { e.preventDefault(); document.getElementById(ia.getAttribute('href').slice(1))?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }); }
});
addEventListener('popstate', () => render(location.pathname, location.hash));

/* --------------------------------------------------------------------------
   7. UI BEHAVIOURS
   -------------------------------------------------------------------------- */
// Images: fade in when loaded; keep texture frame if they fail.
document.addEventListener('load', e => { if (e.target.tagName === 'IMG') e.target.classList.add('is-loaded'); }, true);
const revealIO = 'IntersectionObserver' in window && !reduced
  ? new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); revealIO.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 })
  : null;
function afterRender() {
  $$('img').forEach(img => { if (img.complete && img.naturalWidth) img.classList.add('is-loaded'); });
  $$('.rv:not(.in), .rv-img:not(.in)').forEach(el => revealIO ? revealIO.observe(el) : el.classList.add('in'));
  $$('[data-mail]').forEach(a => { a.href = `mailto:${CONFIG.email}`; if (!a.textContent.trim() || a.classList.contains('mail-link')) a.textContent = a.classList.contains('mail-link') ? CONFIG.email : a.textContent || 'Email'; });
  $$('.mail-text').forEach(s => { s.innerHTML = `<a href="mailto:${esc(CONFIG.email)}">${esc(CONFIG.email)}</a>`; });
  $$('[data-ig]').forEach(a => { a.href = IG_URL; });
  $$('[data-studio]').forEach(a => { a.href = CONFIG.studioUrl; });
}

// Navigation appearance
const nav = $('#nav');
const navTheme = { dark: false };
let lastY = 0;
function updateNav() {
  const y = scrollY;
  const heroEl = $('.hero, .about-hero, .access');
  const overDark = navTheme.dark && heroEl && y < heroEl.offsetHeight - 70;
  nav.classList.toggle('on-dark', !!overDark);
  nav.classList.toggle('solid', navTheme.dark ? !overDark : y > 10);
  const hide = y > 400 && y > lastY + 4 && !document.body.classList.contains('locked');
  if (hide) nav.classList.add('hide'); else if (y < lastY - 4 || y < 400) nav.classList.remove('hide');
  lastY = y;
}
let ticking = false;
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { updateNav(); ticking = false; }); } }, { passive: true });

// Scroll lock (counted so nested overlays behave)
let locks = 0;
function lock() { locks++; document.body.classList.add('locked'); }
function unlock() { locks = Math.max(0, locks - 1); if (!locks) document.body.classList.remove('locked'); }

// Focus trap for dialogs
function trap(container, e) {
  if (e.key !== 'Tab') return;
  const f = $$('a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])', container).filter(el => el.offsetParent !== null);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); }
  else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
}

// Menu
const menu = $('#menu'), menuBtn = $('#menuBtn');
function openMenu() {
  menu.hidden = false; requestAnimationFrame(() => menu.classList.add('open'));
  document.body.classList.add('menu-open'); menuBtn.setAttribute('aria-expanded', 'true'); menuBtn.setAttribute('aria-label', 'Close menu');
  $('.menu-label').textContent = 'Close'; lock(); nav.classList.remove('hide');
}
function closeMenu() {
  if (menu.hidden) return;
  menu.classList.remove('open'); document.body.classList.remove('menu-open');
  menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.setAttribute('aria-label', 'Open menu'); $('.menu-label').textContent = 'Menu';
  unlock(); setTimeout(() => { if (!menu.classList.contains('open')) menu.hidden = true; }, 700);
}
menuBtn.addEventListener('click', () => (menu.hidden || !menu.classList.contains('open')) ? openMenu() : closeMenu());
$('#menuProducts').innerHTML = PRODUCTS.map(p => `<a href="/product/${p.slug}" data-link>${pic(p.photo, { alt: '', sizes: '120px', widths: [200, 300, 400] })}${esc(p.name.replace('The ', ''))}</a>`).join('');

// Bag drawer
const bagEl = $('#bag'), scrim = $('#scrim'), bagBtn = $('#bagBtn');
let bagReturn = null;
function openBag() {
  closeMenu(); $('#toast').classList.remove('show');
  bagReturn = document.activeElement;
  scrim.hidden = false; requestAnimationFrame(() => { scrim.classList.add('show'); bagEl.classList.add('open'); });
  bagEl.setAttribute('aria-hidden', 'false'); bagBtn.setAttribute('aria-expanded', 'true');
  lock(); setTimeout(() => $('#bagClose').focus(), 50);
}
function closeBag(silent) {
  if (!bagEl.classList.contains('open')) return;
  bagEl.classList.remove('open'); scrim.classList.remove('show');
  bagEl.setAttribute('aria-hidden', 'true'); bagBtn.setAttribute('aria-expanded', 'false');
  unlock(); setTimeout(() => { scrim.hidden = true; }, 450);
  if (!silent && bagReturn) bagReturn.focus();
}
bagBtn.addEventListener('click', openBag);
$('#bagClose').addEventListener('click', () => closeBag());
scrim.addEventListener('click', () => closeBag());
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if ($('#guide.open')) return closeGuide();
    if (bagEl.classList.contains('open')) return closeBag();
    if (!menu.hidden) return closeMenu();
  }
  if (bagEl.classList.contains('open')) trap(bagEl, e);
  else if ($('#guide.open')) trap($('#guide'), e);
  else if (menu.classList.contains('open')) trap(document.body, e);
});

function renderBag() {
  const n = bagCount(), sub = bagSubtotal();
  $('#bagCount').textContent = n;
  $('#bagHeadCount').textContent = n ? `(${n})` : '';
  bagBtn.setAttribute('aria-label', `Open bag, ${n} item${n === 1 ? '' : 's'}`);
  if (!bag.length) {
    $('#bagBody').innerHTML = `<div class="bag-empty"><p>Nothing here.<br><em>Yet.</em></p><a class="text-link" href="/shop" data-link>Discover Drop 01 ${arrow}</a>
      <div class="bag-empty-grid">${PRODUCTS.slice(0, 2).map(p => `<a href="/product/${p.slug}" data-link>${pic(p.photo, { alt: '', sizes: '200px', widths: [300, 400, 600] })}<span>${esc(p.name)} — ${money(p.price)}</span></a>`).join('')}</div></div>`;
    $('#bagFoot').innerHTML = ''; $('#bagFoot').hidden = true; afterRender(); return;
  }
  const left = CONFIG.freeShippingOver - sub;
  $('#bagBody').innerHTML = `
    <div class="ship-meter"><span>${left > 0 ? `You're <b>${money(left)}</b> away from free delivery.` : 'Your order qualifies for <b>free delivery</b>.'}</span><span class="bar"><i style="width:${Math.min(100, sub / CONFIG.freeShippingOver * 100)}%"></i></span></div>
    ${bag.map(l => { const p = bySlug[l.slug]; return `
    <div class="line">
      <a href="/product/${p.slug}" data-link>${pic(p.photo, { alt: p.name, sizes: '92px', widths: [200, 300, 400] })}</a>
      <div class="line-info">
        <div class="line-top"><h3><a href="/product/${p.slug}" data-link>${esc(p.name)}</a></h3><span class="price">${money(p.price * l.qty)}</span></div>
        <span class="line-var">${cap(l.color)} · Size ${l.size} · ${money(p.price)} each</span>
        <div class="line-ctrl">
          <div class="qty" aria-label="Quantity for ${esc(p.name)}">
            <button type="button" data-line-q="-1" data-key="${l.key}" aria-label="Decrease quantity">−</button>
            <output>${l.qty}</output>
            <button type="button" data-line-q="1" data-key="${l.key}" aria-label="Increase quantity" ${l.qty >= CONFIG.maxQtyPerLine ? 'disabled' : ''}>+</button>
          </div>
          <button type="button" class="remove" data-remove="${l.key}">Remove</button>
        </div>
      </div>
    </div>`; }).join('')}`;
  $('#bagFoot').hidden = false;
  $('#bagFoot').innerHTML = `
    <div class="sum-row"><span>Subtotal</span><strong>${money(sub)}</strong></div>
    <div class="sum-row fine"><span>Delivery</span><span>${left <= 0 ? 'Free' : 'Calculated at checkout'}</span></div>
    <button class="btn btn--block" id="goCheckout" type="button">Checkout — ${money(sub)} ${arrow}</button>
    <p class="fine" style="text-align:center">Cash on delivery · 14-day exchanges</p>`;
  afterRender();
  // keep checkout summary in sync if open
  if (document.body.dataset.view === 'checkout') { if (!bag.length) render('/checkout'); else if (checkoutRedraw) checkoutRedraw(); }
}

// Toast
let toastT;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2200);
}

/* --------------------------------------------------------------------------
   8. BOOT
   -------------------------------------------------------------------------- */
const intro = $('#intro');
let introPlaying = false;
let seen = false; try { seen = sessionStorage.getItem('l19_intro') === '1'; } catch { /* ignore */ }
if (location.pathname === '/' && !seen && !reduced) {
  introPlaying = true;
  try { sessionStorage.setItem('l19_intro', '1'); } catch { /* ignore */ }
  setTimeout(() => { intro.classList.add('done'); introPlaying = false; }, 1300);
} else {
  intro.classList.add('skip-intro');
}

$('#year').textContent = new Date().getFullYear();
$('#footerProducts').innerHTML = PRODUCTS.map(p => `<li><a href="/product/${p.slug}" data-link>${esc(p.name)}</a></li>`).join('') + '<li><a href="/shop" data-link>Shop all</a></li>';

renderBag();
render(location.pathname, location.hash);
}
