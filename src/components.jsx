import { useEffect, useRef, useState } from 'react';
import { measurements } from './data.js';
import { evaluateFit, money, recommendSize } from './fit.js';

const paths = {
  search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></>,
  heart: <path d="M20.8 8.8c0 4.5-4.7 8.4-8.8 11.2-4.1-2.8-8.8-6.7-8.8-11.2A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 8.8 2.8Z" />,
  bag: <><path d="M5 8.5h14l1 12H4l1-12Z" /><path d="M8.5 9V6a3.5 3.5 0 0 1 7 0v3" /></>,
  left: <path d="m15 5-7 7 7 7" />,
  right: <path d="m9 5 7 7-7 7" />,
  arrow: <><path d="M4 12h15" /><path d="m14 7 5 5-5 5" /></>,
  close: <><path d="m6 6 12 12" /><path d="M18 6 6 18" /></>,
  plus: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
  minus: <path d="M5 12h14" />,
  ruler: <><path d="m3 16 13-13 5 5L8 21 3 16Z" /><path d="m12 7 2 2m-5 1 2 2m-5 1 2 2" /></>,
  check: <path d="m4 12 5 5L20 6" />
};

export function Icon({ name, filled = false, size = 22 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'}
    stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {paths[name]}
  </svg>;
}

export const imagePath = name => import.meta.env.BASE_URL + 'images/' + name + '.webp';

export function Dialog({ children, onClose, titleId, drawer = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    const previous = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, []);
  return <dialog ref={ref} className={'dialog' + (drawer ? ' drawer' : '')} aria-labelledby={titleId}
    onCancel={event => { event.preventDefault(); onClose(); }}
    onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="dialog-inner">
      <button className="dialog-close icon-button" onClick={onClose} aria-label="닫기"><Icon name="close" /></button>
      {children}
    </div>
  </dialog>;
}

export function ProductCard({ product, saved, onSave, onOpen, priority }) {
  return <article className="product-card">
    <div className="product-image-wrap">
      <button className="product-image-button" onClick={() => onOpen(product.id)} aria-label={product.name + ' 상세 보기'}>
        <img src={imagePath(product.image)} alt={product.name + ' · ' + product.color}
          loading={priority ? 'eager' : 'lazy'} />
      </button>
      {product.badge && <span className="product-badge">{product.badge}</span>}
      <button className={'save-button icon-button' + (saved ? ' is-saved' : '')} onClick={() => onSave(product.id)}
        aria-label={product.name + (saved ? ' 찜 해제' : ' 찜하기')} aria-pressed={saved}>
        <Icon name="heart" filled={saved} size={20} />
      </button>
    </div>
    <div className="product-info">
      <p className="product-brand">SCOPE EDIT <span> / </span> {product.category}</p>
      <button className="product-name" onClick={() => onOpen(product.id)}>{product.name}</button>
      <p className="product-price">{money(product.price)}</p>
      <p className="product-color">{product.color}</p>
    </div>
  </article>;
}

export function ProductDialog({ product, saved, onSave, onAdd, onClose }) {
  const metric = measurements[product.metric];
  const [reference, setReference] = useState(metric ? String(metric.initial) : '');
  const [size, setSize] = useState(() => recommendSize(product, metric?.initial));
  const numericReference = reference.trim() === '' ? NaN : Number(reference);
  const fit = evaluateFit(product, size, numericReference);
  const selected = product.sizes.find(option => option.label === size);
  const validReference = fit.level !== 'invalid';
  const difference = fit.difference;
  return <Dialog onClose={onClose} titleId="product-dialog-title">
    <div className="product-dialog">
      <div className="dialog-photo"><img src={imagePath(product.image)} alt={product.name} /></div>
      <div className="dialog-content">
        <p className="eyebrow">SCOPE EDIT / {product.category}</p>
        <h2 id="product-dialog-title">{product.name}</h2>
        <p className="dialog-price">{money(product.price)}</p>
        <p className="description">{product.description}</p>
        <div className="dialog-divider" />
        <p className="field-title">사이즈 선택</p>
        <div className="size-options" role="group" aria-label="사이즈">
          {product.sizes.map(option => <button key={option.label} className={size === option.label ? 'selected' : ''}
            aria-pressed={size === option.label} onClick={() => setSize(option.label)}>{option.label}</button>)}
        </div>
        {metric ? <div className="fit-box">
          <div className="fit-heading"><Icon name="ruler" size={19} /><strong>핏 비교</strong></div>
          <label htmlFor="reference">기준 {metric.label} ({metric.unit})</label>
          <div className="fit-input-row">
            <input id="reference" type="number" min={metric.min} max={metric.max} step={metric.step}
              value={reference} onChange={event => setReference(event.target.value)} />
            <button className="fit-recommend" disabled={!validReference}
              onClick={() => setSize(recommendSize(product, numericReference))}>가까운 사이즈 선택</button>
          </div>
          <p className={'fit-result ' + fit.level}>
            {fit.label}{validReference && <> · 선택 치수 {selected.measure}{metric.unit}
              {difference !== 0 && <> · 기준보다 {Math.abs(difference)}{metric.unit} {difference > 0 ? '큼' : '작음'}</>}</>}
          </p>
          <p className="fit-help">{product.fitNote}</p>
        </div> : <div className="fit-box"><strong>원 사이즈</strong><p className="fit-help">{product.fitNote}</p></div>}
        <div className="dialog-actions">
          <button className="primary-button" onClick={() => onAdd(product.id, size)}><Icon name="bag" size={19} /> 쇼핑백 담기</button>
          <button className={'outline-button' + (saved ? ' is-saved' : '')} onClick={() => onSave(product.id)}
            aria-label={saved ? '찜 해제' : '찜하기'} aria-pressed={saved}><Icon name="heart" filled={saved} /></button>
        </div>
      </div>
    </div>
  </Dialog>;
}

export function GuideDialog({ onClose }) {
  return <Dialog onClose={onClose} titleId="guide-title">
    <div className="guide-content">
      <p className="eyebrow">FIT NOTES</p>
      <h2 id="guide-title">핏 비교 가이드</h2>
      <p className="description">평소 편하게 입는 옷이나 발 길이를 기준으로 상품 치수와 비교하세요.</p>
      <ol className="guide-steps">
        <li><strong>기준 치수 확인</strong><span>상의와 하의는 잘 맞는 옷의 둘레를 재고, 신발은 발 길이를 입력합니다.</span></li>
        <li><strong>사이즈 비교</strong><span>선택한 상품 치수와 기준값의 차이를 확인합니다.</span></li>
        <li><strong>핏 메모 확인</strong><span>레이어링, 발볼 등 상품별 참고 사항을 함께 살펴보세요.</span></li>
      </ol>
      <p className="fit-help">치수 차이를 보여주는 데모이며 실제 반품 확률을 예측하지 않습니다.</p>
      <button className="primary-button" onClick={onClose}>확인</button>
    </div>
  </Dialog>;
}

export function CartDialog({ lines, products, total, onClose, onQuantity, onRemove, onShop }) {
  const [preview, setPreview] = useState(false);
  return <Dialog onClose={onClose} titleId="cart-title" drawer>
    <div className="cart-content">
      <p className="eyebrow">YOUR BAG</p>
      <h2 id="cart-title">{preview ? '주문서 미리보기' : '쇼핑백'}</h2>
      {!lines.length ? <div className="empty-cart">
        <Icon name="bag" size={32} /><p>쇼핑백이 비어 있습니다.</p>
        <button className="primary-button" onClick={onShop}>상품 둘러보기</button>
      </div> : <>
        <div className="cart-lines">
          {lines.map(line => {
            const product = products.find(item => item.id === line.id);
            return <div className="cart-line" key={line.id + ':' + line.size}>
              <img src={imagePath(product.image)} alt="" />
              <div>
                <strong>{product.name}</strong>
                <p>{line.size} · {money(product.price * line.quantity)}</p>
                {!preview && <div className="quantity-control">
                  <button onClick={() => onQuantity(line, line.quantity - 1)} aria-label="수량 줄이기"><Icon name="minus" size={15} /></button>
                  <span>{line.quantity}</span>
                  <button disabled={line.quantity >= 9} onClick={() => onQuantity(line, line.quantity + 1)} aria-label="수량 늘리기"><Icon name="plus" size={15} /></button>
                  <button className="remove-line" onClick={() => onRemove(line)}>삭제</button>
                </div>}
                {preview && <p>수량 {line.quantity}개</p>}
              </div>
            </div>;
          })}
        </div>
        <div className="cart-total"><span>상품 합계</span><strong>{money(total)}</strong></div>
        {preview ? <>
          <p className="fit-help">데모 주문서입니다. 실제 결제나 주문 접수는 진행되지 않습니다.</p>
          <button className="primary-button" onClick={() => setPreview(false)}>쇼핑백으로 돌아가기</button>
        </> : <button className="primary-button" onClick={() => setPreview(true)}>주문서 미리보기</button>}
      </>}
    </div>
  </Dialog>;
}
