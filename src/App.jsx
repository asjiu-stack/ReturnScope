import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { categories, edits, products } from './data.js';
import { cartReducer, cartTotal } from './fit.js';
import { CartDialog, GuideDialog, Icon, imagePath, ProductCard, ProductDialog } from './components.jsx';

function stored(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : fallback;
  } catch { return fallback; }
}
function persist(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* 저장소를 사용할 수 없는 환경 */ }
}
function initialCart() {
  return stored('returnscope-cart', []).reduce((lines, line) => {
    const product = products.find(p => p.id === line?.id);
    if (!product?.sizes.some(s => s.label === line.size) || !Number.isInteger(line.quantity) || line.quantity < 1) return lines;
    const added = cartReducer(lines, { type: 'add', id: line.id, size: line.size });
    return cartReducer(added, { type: 'quantity', id: line.id, size: line.size, quantity: Math.min(9, line.quantity) });
  }, []);
}
function scrollToCatalog(ref) {
  requestAnimationFrame(() => ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
}

function Hero({ onBrowse, onGuide }) {
  const [index, setIndex] = useState(0);
  const edit = edits[index];
  const move = step => setIndex(i => (i + step + edits.length) % edits.length);
  return <section className="hero" style={{ backgroundColor: edit.color }} aria-label="에디토리얼 컬렉션">
    <div className="hero-copy">
      <div className="hero-main" aria-live="polite">
        <p className="hero-kicker"><span></span>{edit.eyebrow}</p>
        <h1>{edit.title.map(line => <span key={line}>{line}</span>)}</h1>
        <p className="hero-description">{edit.description}</p>
        <div className="hero-actions">
          <button className="dark-button" onClick={() => onBrowse(edit.category)}>컬렉션 보기 <Icon name="arrow" size={18} /></button>
          <button className="guide-link" onClick={onGuide}>핏 가이드</button>
        </div>
      </div>
      <div className="hero-controls">
        <div className="slide-count"><strong>{String(index + 1).padStart(2, '0')}</strong><span></span>{String(edits.length).padStart(2, '0')}</div>
        <div className="slide-arrows">
          <button onClick={() => move(-1)} aria-label="이전 컬렉션"><Icon name="left" size={17} /></button>
          <button onClick={() => move(1)} aria-label="다음 컬렉션"><Icon name="right" size={17} /></button>
        </div>
      </div>
    </div>
    <div className="hero-image">
      <img src={imagePath(edit.image)} alt={edit.alt} style={{ objectPosition: edit.position }} fetchPriority="high" />
      <span className="image-caption">{edit.caption}</span>
    </div>
  </section>;
}

export default function App() {
  const [category, setCategory] = useState('전체');
  const [view, setView] = useState('shop');
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [sort, setSort] = useState('featured');
  const [saved, setSaved] = useState(() => stored('returnscope-saved', []).filter(id => products.some(p => p.id === id)));
  const [cart, dispatch] = useReducer(cartReducer, undefined, initialCart);
  const [overlay, setOverlay] = useState(null);
  const [notice, setNotice] = useState('');
  const catalog = useRef(null);

  useEffect(() => { persist('returnscope-saved', saved); }, [saved]);
  useEffect(() => { persist('returnscope-cart', cart); }, [cart]);
  useEffect(() => {
    if (!notice) return;
    const timeout = setTimeout(() => setNotice(''), 2200);
    return () => clearTimeout(timeout);
  }, [notice]);

  const visible = useMemo(() => {
    const keyword = query.trim().toLocaleLowerCase('ko-KR');
    const list = products.filter(p =>
      (view !== 'saved' || saved.includes(p.id)) &&
      (category === '전체' || p.category === category) &&
      (!keyword || [p.name, p.category, p.color].join(' ').toLocaleLowerCase('ko-KR').includes(keyword))
    );
    if (sort === 'low') list.sort((a, b) => a.price - b.price);
    if (sort === 'high') list.sort((a, b) => b.price - a.price);
    return list;
  }, [category, view, query, saved, sort]);
  const cartCount = cart.reduce((sum, line) => sum + line.quantity, 0);
  const activeProduct = overlay?.type === 'product' ? products.find(p => p.id === overlay.id) : null;

  function browse(next = '전체') {
    setView('shop'); setCategory(next); setQuery(''); setSearchOpen(false); setOverlay(null);
    scrollToCatalog(catalog);
  }
  function home() {
    setView('shop'); setCategory('전체'); setQuery(''); setSearchOpen(false); setSort('featured'); setOverlay(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function showSaved() {
    setView('saved'); setCategory('전체'); setQuery(''); setSearchOpen(false); setSort('featured');
    scrollToCatalog(catalog);
  }
  function toggleSaved(id) {
    const exists = saved.includes(id);
    setSaved(list => exists ? list.filter(item => item !== id) : [...list, id]);
    setNotice(exists ? '찜 목록에서 해제했습니다.' : '찜 목록에 저장했습니다.');
  }
  function changeQuery(value) {
    setQuery(value); setView('shop'); setCategory('전체');
  }
  function addToCart(id, size) {
    dispatch({ type: 'add', id, size });
    setOverlay({ type: 'cart' });
  }
  const close = () => setOverlay(null);
  return <>
    <a className="skip-link" href="#catalog">상품 목록으로 이동</a>
    <div className="announcement"><span>RETURN SCOPE SELECT</span><i></i> 취향과 핏을 함께 고르는 셀렉트 숍</div>
    <header className="site-header">
      <div className="header-inner page-width">
        <button className="wordmark" onClick={home} aria-label="ReturnScope 홈">ReturnScope<span>.</span></button>
        <nav className="main-nav" aria-label="상품 카테고리">
          {categories.map((item, index) => <button key={item} onClick={() => browse(item)}
            className={view === 'shop' && category === item && !query ? 'active' : ''}
            aria-current={view === 'shop' && category === item && !query ? 'page' : undefined}>
            {index === 0 ? 'New In' : item}
          </button>)}
        </nav>
        <div className="header-actions">
          <button className="icon-button" onClick={() => {
            if (searchOpen) { setSearchOpen(false); setQuery(''); }
            else setSearchOpen(true);
          }} aria-label="상품 검색" aria-expanded={searchOpen}><Icon name="search" /></button>
          <button className={'icon-button' + (view === 'saved' ? ' is-saved' : '')} onClick={showSaved}
            aria-label="찜 목록"><Icon name="heart" filled={view === 'saved'} /></button>
          <button className="icon-button bag-button" onClick={() => setOverlay({ type: 'cart' })}
            aria-label={'쇼핑백 ' + cartCount + '개'}><Icon name="bag" />
            {cartCount > 0 && <span className="bag-count">{cartCount}</span>}
          </button>
        </div>
      </div>
      {searchOpen && <form className="search-bar" onSubmit={event => {
        event.preventDefault(); scrollToCatalog(catalog);
      }}>
        <div className="page-width search-inner">
          <Icon name="search" />
          <input autoFocus type="search" placeholder="상품명, 카테고리, 컬러 검색" value={query}
            onChange={event => changeQuery(event.target.value)} aria-label="상품 검색어" />
          <button type="button" className="icon-button" aria-label="검색 닫기" onClick={() => {
            setSearchOpen(false); setQuery('');
          }}><Icon name="close" /></button>
        </div>
      </form>}
    </header>

    <main className="page-width">
      {view === 'shop' && category === '전체' && !query && <Hero onBrowse={browse} onGuide={() => setOverlay({ type: 'guide' })} />}
      <section id="catalog" ref={catalog} className="catalog" aria-labelledby="catalog-title">
        <div className="catalog-heading">
          <div>
            <p className="eyebrow">{view === 'saved' ? 'YOUR SELECTION' : 'CURATED COLLECTION'}</p>
            <h2 id="catalog-title">{view === 'saved' ? '찜한 상품' : query ? '검색 결과' : category === '전체' ? 'Shop the Edit' : category}</h2>
            <p className="catalog-sub">{view === 'saved' ? '저장한 상품을 한곳에서 살펴보세요.' : '지금 살펴볼 만한 데일리 셀렉션'}</p>
          </div>
          <label className="sort-label">
            <span className="sr-only">상품 정렬</span>
            <select value={sort} onChange={event => setSort(event.target.value)}>
              <option value="featured">추천순</option>
              <option value="low">낮은 가격순</option>
              <option value="high">높은 가격순</option>
            </select>
          </label>
        </div>
        {view === 'shop' && <div className="category-row" aria-label="카테고리 필터">
          {categories.map(item => <button key={item} className={category === item ? 'selected' : ''}
            aria-pressed={category === item} onClick={() => { setCategory(item); setQuery(''); }}>
            {item}
          </button>)}
          <span className="result-count">{visible.length}개 상품</span>
        </div>}
        {visible.length ? <div className="product-grid">
          {visible.map((product, index) => <ProductCard key={product.id} product={product} priority={index < 4}
            saved={saved.includes(product.id)} onSave={toggleSaved} onOpen={id => setOverlay({ type: 'product', id })} />)}
        </div> : <div className="empty-state">
          <p>{view === 'saved' ? '아직 찜한 상품이 없습니다.' : '조건에 맞는 상품이 없습니다.'}</p>
          <button className="outline-button" onClick={home}>전체 상품 보기</button>
        </div>}
      </section>
    </main>
    <footer className="site-footer"><div className="page-width">
      <strong>ReturnScope.</strong><p>상품과 치수는 시연용 예시입니다. 실제 주문이나 결제는 진행되지 않습니다.</p>
    </div></footer>

    {activeProduct && <ProductDialog key={activeProduct.id} product={activeProduct}
      saved={saved.includes(activeProduct.id)} onSave={toggleSaved} onAdd={addToCart} onClose={close} />}
    {overlay?.type === 'guide' && <GuideDialog onClose={close} />}
    {overlay?.type === 'cart' && <CartDialog lines={cart} products={products} total={cartTotal(cart)} onClose={close}
      onQuantity={(line, quantity) => dispatch({ type: 'quantity', ...line, quantity })}
      onRemove={line => dispatch({ type: 'remove', ...line })} onShop={() => browse('전체')} />}
    <div className="toast" role="status" aria-live="polite">{notice}</div>
  </>;
}
