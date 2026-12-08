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
  // Customer-care inbox used by the Contact page and policy pages.
  email: 'ri3ostudio19@gmail.com',
  // Brand Instagram handle (without @). Leave empty until the account exists.
  instagramHandle: '',
  maxQtyPerLine: 5,
  // Set to an HTTPS endpoint that accepts the order JSON via POST to take real
  // cash-on-delivery orders. While null, checkout runs as a clearly-labelled
  // preview: nothing is transmitted and no payment is taken.
  orderEndpoint: null,
  // Contact form delivery. Paste a Web3Forms access key (web3forms.com) to have
  // messages emailed to you directly. While empty, the form opens the visitor's
  // email app with the message ready to send to CONFIG.email.
  web3formsKey: '',
  // Card payment must run through a hosted gateway page (Paymob, Kashier,
  // Fawry…). The option is hidden until this is true.
  cardPaymentsLive: false,
};

/* --------------------------------------------------------------------------
   2. CATALOGUE — DROP 01 (names, codes and prices from the original site)
   -------------------------------------------------------------------------- */
// Editorial photography (Unsplash licence, hotlinked via imgix).
// Replace with LIMITED 19's own product photography when available.
const PHOTO = {
  hero: '1587999882859-34b3f313df77',
  form: '1629580626780-7fe7fb0523e9',
  structure: '1709920668708-90df0211e4d0',
  structure2: '1709920694639-81d640bc472f',
  everyday: '1672239859152-ff064044e0fb',
  soft: '1604573824419-289a9a10672c',
  texture: '1588271968087-4c51abe05afc',
  stack: '1633008004535-b255bab275cc',
  hanger: '1773747310674-b42a55d72003',
  sleeve: '1668317508074-5848088bdd0c',
  field: '1587697058877-cb4af757b114',
  turtle: '1620828096037-42687961c500',
  cream: '1574201635302-388dd92a4c3f',
};

const COLORS = {
  STONE: '#c8c0b3', OAT: '#ddd2bf', CHARCOAL: '#4a4845', BLACK: '#171716',
};

// Names, codes, prices, descriptions, sizes and colours come from the
// original LIMITED 19 site. Each piece is offered in its own colour plus the
// Stone / Black / Charcoal palette the original store offered.
//
// IMAGES — `images` maps a colour to that colour's gallery. Only add an entry
// when the photography genuinely shows that colour of that piece. Colours with
// no entry fall back to `pictured` and the page says so ("shown in …").
// To add photography later: drop files in assets/products/<slug>/<colour>.webp
// and add an entry, e.g. STONE: [ localShot('<slug>', 'stone', 1200, 1600) ].
const localShots = (slug, colour, w, h) => [
  { src: `/assets/products/${slug}/${colour}.webp`, w, h, pos: '50% 18%', label: 'Front' },
  { src: `/assets/products/${slug}/${colour}.webp`, w, h, pos: '30% 50%', zoom: 1.7, label: 'Texture' },
  { src: `/assets/products/${slug}/${colour}.webp`, w, h, pos: '62% 58%', zoom: 1.6, label: 'Detail' },
];
// One local shot: src under assets/products/<slug>/, intrinsic size, focus point, optional zoom.
const shot = (path, w, h, pos, label, zoom) => ({ src: `/assets/products/${path}.webp`, w, h, pos, label, ...(zoom ? { zoom } : {}) });
const PRODUCTS = [
  {
    slug: 'the-form-knit', code: 'L19 / 001', name: 'The Form Knit', price: 750,
    colors: ['STONE', 'BLACK', 'CHARCOAL'], pictured: 'STONE', tone: 'light', photo: PHOTO.form,
    images: {
      STONE: [
        { id: PHOTO.form, label: 'Front' },
        { id: PHOTO.form, fp: [0.5, 0.72, 2.1], label: 'Texture' },
        { id: PHOTO.form, fp: [0.36, 0.62, 1.6], label: 'Detail' },
      ],
      BLACK: localShots('the-form-knit', 'black', 506, 1024),
      CHARCOAL: localShots('the-form-knit', 'charcoal', 509, 1024),
    },
    short: 'A considered silhouette. Quiet texture.',
    description: 'A considered silhouette. Quiet texture. Designed to become part of your everyday uniform.',
    details: ['Considered silhouette', 'Quiet, textured knit', 'Designed for everyday wear'],
  },
  {
    slug: 'the-structure-knit', code: 'L19 / 002', name: 'The Structure Knit', price: 890,
    // Listed colour is Charcoal, but the existing photographs show the Black knit.
    colors: ['CHARCOAL', 'STONE', 'BLACK'], pictured: 'BLACK', tone: 'dark', photo: PHOTO.structure,
    images: {
      BLACK: [
        { id: PHOTO.structure, label: 'Front' },
        { id: PHOTO.structure2, label: 'Seated' },
        { id: PHOTO.structure, fp: [0.5, 0.8, 2], label: 'Texture' },
        { id: PHOTO.structure2, fp: [0.42, 0.55, 1.7], label: 'Detail' },
      ],
      STONE: [
        shot('the-structure-knit/structure-knit-stone', 1024, 1536, '50% 22%', 'Front'),
        shot('the-structure-knit/structure-knit-stone-2', 404, 505, '50% 30%', 'Close'),
        shot('the-structure-knit/structure-knit-stone', 1024, 1536, '42% 52%', 'Texture', 1.9),
      ],
      CHARCOAL: [
        shot('the-structure-knit/structure-knit-charcoal', 404, 506, '50% 30%', 'Seated'),
        shot('the-structure-knit/structure-knit-charcoal-2', 268, 505, '50% 25%', 'Front'),
        shot('the-structure-knit/structure-knit-charcoal', 404, 506, '50% 50%', 'Texture', 1.7),
      ],
    },
    short: 'A clean shape with a deliberate weight.',
    description: 'A clean shape with a deliberate weight. Nothing added without a reason.',
    details: ['Clean, structured shape', 'Deliberate weight', 'Nothing added without a reason'],
  },
  {
    slug: 'the-everyday-layer', code: 'L19 / 003', name: 'The Everyday Layer', price: 820,
    colors: ['BLACK', 'STONE', 'CHARCOAL'], pictured: 'BLACK', tone: 'dark', photo: PHOTO.everyday,
    images: {
      BLACK: [
        { id: PHOTO.everyday, label: 'Front' },
        { id: PHOTO.everyday, fp: [0.5, 0.5, 2], label: 'Texture' },
        { id: PHOTO.everyday, fp: [0.62, 0.42, 1.6], label: 'Detail' },
      ],
      STONE: [
        shot('the-everyday-layer/everyday-layer-stone', 343, 505, '50% 30%', 'Front'),
        shot('the-everyday-layer/everyday-layer-stone', 343, 505, '50% 48%', 'Texture', 1.8),
        shot('the-everyday-layer/everyday-layer-stone', 343, 505, '68% 55%', 'Detail', 1.6),
      ],
      CHARCOAL: [
        shot('the-everyday-layer/everyday-layer-charcoal', 316, 505, '50% 30%', 'Front'),
        shot('the-everyday-layer/everyday-layer-charcoal', 316, 505, '50% 48%', 'Texture', 1.8),
        shot('the-everyday-layer/everyday-layer-charcoal', 316, 505, '68% 55%', 'Detail', 1.6),
      ],
    },
    short: 'An understated layer built for repeat wear.',
    description: 'An understated layer built around comfort, proportion and repeat wear.',
    details: ['Understated layer', 'Built around comfort and proportion', 'Made for repeat wear'],
  },
  {
    slug: 'the-soft-form', code: 'L19 / 004', name: 'The Soft Form', price: 950,
    colors: ['OAT', 'BLACK', 'CHARCOAL'], pictured: 'OAT', tone: 'light', photo: PHOTO.soft,
    images: {
      OAT: [
        { id: PHOTO.soft, label: 'Front' },
        { id: PHOTO.soft, fp: [0.45, 0.55, 1.9], label: 'Texture' },
        { id: PHOTO.soft, fp: [0.3, 0.75, 1.6], label: 'Detail' },
      ],
      BLACK: [
        shot('the-soft-form/soft-form-black', 404, 505, '50% 40%', 'Front'),
        shot('the-soft-form/soft-form-black', 404, 505, '62% 45%', 'Texture', 1.8),
        shot('the-soft-form/soft-form-black', 404, 505, '25% 70%', 'Detail', 1.6),
      ],
      CHARCOAL: [
        shot('the-soft-form/soft-form-charcoal', 404, 506, '50% 40%', 'Front'),
        shot('the-soft-form/soft-form-charcoal', 404, 506, '62% 45%', 'Texture', 1.8),
        shot('the-soft-form/soft-form-charcoal', 404, 506, '25% 70%', 'Detail', 1.6),
      ],
    },
    short: 'Soft in feel. Strong in form.',
    description: 'Soft in feel. Strong in form. The final piece of the first collection.',
    details: ['Soft in feel', 'Strong, defined form', 'The final piece of Drop 01'],
  },
];
const bySlug = Object.fromEntries(PRODUCTS.map(p => [p.slug, p]));
const SIZES = ['S', 'M', 'L', 'XL'];

const GOVERNORATES = [
  'Cairo', 'Giza', 'Alexandria', 'Qalyubia', 'Beheira', 'Dakahlia', 'Damietta', 'Gharbia',
  'Kafr El Sheikh', 'Monufia', 'Sharqia', 'Ismailia', 'Port Said', 'Suez', 'Faiyum',
  'Beni Suef', 'Minya', 'Asyut', 'Sohag', 'Qena', 'Luxor', 'Aswan', 'Red Sea',
  'New Valley', 'Matrouh', 'North Sinai', 'South Sinai',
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
const IG_URL = CONFIG.instagramHandle ? `https://www.instagram.com/${CONFIG.instagramHandle}/` : '';

// Unsplash (imgix) URL builder: crops to an exact ratio, optional focal zoom.
function src(id, w, ratio = 1.25, fp) {
  const h = Math.round(w * ratio);
  let u = `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&h=${h}&q=72`;
  if (fp) u += `&crop=focalpoint&fp-x=${fp[0]}&fp-y=${fp[1]}&fp-z=${fp[2]}`;
  return u;
}
/**
 * Responsive <img> inside a texture frame.
 * sizes: CSS sizes attribute. ratio: height / width. eager: above the fold.
 */
function pic(id, { alt = '', ratio = 1.25, fp, sizes = '100vw', eager = false, cls = '', widths = [480, 800, 1200, 1600], defer = false } = {}) {
  const set = widths.map(w => `${src(id, w, ratio, fp)} ${w}w`).join(', ');
  // defer: secondary hover image, fetched only when a pointer first hovers its card
  const a = defer ? `data-src="${src(id, widths[1], ratio, fp)}" data-srcset="${set}"` : `src="${src(id, widths[1], ratio, fp)}" srcset="${set}"`;
  return `<div class="frame ${cls}"><img ${a} sizes="${sizes}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></div>`;
}
document.addEventListener('pointerover', e => {
  const c = e.pointerType === 'mouse' && e.target.closest && e.target.closest('.card');
  if (!c) return;
  c.querySelectorAll('img[data-src]').forEach(i => { if (i.dataset.srcset) i.srcset = i.dataset.srcset; i.src = i.dataset.src; i.removeAttribute('data-src'); });
}, { passive: true });
// ---- Colour variants ----
const hasPhotos = (p, color) => !!(color && p.images[color]);
const shownColor = (p, color) => (hasPhotos(p, color) ? color : p.pictured);   // colour the photos actually show
const galleryFor = (p, color) => p.images[shownColor(p, color)];
const colorParam = () => (new URLSearchParams(location.search).get('color') || '').toUpperCase();
const productUrl = (p, color) => `/product/${p.slug}${color ? `?color=${color.toLowerCase()}` : ''}`;
// Short honest note when a colour has no photography yet (null when it does).
const missingNote = (p, color) => (color && !hasPhotos(p, color) ? `${cap(color)} photography coming soon — shown in ${cap(p.pictured)}` : null);
// One gallery shot: local variant asset (src) or Unsplash photo (id).
function shotPic(s, { alt = '', sizes = '100vw', eager = false, cls = '', contain = false, defer = false, widths } = {}) {
  if (!s.src) return pic(s.id, { alt, fp: s.fp, sizes, eager, cls, defer, widths: widths || (contain ? [800, 1200, 1600, 2000] : undefined) });
  const style = contain ? '' : ` style="--pos:${s.pos || '50% 50%'};--zoom:${s.zoom || 1}"`;
  const a = defer ? `data-src="${s.src}"` : `src="${s.src}"`;
  return `<div class="frame ${cls}"><img class="local${contain ? ' contain' : ''}${s.zoom && !contain ? ' zoomed' : ''}" ${a} width="${s.w}" height="${s.h}" alt="${esc(alt)}"${style} ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></div>`;
}
const galleryButtons = (p, G) => G.map((s, i) => `<button type="button" data-i="${i}" aria-label="View ${s.label.toLowerCase()} image larger">${shotPic(s, { alt: `${p.name} — ${s.label.toLowerCase()}`, eager: i === 0, sizes: i === 0 ? '(max-width: 699px) 100vw, (max-width: 1023px) 72vw, min(55vw, 820px)' : '(max-width: 699px) 100vw, (max-width: 1023px) 72vw, min(27vw, 410px)' })}</button>`).join('');
const galleryBars = G => G.map((_, i) => `<span class="${i ? '' : 'on'}"></span>`).join('');
// Small thumbnail (bag, checkout) that matches the chosen colour.
function thumb(p, color, { alt = '', sizes = '92px' } = {}) {
  return shotPic(galleryFor(p, color)[0], { alt, sizes, widths: [200, 300, 400] });
}

// Art-directed hero: landscape crop for wide screens, portrait crop for phones.
function heroPic(id, alt) {
  const desk = [1200, 1800, 2400].map(w => `${src(id, w, 0.6, [0.42, 0.38, 1])} ${w}w`).join(', ');
  const mob = [480, 750, 1100].map(w => `${src(id, w, 1.9, [0.4, 0.42, 1])} ${w}w`).join(', ');
  return `<div class="frame"><picture>
    <source media="(min-width: 861px)" srcset="${desk}" sizes="100vw">
    <img src="${src(id, 750, 1.9, [0.4, 0.42, 1])}" srcset="${mob}" sizes="100vw" alt="${esc(alt)}" fetchpriority="high" decoding="async">
  </picture></div>`;
}
const dots = cs => `<span class="dots" aria-label="Colours: ${cs.map(cap).join(', ')}">${cs.map(c => `<i class="dot" style="background:${COLORS[c]}"></i>`).join('')}</span>`;
const arrow = '<span class="arr" aria-hidden="true">→</span>';

/* --------------------------------------------------------------------------
   4. BAG STATE
   -------------------------------------------------------------------------- */
const BAG_KEY = 'l19_bag_v1';
let bag = store.get(BAG_KEY, []).filter(l => bySlug[l.slug] && SIZES.includes(l.size) && bySlug[l.slug].colors.includes(l.color));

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

/* --------------------------------------------------------------------------
   5. VIEWS
   -------------------------------------------------------------------------- */
function cardMedia(p, color, sizes) {
  const G = galleryFor(p, color), c = shownColor(p, color);
  return `${shotPic(G[0], { alt: `${p.name} in ${cap(c)}`, sizes, cls: 'main' })}
      ${G[1] ? shotPic(G[1], { alt: '', sizes, cls: 'alt', defer: true }) : ''}`;
}
function card(p, i, { sizes = '(max-width: 1099px) 50vw, min(24vw, 340px)' } = {}) {
  return `
  <article class="card rv ${i % 2 ? 'd1' : ''}" data-slug="${p.slug}" data-sizes="${sizes}">
    <a class="card-media" href="/product/${p.slug}" data-link aria-label="${esc(p.name)} — ${money(p.price)}">
      <span class="card-num">${p.code}</span>
      <span class="card-imgs">${cardMedia(p, null, sizes)}</span>
      <span class="card-cta">View piece ${arrow}</span>
    </a>
    <div class="card-info">
      <h3><a href="/product/${p.slug}" data-link>${esc(p.name)}</a></h3>
      <span class="price">${money(p.price)}</span>
      <p class="sub">${esc(p.short)}</p>
      <div class="card-meta">
        <div class="card-swatches" role="radiogroup" aria-label="${esc(p.name)} colour">${p.colors.map(c => `<button type="button" class="cswatch" role="radio" aria-checked="false" data-color="${c}" aria-label="${cap(c)}" title="${cap(c)}"><i style="background:${COLORS[c]}"></i></button>`).join('')}</div>
        <span class="label card-color" aria-live="polite">${p.colors.length} colours · S–XL</span>
      </div>
    </div>
  </article>`;
}
// Card swatches: update the card image only when that colour has photography,
// and carry the colour to the product page.
function selectCardColor(cardEl, color) {
  const p = bySlug[cardEl.dataset.slug]; if (!p) return;
  const prev = cardEl.dataset.color || null;
  cardEl.dataset.color = color;
  $$('.cswatch', cardEl).forEach(b => b.setAttribute('aria-checked', String(b.dataset.color === color)));
  $$('a[data-link]', cardEl).forEach(a => a.setAttribute('href', productUrl(p, color)));
  $('.card-color', cardEl).textContent = hasPhotos(p, color) ? cap(color) : `${cap(color)} · shown in ${cap(p.pictured)}`;
  if (shownColor(p, color) !== shownColor(p, prev)) {
    $('.card-imgs', cardEl).innerHTML = cardMedia(p, color, cardEl.dataset.sizes);
    afterRender();
  }
}

const views = {};

/* ----- Home ----- */
views.home = () => ({
  title: 'LIMITED 19 — DROP 01 · Winter Knitwear',
  description: 'LIMITED 19 is an independent womenswear label. DROP 01: four winter knit pieces in limited production, sizes S–XL. Cash on delivery across Egypt.',
  dark: true,
  html: `
  <section class="hero" id="hero">
    <div class="hero-media">${heroPic(PHOTO.hero, 'A woman in a cream knit on a windswept coast — LIMITED 19, Drop 01')}</div>
    <figure class="hero-inset hero-fade">
      ${pic(PHOTO.form, { alt: 'The Form Knit in Stone', sizes: '250px', ratio: 1.33, widths: [300, 500, 700] })}
      <figcaption>L19 / 001 — The Form Knit</figcaption>
    </figure>
    <div class="hero-content">
      <h1 class="display"><span class="hl"><span>Drop</span></span><span class="hl"><span><em>Zero</em> One</span></span></h1>
      <div class="hero-side hero-fade">
        <div class="hero-meta label"><span>Winter 2026</span><span>04 pieces</span><span>Limited production</span></div>
        <p>Four knit pieces. One statement. A small, limited collection built around shape, weight and texture — nothing extra, nothing unnecessary.</p>
        <a class="btn btn--light" href="/shop" data-link>Shop the collection ${arrow}</a>
      </div>
    </div>
    <span class="scroll-cue" aria-hidden="true"></span>
  </section>

  <div class="strip" aria-hidden="true"><div class="strip-track">${Array(2).fill(['Drop 01 — available now', 'Four pieces. One statement.', 'Limited production', 'Sizes S–XL', 'Cash on delivery across Egypt']).flat().map(t => `<span>${t}</span>`).join('')}</div></div>

  <section class="intro-sec" aria-labelledby="introTitle">
    <span class="label rv">LIMITED 19 — an independent label</span>
    <h2 id="introTitle" class="rv d1">Clothing doesn't need to be loud to be remembered. We make <em>small collections</em> of carefully selected pieces — and when they're gone, they're gone.</h2>
    <div class="intro-cols">
      <div class="rv"><h3>Less, but better</h3><p>Every drop is edited down to the pieces that earn their place. No fillers, no endless variations.</p></div>
      <div class="rv d1"><h3>Limited means limited</h3><p>Each collection is produced in limited quantities. We don't believe in endless drops.</p></div>
      <div class="rv d2"><h3>Made to be worn</h3><p>Shape, weight and texture come first — so you reach for it again and again, all winter long.</p></div>
    </div>
  </section>

  <section class="collection" id="drop-01" aria-labelledby="dropTitle">
    <div class="sec-head">
      <h2 id="dropTitle" class="display rv">Drop <em>01</em></h2>
      <p class="rv d1">Four pieces. One statement. Sizes S to XL, cash on delivery across Egypt.</p>
    </div>
    <div class="grid">${PRODUCTS.map((p, i) => card(p, i, { sizes: i === 0 || i === 3 ? '(max-width: 1023px) 50vw, min(40vw, 580px)' : '(max-width: 1023px) 50vw, min(32vw, 460px)' })).join('')}</div>
  </section>

  <section class="editorial" aria-labelledby="edTitle">
    <div class="ed-grid">
      <div class="ed-big rv-img">${pic(PHOTO.structure2, { alt: 'The Structure Knit, worn seated — Drop 01 campaign', sizes: '(max-width: 1023px) 100vw, min(40vw, 580px)' })}</div>
      <div class="ed-copy">
        <span class="label rv">The campaign — Winter 2026</span>
        <h2 id="edTitle" class="display rv d1">Not made for <em>everyone.</em></h2>
        <p class="rv d2">LIMITED 19 was built around a simple idea: clothing doesn't need to be loud to be remembered. Drop 01 is four pieces, four ideas — one first statement.</p>
        <p class="rv d2">The shape. The weight. The texture. The way something sits on the body. That's where the work goes.</p>
        <a class="text-link rv d3" href="/about" data-link>Read our story ${arrow}</a>
      </div>
      <div class="ed-small rv-img">${pic(PHOTO.sleeve, { alt: 'Close detail of a grey knit sleeve', sizes: '25vw', ratio: 1.33 })}</div>
      <p class="ed-quote rv">“Four pieces. One drop. Nothing extra.”</p>
      <div class="ed-row">
        <div class="rv-img">${pic(PHOTO.texture, { alt: 'Open-knit texture, held close', sizes: '(max-width: 699px) 50vw, min(24vw, 340px)', ratio: 1.33, cls: 'f1' })}<p class="ed-cap label">Texture, up close</p></div>
        <div class="rv-img d1">${pic(PHOTO.field, { alt: 'A woman in a dark knit in an open field', sizes: '(max-width: 699px) 100vw, min(40vw, 580px)', ratio: 0.69, cls: 'f2' })}<p class="ed-cap label">Winter 2026</p></div>
        <div class="rv-img d2">${pic(PHOTO.stack, { alt: 'Folded knits in neutral tones', sizes: '(max-width: 699px) 50vw, min(24vw, 340px)', ratio: 1, cls: 'f3' })}<p class="ed-cap label">The edit</p></div>
      </div>
    </div>
  </section>

  <section class="pillars" aria-labelledby="pillarsTitle">
    <div class="sec-head sec-head--plain">
      <h2 id="pillarsTitle" class="display rv">The <em>details</em></h2>
      <p class="rv d1">What every LIMITED 19 piece is built on.</p>
    </div>
    <div class="pillars-grid">
      <div class="pillar rv"><span class="num">i.</span><h3>Limited production</h3><p>Each collection is produced in limited quantities. When a drop is gone, it's gone.</p></div>
      <div class="pillar rv d1"><span class="num">ii.</span><h3>Quiet design</h3><p>The shape. The weight. The texture. Pieces made to be worn again and again.</p></div>
      <div class="pillar rv d2"><span class="num">iii.</span><h3>Cash on delivery</h3><p>Order online and pay when your pieces arrive, anywhere in Egypt.</p></div>
      <div class="pillar rv d3"><span class="num">iv.</span><h3>Help with sizing</h3><p>Between sizes? Write to us with your usual size and we'll help you choose.</p></div>
    </div>
  </section>

  <section class="closing">
    ${pic(PHOTO.turtle, { alt: '', ratio: 0.7, widths: [640, 1000, 1600, 2200], sizes: '100vw' })}
    <div class="closing-inner">
      <span class="label rv">Drop 01 — while it lasts</span>
      <h2 class="display rv d1">Not more.<br>Just <em>enough.</em></h2>
      <a class="btn btn--light rv d2" href="/shop" data-link>Shop Drop 01 ${arrow}</a>
    </div>
  </section>

  <section class="insta" aria-labelledby="igTitle">
    <div class="sec-head">
      <h2 id="igTitle" class="display rv">As <em>worn</em></h2>
      <p class="rv d1">Drop 01, Winter 2026. Shape, weight and texture, up close.</p>
    </div>
    <div class="insta-grid">
      ${[[PHOTO.cream], [PHOTO.structure, [0.5, 0.8, 2]], [PHOTO.hanger], [PHOTO.soft], [PHOTO.texture], [PHOTO.everyday, [0.5, 0.5, 1.6]]]
        .map(([id, fp], i) => `<div class="tile rv ${['', 'd1', 'd2'][i % 3]}">${pic(id, { alt: '', ratio: 1, fp, sizes: '(max-width: 1023px) 33vw, min(16vw, 240px)', widths: [300, 500, 700] })}</div>`).join('')}
    </div>
  </section>`,
  mount: mountHome,
});

function mountHome() { /* hero entrance runs in CSS — nothing to wire up */ }

/* ----- Shop ----- */
views.shop = () => ({
  title: 'Shop Drop 01 — LIMITED 19',
  description: 'Shop all four pieces of LIMITED 19 Drop 01 — winter knitwear in limited production, from LE 750. Sizes S–XL. Cash on delivery across Egypt.',
  html: `
  <section class="page-head">
    <span class="label rv">Shop — Drop 01</span>
    <h1 class="display rv d1">The <em>collection</em></h1>
    <p class="rv d2">Four knit pieces in sizes S to XL. A limited collection — nothing extra, nothing unnecessary.</p>
  </section>
  <div class="shop-bar">
    <div class="chips" role="group" aria-label="Filter by tone">
      <button class="chip" data-tone="all" aria-pressed="true">All (4)</button>
      <button class="chip" data-tone="light" aria-pressed="false">Light tones</button>
      <button class="chip" data-tone="dark" aria-pressed="false">Dark tones</button>
    </div>
    <label class="select-wrap"><span class="label muted">Sort</span>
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
    description: `${p.name}, ${money(p.price)}. ${p.description} Sizes S–XL in ${p.colors.map(cap).join(', ')}. Cash on delivery across Egypt.`,
    image: src(p.photo, 1200, 0.525, [0.5, 0.45, 1]),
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
          ${galleryButtons(p, galleryFor(p, null))}
        </div>
        <div class="gallery-nav" aria-hidden="true">${galleryBars(galleryFor(p, null))}</div>
        <p class="shown-chip" id="shownChip" hidden></p>
      </div>

      <div class="buy" id="buy">
        <div class="buy-top">
          <span class="label muted">${p.code} — Drop 01</span>
          <h1>${esc(p.name)}</h1>
          <div class="price-row"><span class="price">${money(p.price)}</span><span class="label muted">Limited production</span></div>
        </div>
        <p class="desc">${esc(p.description)}</p>

        <div class="opt" id="optColor">
          <div class="opt-head"><span class="label">Colour <b id="colorName">— select</b></span><span class="fine" id="pictured" aria-live="polite">Pictured: ${cap(p.pictured)}</span></div>
          <p class="fine missing-note" id="missingNote" hidden></p>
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
          <li>Cash on delivery across Egypt</li>
          <li>Every order confirmed by phone before dispatch</li>
          <li>Limited production</li>
        </ul>

        <div class="acc">
          <details open><summary>Details</summary><div class="acc-body"><ul>${p.details.map(d => `<li>${esc(d)}</li>`).join('')}</ul></div></details>
          <details><summary>Size &amp; fit</summary><div class="acc-body"><p>Available in S, M, L and XL. Between sizes, or want a closer or more relaxed fit? Write to us with your usual size and we'll recommend one.</p><p><button type="button" class="guide-btn" data-open-guide>Open the size guide</button></p></div></details>
          <details><summary>Material &amp; care</summary><div class="acc-body"><p>Winter knit. The full composition and care instructions are printed on each garment's label.</p><ul><li>Wash cool and gently, as knitwear prefers</li><li>Dry flat, away from direct heat</li><li>Fold rather than hang to keep the shape</li></ul></div></details>
          <details><summary>Delivery &amp; payment</summary><div class="acc-body"><p>We deliver across Egypt and you pay cash on delivery. Every order is confirmed by phone before dispatch, including the delivery fee for your area.</p><p><a href="/shipping-returns" data-link class="link-u u-underline">Delivery &amp; exchanges</a></p></div></details>
        </div>
      </div>
    </section>

    <section class="related" aria-labelledby="relTitle">
      <div class="sec-head"><h2 id="relTitle" class="display">Complete <em>the drop</em></h2><a class="text-link" href="/shop" data-link>View all ${arrow}</a></div>
      <div class="related-grid">${others.map((x, i) => card(x, i, { sizes: '(max-width: 1023px) 50vw, min(32vw, 460px)' })).join('')}</div>
    </section>

    <div class="mbar" id="mbar" aria-hidden="true">
      <div class="mbar-info"><strong>${esc(p.name)}</strong><span id="mbarSel">${money(p.price)}</span></div>
      <button class="btn" id="mbarBtn" type="button" tabindex="-1">Add to bag</button>
    </div>

    <div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Image viewer">
      <div class="lb-head"><span class="label" id="lbCount">1 / ${galleryFor(p, null).length}</span><button class="icon-btn" id="lbClose" type="button">Close</button></div>
      <div class="lb-stage" id="lbStage"></div>
    </div>`,
    mount: () => mountProduct(p),
  };
};

function mountProduct(p) {
  const sel = { color: null, size: null, qty: 1 };
  const optC = $('#optColor'), optS = $('#optSize');

  function selectColor(color, { updateUrl = true } = {}) {
    if (!p.colors.includes(color)) return;
    sel.color = color;
    $$('.swatch').forEach(x => x.setAttribute('aria-checked', String(x.dataset.color === color)));
    $('#colorName').textContent = `— ${cap(color)}`;
    optC.classList.remove('invalid'); sync();
    showGallery(color);
    if (updateUrl) { try { history.replaceState(history.state, '', productUrl(p, color) + location.hash); } catch { /* ignore */ } }
  }
  $$('.swatch').forEach(b => b.addEventListener('click', () => selectColor(b.dataset.color)));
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
    const show = !e.isIntersecting && e.boundingClientRect.top < 0 && innerWidth <= 1023;
    mbar.classList.toggle('show', show); document.body.classList.toggle('has-mbar', show);
    $('#mbarBtn').tabIndex = show ? 0 : -1; mbar.setAttribute('aria-hidden', String(!show));
  });
  io.observe($('#addBtn'));
  cleanups.push(() => { io.disconnect(); document.body.classList.remove('has-mbar'); });

  // Gallery: colour switching, mobile swipe indicator, desktop lightbox
  const gal = $('#gallery');
  let G = galleryFor(p, null);
  // Preload the first local image of each colour so switching is instant.
  Object.values(p.images).forEach(v => { if (v[0].src) { const im = new Image(); im.src = v[0].src; } });
  function showGallery(color) {
    const next = galleryFor(p, color);
    const note = missingNote(p, color);
    $('#pictured').textContent = `Pictured: ${cap(shownColor(p, color))}`; $('#pictured').hidden = !!note;
    $('#missingNote').hidden = !note; $('#missingNote').textContent = note || '';
    $('#shownChip').hidden = !note; $('#shownChip').textContent = note ? `Shown in ${cap(p.pictured)}` : '';
    if (next === G) return;
    G = next;
    gal.classList.add('swapping');
    setTimeout(() => {
      gal.innerHTML = galleryButtons(p, G);
      $('.gallery-nav').innerHTML = galleryBars(G);
      gal.scrollLeft = 0;
      afterRender();
      gal.classList.remove('swapping');
    }, reduced ? 0 : 180);
  }
  gal.addEventListener('scroll', () => {
    const i = Math.round(gal.scrollLeft / gal.clientWidth);
    $$('.gallery-nav span').forEach((b, j) => b.classList.toggle('on', j === i));
  }, { passive: true });

  // Move the viewer to <body> so the page's entrance animation can't trap it under the nav.
  const lb = $('main #lightbox'); $$('body > #lightbox').forEach(x => x.remove()); document.body.appendChild(lb); let cur = 0; let lastFocus;
  cleanups.push(() => { if (lb.classList.contains('open')) unlock(); lb.remove(); });
  const showLb = i => {
    cur = (i + G.length) % G.length;
    $('#lbStage').innerHTML = `${shotPic(G[cur], { alt: `${p.name} — ${G[cur].label.toLowerCase()}`, sizes: '80vh', contain: true })}
      <button class="lb-arrow lb-prev" type="button" aria-label="Previous image">←</button><button class="lb-arrow lb-next" type="button" aria-label="Next image">→</button>`;
    $('#lbCount').textContent = `${cur + 1} / ${G.length}`;
    $('.lb-prev', lb).onclick = () => showLb(cur - 1);
    $('.lb-next', lb).onclick = () => showLb(cur + 1);
    afterRender();
  };
  const closeLb = () => { lb.classList.remove('open'); unlock(); lastFocus && lastFocus.focus(); };
  gal.addEventListener('click', e => {
    const b = e.target.closest('button[data-i]');
    if (!b || innerWidth <= 1023) return; // swipe gallery on mobile
    lastFocus = b; showLb(Number(b.dataset.i)); lb.classList.add('open'); lock(); $('#lbClose').focus();
  });
  $('#lbClose').addEventListener('click', closeLb);
  const onKey = e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowRight') showLb(cur + 1);
    if (e.key === 'ArrowLeft') showLb(cur - 1);
  };
  document.addEventListener('keydown', onKey);
  cleanups.push(() => document.removeEventListener('keydown', onKey));

  // A colour chosen on a product card (or a shared link) arrives as ?color=
  const pre = colorParam();
  if (p.colors.includes(pre)) selectColor(pre, { updateUrl: false });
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
      <p>Every Drop 01 piece is available in four sizes.</p>
      <div class="size-row">${SIZES.map(s => `<span>${s}</span>`).join('')}</div>
      <p class="fine">Each piece has its own fit — the product page describes it. If you're between sizes or want advice, write to us with your usual size and height and we'll recommend the right one before you order.</p>
      <a class="btn btn--ghost" href="/contact" data-link>Ask about sizing</a>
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
    ${pic(PHOTO.field, { alt: 'A woman in a dark knit in an open field', ratio: 0.66, eager: true, widths: [640, 1000, 1600, 2200], sizes: '100vw' })}
    <div class="about-hero-inner">
      <span class="label">About — Est. 2026</span>
      <h1 class="display">Not made<br>for <em>everyone.</em></h1>
    </div>
  </section>
  <section class="chapters">
    ${[
      ['The idea', 'Less,<br><em>but better.</em>', "LIMITED 19 was built around a simple idea: clothing doesn't need to be loud to be remembered. We create small, intentional collections where every piece has a purpose.", PHOTO.cream],
      ['The rule', 'Limited means<br><em>limited.</em>', "We don't believe in endless drops. Each collection is produced in limited quantities and never restocked. This is about making every piece matter — to us, and to the person who wears it.", PHOTO.structure],
      ['The approach', 'Quiet<br><em>design.</em>', 'The shape. The weight. The texture. The way something sits on the body. The goal is simple: make something you want to wear again and again.', PHOTO.texture],
      ['The future', 'This is<br><em>only 01.</em>', 'Drop 01 is the beginning. Four pieces. Four ideas. One first statement. There will be more — but never too much.', PHOTO.stack],
    ].map(([k, h, t, id], i) => `
      <article class="chapter">
        <div class="chapter-media rv-img">${pic(id, { alt: '', sizes: '(max-width: 699px) 100vw, min(48vw, 700px)' })}</div>
        <div class="chapter-copy"><span class="label muted rv">0${i + 1} — ${k}</span><h2 class="display rv d1">${h}</h2><p class="rv d2">${t}</p></div>
      </article>`).join('')}
  </section>
  <section class="closing closing--short">
    ${pic(PHOTO.hero, { alt: '', ratio: 0.7, widths: [640, 1000, 1600, 2200], sizes: '100vw' })}
    <div class="closing-inner"><h2 class="display rv">Four pieces.<br><em>One drop.</em></h2><a class="btn btn--light rv d1" href="/shop" data-link>Shop the collection ${arrow}</a></div>
  </section>`,
});

/* ----- Checkout ----- */
views.checkout = () => {
  if (!bag.length) return {
    title: 'Checkout — LIMITED 19', description: 'Checkout',
    html: `<section class="nf"><div><span class="label muted">Checkout</span><h1 class="display nf-sm">Your bag<br>is <em>empty.</em></h1><a class="btn" href="/shop" data-link>Shop Drop 01 ${arrow}</a></div></section>`,
  };
  const preview = !CONFIG.orderEndpoint;
  return {
    title: 'Checkout — LIMITED 19',
    description: 'Secure checkout — cash on delivery across Egypt.',
    noindex: true,
    html: `
    <section class="checkout">
      <div class="co-main">
        <div class="co-head">
          <div class="steps label"><a href="#" data-open-bag>Bag</a><span>/</span><span aria-current="step">Details &amp; delivery</span><span>/</span><span>Confirmation</span></div>
          <h1>Checkout</h1>
        </div>
        ${preview ? `<div class="notice" role="note"><span><b>Online ordering opens soon.</b> You can review your order here, but checkout is in preview: no order will be placed and no payment taken.</span></div>` : ''}
        <form id="coForm" novalidate>
          <fieldset>
            <legend>Contact</legend>
            <div class="fields">
              ${field('name', 'Full name', { auto: 'name', full: true })}
              <div class="field" id="f-phone"><label for="phone">Mobile number</label><div class="phone-wrap"><span>+20</span><input id="phone" name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="10 1234 5678" required></div><span class="msg">Enter a valid Egyptian mobile number (e.g. 010 1234 5678).</span></div>
              ${field('email', 'Email', { type: 'email', auto: 'email', optional: true, msg: 'Enter a valid email address.' })}
            </div>
          </fieldset>
          <fieldset>
            <legend>Delivery address</legend>
            <div class="fields">
              <div class="field full" id="f-gov"><label for="gov">Governorate</label>
                <select id="gov" name="gov" autocomplete="address-level1" required><option value="">Select governorate</option>${GOVERNORATES.map(g => `<option>${g}</option>`).join('')}</select>
                <span class="msg">Please select your governorate.</span></div>
              ${field('area', 'City / area', { auto: 'address-level2', placeholder: 'e.g. Zamalek, Smouha, New Cairo', full: true })}
              ${field('street', 'Street address', { auto: 'address-line1', placeholder: 'Street name and building number', full: true })}
              ${field('apt', 'Floor & apartment', { optional: true, auto: 'address-line2' })}
              ${field('landmark', 'Nearest landmark', { optional: true })}
              <div class="field full"><label for="notes">Delivery notes <span class="opt-t">(optional)</span></label><textarea id="notes" name="notes" placeholder="Best time to call, gate code…"></textarea></div>
            </div>
          </fieldset>
          <fieldset>
            <legend>Payment</legend>
            <div class="pay-opts">
              <label class="pay"><input type="radio" name="pay" value="cod" checked><span><strong>Cash on delivery</strong><small>Pay in cash when your order arrives.</small></span></label>
              ${CONFIG.cardPaymentsLive ? `<label class="pay"><input type="radio" name="pay" value="card"><span><strong>Card — Visa / Mastercard</strong><small>Paid on our payment provider's secure page. We never see or store your card details.</small></span></label>` : ''}
            </div>
            <p class="fine">Every order is confirmed by phone before dispatch, including the delivery fee for your area.</p>
          </fieldset>
          <div class="co-submit">
            <button class="btn btn--block" type="submit" id="placeBtn">${preview ? 'Review order (preview)' : 'Place order'} — <span id="placeTotal"></span></button>
            <p class="fine">By placing your order you agree to our <a href="/terms" data-link class="u-underline">terms of sale</a> and <a href="/privacy" data-link class="u-underline">privacy policy</a>.</p>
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
  const draw = () => {
    const sub = bagSubtotal();
    $('#coDetail').innerHTML = `
      ${bag.map(l => { const p = bySlug[l.slug]; return `<div class="co-line"><div class="frame"><span class="q">${l.qty}</span>${(() => { const s0 = galleryFor(p, l.color)[0]; return s0.src ? `<img src="${s0.src}" alt="" class="is-loaded local" style="--pos:${s0.pos}">` : `<img src="${src(s0.id, 200, 1.25, s0.fp)}" alt="" class="is-loaded">`; })()}</div><div><h3>${esc(p.name)}</h3><small>${cap(l.color)} · ${l.size}</small></div><span class="price">${money(p.price * l.qty)}</span></div>`; }).join('')}
      <div class="co-sums">
        <div class="sum-row"><span>Subtotal</span><strong>${money(sub)}</strong></div>
        <div class="sum-row"><span>Delivery${form.gov.value ? ` — ${esc(form.gov.value)}` : ''}</span><span>Confirmed by phone</span></div>
        <div class="sum-row total"><span>Total before delivery</span><strong>${money(sub)}</strong></div>
      </div>`;
    $('#placeTotal').textContent = money(sub);
    $('#coToggleTotal').textContent = money(sub);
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
    const sub = bagSubtotal();
    const order = {
      ref: 'L19-' + Date.now().toString(36).toUpperCase().slice(-6),
      createdAt: new Date().toISOString(),
      customer: { name: form.name.value.trim(), phone: '+20' + form.phone.value.replace(/\D/g, '').replace(/^0/, ''), email: form.email.value.trim() },
      address: { governorate: form.gov.value, area: form.area.value.trim(), street: form.street.value.trim(), apartment: form.apt.value.trim(), landmark: form.landmark.value.trim(), notes: form.notes.value.trim() },
      payment: 'cash_on_delivery',
      items: bag.map(l => ({ code: bySlug[l.slug].code, name: bySlug[l.slug].name, color: l.color, size: l.size, qty: l.qty, unitPrice: bySlug[l.slug].price })),
      subtotal: sub, shipping: 'to be confirmed by phone', total: sub, currency: 'EGP',
      preview: !CONFIG.orderEndpoint,
    };
    const btn = $('#placeBtn'); btn.disabled = true; btn.textContent = CONFIG.orderEndpoint ? 'Placing order…' : 'Preparing preview…';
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
        <span class="label muted">${o.preview ? 'Order preview' : 'Order received'}</span>
        <h1 class="display">${o.preview ? 'Almost' : 'Thank you,'}<br><em>${o.preview ? 'there.' : esc(o.customer.name.split(' ')[0]) + '.'}</em></h1>
        ${o.preview
          ? `<p>Thank you, ${esc(o.customer.name.split(' ')[0])}. Online ordering for LIMITED 19 opens soon — <b>this was a preview, so no order was placed and nothing will be delivered or charged.</b></p><p>Your bag has been cleared. Here's what your order would look like:</p>`
          : `<p>We've received your order. Our team will call ${esc(o.customer.phone)} to confirm the details before it ships. You'll pay the courier in cash on delivery.</p>`}
        ${o.preview ? '' : `<p>Reference <b>${esc(o.ref)}</b></p>`}
        <div class="btn-row"><a class="btn" href="/shop" data-link>Continue shopping ${arrow}</a><a class="btn btn--ghost" href="/shipping-returns" data-link>Delivery info</a></div>
      </div>
      <div class="confirm-box">
        <span class="label">Summary</span>
        ${o.items.map(i => `<div class="sum-row"><span>${esc(i.name)} — ${cap(i.color)}, ${i.size} × ${i.qty}</span><strong>${money(i.unitPrice * i.qty)}</strong></div>`).join('')}
        <dl class="kv">
          <dt>Subtotal</dt><dd>${money(o.subtotal)}</dd>
          <dt>Delivery</dt><dd>Confirmed by phone</dd>
          <dt><b>Total before delivery</b></dt><dd><b>${money(o.total)}</b></dd>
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

views['shipping-returns'] = () => prose('Delivery & exchanges', 'Help', [
  ['delivery', 'Delivery across Egypt', `<p>We deliver across Egypt. After you order, we call you to confirm your pieces, sizes and address, along with the delivery fee and expected timing for your area. Nothing is dispatched until you've confirmed.</p>`],
  ['payment', 'Payment', `<p>Pay in cash when your order arrives. ${CONFIG.cardPaymentsLive ? 'You can also pay by card on our payment provider\'s secure page.' : ''}</p>`],
  ['exchanges', 'Exchanges', `<p>If a piece doesn't fit, write to us with your order details and we'll do our best to arrange an exchange for another size. Because every collection is produced in limited quantities, exchanges depend on availability.</p>`],
  ['sizing', 'Size guide', `<p>Every Drop 01 piece is available in S, M, L and XL, and each product page describes its own fit. Between sizes? <a href="/contact" data-link>Write to us</a> with your usual size and height and we'll recommend one.</p>`],
]);

views.privacy = () => prose('Privacy policy', 'Legal', [
  ['collect', 'What we collect', `<p>When you place an order we collect your name, mobile number, optional email and delivery address. We use these only to confirm, deliver and support your order.</p>`],
  ['share', 'Who we share it with', `<p>Your name, phone and address are shared only with the courier who delivers your order. We never sell your data.</p>`],
  ['storage', 'On this device', `<p>Your shopping bag is saved in your browser's local storage so it's still there when you return. No advertising or tracking cookies are used on this site.</p>`],
  ['rights', 'Your choices', `<p>You can ask us to view, correct or delete your information at any time by writing to <span class="mail-text"></span>.</p>`],
]);

views.terms = () => prose('Terms of sale', 'Legal', [
  ['orders', 'Orders', `<p>An order is confirmed once our team has verified it by phone. Because every drop is produced in limited quantities, we may cancel an order if a piece sells out before confirmation — you won't be charged.</p>`],
  ['prices', 'Prices', `<p>Prices are in Egyptian pounds. The delivery fee for your area is confirmed with you by phone before your order is dispatched.</p>`],
  ['delivery', 'Delivery & payment', `<p>See <a href="/shipping-returns" data-link>delivery & exchanges</a> for how delivery, payment and exchanges work.</p>`],
  ['contact', 'Contact', `<p>Questions about an order? Write to <span class="mail-text"></span>.</p>`],
]);

views.contact = () => ({
  title: 'Contact — LIMITED 19',
  description: 'Questions about sizing, an order or delivery? Write to LIMITED 19 customer care.',
  html: `
  <section class="prose-page">
    <div class="prose-nav"><span class="label muted">Customer care</span><h1 class="display">Write <em>to us</em></h1></div>
    <div class="prose">
      <section><p class="lead">Questions about sizing, an order or delivery? Send us a note — include your usual size if it's about fit.</p></section>
      <div class="contact-grid">
        <div><span class="label muted">Sizing advice</span><span>Tell us your usual size and height and which piece you're considering.</span></div>
        <div><span class="label muted">Orders &amp; delivery</span><span>Cash on delivery across Egypt. Every order is confirmed by phone.</span></div>
      </div>
      <form class="inquiry" id="inquiry" novalidate>
        <h2>Send an inquiry</h2>
        <div class="field" id="f-iqEmail"><label for="iqEmail">Your email</label><input id="iqEmail" name="email" type="email" autocomplete="email" placeholder="you@example.com" required><span class="msg">Please enter a valid email address.</span></div>
        <div class="field" id="f-iqMsg"><label for="iqMsg">Leave us a message</label><textarea id="iqMsg" name="message" rows="5" placeholder="Your question about sizing, an order or delivery" required></textarea><span class="msg">Please write a short message.</span></div>
        <input type="checkbox" name="botcheck" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
        <button class="btn" type="submit" id="iqBtn">Submit ${arrow}</button>
        <p class="inquiry-status" id="iqStatus" role="status" aria-live="polite"></p>
      </form>
    </div>
  </section>`,
  mount: mountInquiry,
});

function mountInquiry() {
  const f = $('#inquiry'); if (!f) return;
  const rules = {
    iqEmail: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
    iqMsg: v => v.trim().length >= 5,
  };
  const check = id => { const ok = rules[id]($('#' + id).value); $('#f-' + id).classList.toggle('err', !ok); $('#' + id).setAttribute('aria-invalid', String(!ok)); return ok; };
  Object.keys(rules).forEach(id => $('#' + id).addEventListener('input', () => { if ($('#f-' + id).classList.contains('err')) check(id); }));
  f.addEventListener('submit', async e => {
    e.preventDefault();
    const bad = Object.keys(rules).filter(id => !check(id));
    if (bad.length) { $('#' + bad[0]).focus(); return; }
    if (f.botcheck.checked) return; // spam trap
    const email = $('#iqEmail').value.trim(), message = $('#iqMsg').value.trim();
    const status = $('#iqStatus'), btn = $('#iqBtn');
    if (CONFIG.web3formsKey) {
      btn.disabled = true; btn.textContent = 'Sending…'; status.textContent = '';
      try {
        const r = await fetch('https://api.web3forms.com/submit', {
          method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ access_key: CONFIG.web3formsKey, subject: 'LIMITED 19 — new inquiry', from_name: 'LIMITED 19 website', email, message }),
        });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || j.success === false) throw new Error('send failed');
        f.reset(); status.textContent = 'Thank you — your message has been sent. We\'ll reply by email.';
      } catch {
        status.textContent = 'Sorry, your message could not be sent. Please try again in a moment.';
      }
      btn.disabled = false; btn.innerHTML = `Submit ${arrow}`;
    } else {
      const body = `${message}\n\n— Sent from the LIMITED 19 website by ${email}`;
      location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent('LIMITED 19 — inquiry')}&body=${encodeURIComponent(body)}`;
      status.textContent = 'Your email app should open with your message ready — press send to reach us.';
    }
  });
}

/* ----- Private access (kept from the original site) ----- */
views.access = () => ({
  title: 'Private access — LIMITED 19', description: 'You weren’t supposed to find this.', dark: true, noindex: true,
  html: `
  <section class="access"><div class="access-inner" id="accessInner">
    <span class="label">You weren't supposed to find this</span>
    <h1 class="display">Access<br><em>required.</em></h1>
    <form id="accessForm" autocomplete="off"><input id="code" aria-label="Access code" placeholder="Code" maxlength="20"><button type="submit">Enter →</button></form>
    <p class="msg" id="accessMsg" role="status"></p>
  </div></section>`,
  mount() {
    $('#accessForm').addEventListener('submit', e => {
      e.preventDefault();
      if ($('#code').value.trim().toUpperCase() === 'LIMITED19') {
        $('#accessInner').innerHTML = `<span class="label">Access granted</span><h1 class="display">You found<br><em>the other side.</em></h1><p>This space was never meant to be public. Drop 01 is yours before anyone else's.</p><a class="btn btn--light" href="/shop" data-link>Enter Drop 01 ${arrow}</a>`;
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
  history.pushState({}, '', u.pathname + u.search + u.hash);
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
  const cs = e.target.closest('.cswatch');
  if (cs) { selectCardColor(cs.closest('.card'), cs.dataset.color); return; }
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
  $$('[data-mail]').forEach(a => { a.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent('LIMITED 19 — customer care')}`; });
  $$('.mail-text').forEach(s => { s.innerHTML = `<a href="/contact" data-link>customer care</a>`; });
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
addEventListener('scroll', updateNav, { passive: true });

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
  // Arrow keys move between colour swatches on product cards
  const g = e.target.closest && e.target.closest('.card-swatches');
  if (g && ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) {
    const items = $$('.cswatch', g), i = items.indexOf(e.target);
    const n = items[(i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length];
    n.focus(); n.click(); e.preventDefault(); return;
  }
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
  $('#bagBody').innerHTML = `
    ${bag.map(l => { const p = bySlug[l.slug]; return `
    <div class="line">
      <a href="${productUrl(p, l.color)}" data-link>${thumb(p, l.color, { alt: hasPhotos(p, l.color) ? `${p.name} in ${cap(l.color)}` : `${p.name}, shown in ${cap(p.pictured)}` })}</a>
      <div class="line-info">
        <div class="line-top"><h3><a href="${productUrl(p, l.color)}" data-link>${esc(p.name)}</a></h3><span class="price">${money(p.price * l.qty)}</span></div>
        <span class="line-var">Colour: ${cap(l.color)} · Size: ${l.size} · ${money(p.price)} each</span>${hasPhotos(p, l.color) ? '' : `<span class="line-note">Image shows ${cap(p.pictured)}</span>`}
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
    <div class="sum-row fine"><span>Delivery</span><span>Confirmed by phone</span></div>
    <button class="btn btn--block" id="goCheckout" type="button">Checkout — ${money(sub)} ${arrow}</button>
    <p class="fine" style="text-align:center">Cash on delivery across Egypt</p>`;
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
$('#year').textContent = new Date().getFullYear();
$('#footerProducts').innerHTML = PRODUCTS.map(p => `<li><a href="/product/${p.slug}" data-link>${esc(p.name)}</a></li>`).join('') + '<li><a href="/shop" data-link>Shop all</a></li>';

renderBag();
render(location.pathname, location.hash);
}
