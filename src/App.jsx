import React, { useEffect, useMemo, useState } from 'react';
import { ShoppingBag, Menu as MenuIcon, X, ArrowUpRight, Plus, Minus, ArrowLeft } from 'lucide-react';

const products = [
  { id: 1, code: 'L19 / 001', name: 'THE FORM KNIT', price: 750, color: 'STONE', description: 'A considered silhouette. Quiet texture. Designed to become part of your everyday uniform.', image: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1400&q=85', tag: '01 — 04' },
  { id: 2, code: 'L19 / 002', name: 'THE STRUCTURE KNIT', price: 890, color: 'CHARCOAL', description: 'A clean shape with a deliberate weight. Nothing added without a reason.', image: 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=1400&q=85', tag: '02 — 04' },
  { id: 3, code: 'L19 / 003', name: 'THE EVERYDAY LAYER', price: 820, color: 'BLACK', description: 'An understated layer built around comfort, proportion and repeat wear.', image: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=1400&q=85', tag: '03 — 04' },
  { id: 4, code: 'L19 / 004', name: 'THE SOFT FORM', price: 950, color: 'OAT', description: 'Soft in feel. Strong in form. The final piece of the first collection.', image: 'https://images.unsplash.com/photo-1608234807905-4466023792f5?auto=format&fit=crop&w=1400&q=85', tag: '04 — 04' },
];

function App() {
  const [entered, setEntered] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [page, setPage] = useState('home');
  const [selected, setSelected] = useState(products[0]);
  const [bag, setBag] = useState([]);
  const [size, setSize] = useState('M');
  const [color, setColor] = useState('STONE');
  const [secretCode, setSecretCode] = useState('');
  const [secretUnlocked, setSecretUnlocked] = useState(false);
  const [notice, setNotice] = useState('');

  const bagCount = bag.reduce((sum, item) => sum + item.qty, 0);
  const bagTotal = bag.reduce((sum, item) => sum + item.price * item.qty, 0);

  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [page]);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(''), 1800);
    return () => clearTimeout(t);
  }, [notice]);

  const navigate = (next) => { setMenuOpen(false); setPage(next); };
  const addToBag = (product = selected) => {
    const key = `${product.id}-${size}-${color}`;
    setBag(prev => {
      const found = prev.find(item => item.key === key);
      return found
        ? prev.map(item => item.key === key ? { ...item, qty: item.qty + 1 } : item)
        : [...prev, { ...product, key, qty: 1, selectedSize: size, selectedColor: color }];
    });
    setNotice('ADDED TO YOUR BAG');
  };
  const updateQty = (key, delta) => setBag(prev => prev.map(item => item.key === key ? { ...item, qty: item.qty + delta } : item).filter(item => item.qty > 0));

  const openProduct = (product) => { setSelected(product); setSize('M'); setColor(product.color); navigate('product'); };
  const goDrop = () => { navigate('home'); setEntered(true); setTimeout(() => document.getElementById('drop01')?.scrollIntoView({behavior:'smooth'}), 100); };

  return <div className="site-shell">
    {entered && <header className="site-header">
      <button className="wordmark" onClick={() => navigate('home')}>LIMITED 19</button>
      <div className="header-actions">
        <button className="header-action" onClick={() => navigate('bag')} aria-label="Open bag">
          <ShoppingBag size={21} strokeWidth={1.5}/><span>BAG {bagCount}</span>
        </button>
        <button className="header-action" onClick={() => setMenuOpen(true)} aria-label="Open menu">
          <MenuIcon size={22} strokeWidth={1.5}/><span>MENU</span>
        </button>
      </div>
    </header>}

    {page === 'home' && <>
      {!entered && <section className="entrance">
        <div className="entrance-grain"/>
        <div className="entrance-top"><span>LIMITED 19</span><span>L19 / 001</span></div>
        <div className="entrance-center">
          <p className="eyebrow">PRIVATE ACCESS</p>
          <h1>YOU ARE NOT<br/>SUPPOSED TO<br/>BE HERE.</h1>
          <button className="stay-button" onClick={() => setEntered(true)}>STAY</button>
        </div>
        <div className="entrance-bottom"><span>UNAUTHORIZED ENTRY</span><span>L19 / 2026</span></div>
      </section>}
      {entered && <main className="home-content">
        <section className="reveal-section">
          <p className="eyebrow">LIMITED 19 — AN INDEPENDENT LABEL</p>
          <h1>YOU FOUND WHAT<br/>YOU ARE NOT<br/><em>SUPPOSED</em> TO FIND.</h1>
          <div className="reveal-foot"><span>DROP 01 / 2026</span><span>SCROLL TO DISCOVER ↓</span></div>
        </section>
        <section className="drop-intro" id="drop01">
          <div className="section-meta"><span>LIMITED 19</span><span>DROP 01</span><span>2026</span><span>04 PIECES</span></div>
          <h2>FOUR<br/><span>PIECES.</span></h2>
          <div className="drop-bottom">
            <p>A LIMITED COLLECTION BUILT AROUND FOUR DISTINCT PIECES. NOTHING EXTRA. NOTHING UNNECESSARY.</p>
            <span>LIMITED PRODUCTION<br/>01 — 04</span>
          </div>
          <div className="campaign-image"><img src="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=2200&q=85" alt="Editorial fashion campaign"/><span>L19 / DROP 01 — CAMPAIGN IMAGE</span></div>
        </section>
        <section className="products-section">
          <div className="products-heading"><p className="eyebrow">THE FIRST COLLECTION</p><h2>DROP 01</h2><span>FOUR PIECES. ONE STATEMENT.</span></div>
          <div className="product-grid">
            {products.map((p, i) => <button className="product-card" key={p.id} onClick={() => openProduct(p)}>
              <div className="product-image"><img src={p.image} alt={p.name}/><span>{p.code}</span><i><ArrowUpRight size={20}/></i></div>
              <div className="product-card-info"><span>{p.name}</span><span>LE {p.price.toLocaleString('en-US')}</span></div>
              <small>LIMITED 19 / DROP 01</small>
            </button>)}
          </div>
        </section>
        <section className="closing-statement"><p>NOT MORE.<br/>JUST <em>ENOUGH.</em></p><button className="text-link" onClick={() => navigate('story')}>DISCOVER THE STORY <ArrowUpRight size={16}/></button></section>
      </main>}
    </>}

    {page === 'product' && <main className="product-page">
      <button className="back-link" onClick={() => navigate('home')}><ArrowLeft size={15}/> BACK TO DROP 01</button>
      <div className="product-layout">
        <div className="product-detail-image"><img src={selected.image} alt={selected.name}/><span>{selected.code}</span></div>
        <div className="product-info">
          <p className="eyebrow">{selected.code} / LIMITED 19 — DROP 01</p>
          <h1>{selected.name}</h1><p className="price">LE {selected.price.toLocaleString('en-US')}</p>
          <p className="product-description">{selected.description}</p>
          <div className="option-block"><div className="option-title"><span>COLOR</span><span>{color}</span></div><div className="swatches">{['STONE','BLACK','CHARCOAL'].map(c => <button key={c} className={color===c?'swatch active':'swatch'} onClick={() => setColor(c)} aria-label={c}><i style={{background: c==='STONE'?'#c8c0b3':c==='BLACK'?'#171717':'#555'}}/></button>)}</div></div>
          <div className="option-block"><div className="option-title"><span>SIZE</span><span>{size}</span></div><div className="sizes">{['S','M','L','XL'].map(s => <button key={s} className={size===s?'size active':'size'} onClick={() => setSize(s)}>{s}</button>)}</div></div>
          <button className="add-button" onClick={() => addToBag()}>PLACE IN BAG <ArrowUpRight size={17}/></button>
          <div className="accordions"><details><summary>DETAILS</summary><p>{selected.description} Designed with attention to shape, texture and everyday wear.</p></details><details><summary>SHIPPING</summary><p>Shipping information will be confirmed at launch. This portfolio preview does not process real orders.</p></details><details><summary>SIZE & FIT</summary><p>Available in S, M, L and XL. Use the size selector above to explore the experience.</p></details></div>
        </div>
      </div>
    </main>}

    {page === 'bag' && <main className="bag-page">
      <p className="eyebrow">LIMITED 19 / YOUR SELECTION</p><h1>THE BAG<span> ({bagCount})</span></h1>
      {bag.length === 0 ? <div className="empty-bag"><p>NOTHING HERE. YET.</p><button className="text-link" onClick={goDrop}>DISCOVER DROP 01 <ArrowUpRight size={16}/></button></div> :
      <><div className="bag-items">{bag.map(item => <div className="bag-item" key={item.key}><img src={item.image} alt={item.name}/><div className="bag-item-info"><span>{item.code}</span><h3>{item.name}</h3><p>{item.selectedColor} / SIZE {item.selectedSize}</p><strong>LE {item.price.toLocaleString('en-US')}</strong><div className="quantity"><button onClick={() => updateQty(item.key,-1)}><Minus size={14}/></button><span>{item.qty}</span><button onClick={() => updateQty(item.key,1)}><Plus size={14}/></button></div></div></div>)}</div><div className="bag-total"><span>SUBTOTAL</span><strong>LE {bagTotal.toLocaleString('en-US')}</strong></div><p className="demo-note">PORTFOLIO PREVIEW — CHECKOUT IS DISABLED.</p><button className="add-button" onClick={() => setNotice('CHECKOUT IS A DEMO ONLY')}>CONTINUE <ArrowUpRight size={17}/></button></>}
    </main>}

    {page === 'story' && <main className="story-page">
      <p className="eyebrow">LIMITED 19 / THE STORY</p><h1>NOT MADE<br/>FOR EVERYONE.</h1>
      <div className="story-grid"><article><span>01 / THE IDEA</span><h2>LESS.<br/>BUT BETTER.</h2><p>LIMITED 19 WAS BUILT AROUND A SIMPLE IDEA: CLOTHING DOESN'T NEED TO BE LOUD TO BE REMEMBERED. WE CREATE SMALL, INTENTIONAL COLLECTIONS. EVERY PIECE HAS A PURPOSE.</p></article><article><span>02 / THE RULE</span><h2>LIMITED<br/>MEANS LIMITED.</h2><p>WE DON'T BELIEVE IN ENDLESS DROPS. EACH COLLECTION IS PRODUCED IN LIMITED QUANTITIES. THIS IS ABOUT MAKING EVERY PIECE MATTER.</p></article></div>
      <blockquote>FOUR PIECES.<br/>ONE DROP.<br/>NO EXTRA.</blockquote>
      <div className="story-grid"><article><span>03 / THE APPROACH</span><h2>QUIET<br/>DESIGN.</h2><p>THE SHAPE. THE WEIGHT. THE TEXTURE. THE WAY SOMETHING SITS ON THE BODY. THE GOAL IS SIMPLE: MAKE SOMETHING YOU WANT TO WEAR AGAIN AND AGAIN.</p></article><article><span>04 / THE FUTURE</span><h2>THIS IS<br/>ONLY 01.</h2><p>DROP 01 IS THE BEGINNING. FOUR PIECES. FOUR IDEAS. ONE FIRST STATEMENT. THERE WILL BE MORE. BUT NEVER TOO MUCH.</p></article></div>
      <div className="story-footer"><span>LIMITED 19</span><span>DROP 01 / 2026</span><span>EST. 2026</span></div>
    </main>}

    {page === 'secret' && <main className="secret-page">
      {!secretUnlocked ? <><p className="eyebrow">YOU WEREN'T SUPPOSED TO FIND THIS</p><h1>ACCESS<br/>REQUIRED.</h1><p className="secret-sub">ENTER THE CODE.</p><form onSubmit={e => {e.preventDefault(); if(secretCode.trim().toUpperCase()==='LIMITED19') setSecretUnlocked(true); else setNotice('WRONG CODE.');}}><input value={secretCode} onChange={e=>setSecretCode(e.target.value)} placeholder="CODE" aria-label="Access code"/><button>ENTER →</button></form></> : <><p className="eyebrow">ACCESS GRANTED</p><h1>YOU FOUND<br/>THE OTHER SIDE.</h1><p className="secret-sub">THIS SPACE WAS NEVER MEANT TO BE PUBLIC.<br/><br/>LIMITED 19 / DROP 01</p><button className="text-link" onClick={goDrop}>ENTER DROP 01 →</button></>}</main>}

    <footer className="site-footer"><span>LIMITED 19 © 2026</span><span>FOUR PIECES. ONE DROP.</span><button onClick={() => window.scrollTo({top:0,behavior:'smooth'})}>BACK TO TOP ↑</button></footer>

    {menuOpen && <div className="menu-overlay"><div className="menu-top"><span>LIMITED 19</span><button onClick={() => setMenuOpen(false)}><X size={25}/> CLOSE</button></div><nav><button onClick={goDrop}>DROP 01</button><button onClick={() => navigate('story')}>STORY</button><button onClick={() => navigate('secret')}>SECRET</button><button onClick={() => navigate('bag')}>BAG ({bagCount})</button></nav><div className="menu-bottom"><span>PRIVATE ACCESS</span><span>L19 / 2026</span></div></div>}

    {notice && <div className="toast">{notice}</div>}
  </div>;
}

export default App;