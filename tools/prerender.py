"""Pre-render every route to static HTML so content and meta tags work without JavaScript.

Usage:  node tools/serve.js 4173 &   then   python3 tools/prerender.py
Writes index.html, shop.html, about.html, product/<slug>.html … at the project root.
Requires: pip install playwright (and a Chromium/Chrome binary).
"""
import asyncio, os, re, sys
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOCAL = 'http://localhost:4173'
SITE = os.environ.get('SITE_URL', 'https://limited19-preview.vercel.app')
CHROME = os.environ.get('CHROME_PATH')  # optional: path to Chrome/Chromium
ROUTES = ['/', '/shop', '/about', '/contact', '/shipping-returns', '/privacy', '/terms', '/checkout', '/access',
          '/product/the-form-knit', '/product/the-structure-knit', '/product/the-everyday-layer', '/product/the-soft-form',
          '/order/confirmation', '/__404']

def out_path(route):
    if route == '/': return 'index.html'
    if route == '/__404': return '404.html'
    return route.strip('/') + '.html'

def stamp_assets():
    """Version the CSS/JS URLs in src/shell.html so browsers never mix old and new files."""
    import hashlib
    h = hashlib.sha1(open(os.path.join(ROOT, 'styles.css'), 'rb').read() + open(os.path.join(ROOT, 'app.js'), 'rb').read()).hexdigest()[:8]
    path = os.path.join(ROOT, 'src', 'shell.html'); s = open(path).read()
    s = re.sub(r'/styles\.css(\?v=\w+)?"', f'/styles.css?v={h}"', s)
    s = re.sub(r'/app\.js(\?v=\w+)?"', f'/app.js?v={h}"', s)
    open(path, 'w').write(s)

async def main():
    stamp_assets()
    async with async_playwright() as pw:
        kw = {'executable_path': CHROME} if CHROME else {}
        b = await pw.chromium.launch(args=['--no-sandbox'], **kw)
        ctx = await b.new_context(viewport={'width': 1440, 'height': 900}, reduced_motion='reduce')
        async def route(r):
            await (r.continue_() if r.request.url.startswith(LOCAL) else r.abort())
        await ctx.route('**/*', route)
        p = await ctx.new_page()
        for rt in ROUTES:
            await p.goto(LOCAL + rt); await p.wait_for_timeout(400)
            html = await p.evaluate("""() => {
              const d = document.documentElement.cloneNode(true);
              d.classList.remove('js');
              d.querySelectorAll('.is-loaded,.in').forEach(e => e.classList.remove('is-loaded', 'in'));
              d.querySelector('body').removeAttribute('data-view');
              d.querySelectorAll('body > #lightbox, body > #guide').forEach(e => e.remove()); d.querySelector('#bagBody').innerHTML = ''; d.querySelector('#bagFoot').innerHTML = '';
              if (location.pathname === '/__404') d.querySelector('link[rel=canonical]')?.remove();
              return '<!doctype html>\\n' + d.outerHTML;
            }""")
            html = html.replace(LOCAL, SITE).replace(' class=""', '')
            dest = os.path.join(ROOT, out_path(rt))
            os.makedirs(os.path.dirname(dest), exist_ok=True)
            open(dest, 'w').write(html)
            print('wrote', out_path(rt), len(html))
        await b.close()

asyncio.run(main())
