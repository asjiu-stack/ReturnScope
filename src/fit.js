import { measurements, products } from './data.js';

export function evaluateFit(product, sizeLabel, reference) {
  const size = product.sizes.find(option => option.label === sizeLabel);
  const metric = measurements[product.metric];
  if (!size) throw new RangeError('상품에 없는 사이즈입니다.');
  if (!metric) return { level: 'none', label: '사이즈 비교 없음', difference: 0 };
  if (!Number.isFinite(reference) || reference < metric.min || reference > metric.max) {
    return { level: 'invalid', label: '기준 치수를 확인하세요', difference: 0 };
  }
  const difference = Math.round((size.measure - reference) * 10) / 10;
  const absolute = Math.abs(difference);
  const level = absolute <= metric.tolerance ? 'close' : absolute <= metric.tolerance * 2 ? 'check' : 'far';
  const label = { close: '기준과 가까움', check: '치수 확인 권장', far: '치수 차이 큼' }[level];
  return { level, label, difference };
}

export function recommendSize(product, reference) {
  if (!product.metric || !Number.isFinite(reference)) return product.sizes[0].label;
  return [...product.sizes].sort((a, b) =>
    Math.abs(a.measure - reference) - Math.abs(b.measure - reference)
  )[0].label;
}

export const money = value => '₩' + value.toLocaleString('ko-KR');

export function cartReducer(state, action) {
  const product = products.find(p => p.id === action.id);
  if (action.type === 'clear') return [];
  if (!product || !product.sizes.some(size => size.label === action.size)) return state;
  const matches = line => line.id === action.id && line.size === action.size;
  if (action.type === 'add') {
    if (state.some(matches)) return state.map(line =>
      matches(line) ? { ...line, quantity: Math.min(9, line.quantity + 1) } : line);
    return [...state, { id: action.id, size: action.size, quantity: 1 }];
  }
  if (action.type === 'remove') return state.filter(line => !matches(line));
  if (action.type === 'quantity') {
    if (!Number.isInteger(action.quantity)) return state;
    if (action.quantity < 1) return state.filter(line => !matches(line));
    return state.map(line => matches(line) ? { ...line, quantity: Math.min(9, action.quantity) } : line);
  }
  return state;
}

export function cartTotal(lines) {
  return lines.reduce((sum, line) => sum + (products.find(p => p.id === line.id)?.price || 0) * line.quantity, 0);
}
