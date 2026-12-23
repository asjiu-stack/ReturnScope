import test from 'node:test';
import assert from 'node:assert/strict';
import { categories, measurements, products } from '../src/data.js';
import { cartReducer, cartTotal, evaluateFit, money, recommendSize } from '../src/fit.js';

const jacket = products.find(product => product.id === 'blouson');

test('상품 데이터의 ID, 분류, 사이즈와 치수가 유효하다', () => {
  assert.equal(new Set(products.map(product => product.id)).size, products.length);
  for (const product of products) {
    assert.ok(categories.includes(product.category));
    assert.ok(product.price > 0);
    assert.ok(product.sizes.length > 0);
    assert.equal(new Set(product.sizes.map(size => size.label)).size, product.sizes.length);
    if (product.metric) {
      assert.ok(measurements[product.metric]);
      assert.ok(product.sizes.every(size => Number.isFinite(size.measure)));
    }
  }
});

test('치수 차이는 방향과 허용 범위에 따라 분류된다', () => {
  assert.deepEqual(evaluateFit(jacket, 'M', 104), {
    level: 'close', label: '기준과 가까움', difference: 2
  });
  assert.equal(evaluateFit(jacket, 'M', 102).level, 'close');
  assert.equal(evaluateFit(jacket, 'M', 98).level, 'check');
  assert.equal(evaluateFit(jacket, 'XL', 100).level, 'far');
  assert.equal(evaluateFit(jacket, 'S', 104).difference, -4);
});

test('범위를 벗어나거나 숫자가 아닌 기준값은 표시한다', () => {
  for (const value of [NaN, Infinity, 0, 151]) {
    assert.equal(evaluateFit(jacket, 'M', value).level, 'invalid');
  }
  assert.throws(() => evaluateFit(jacket, 'XXL', 104), RangeError);
});

test('가장 가까운 사이즈를 선택하고 원 사이즈 상품을 처리한다', () => {
  assert.equal(recommendSize(jacket, 111), 'L');
  assert.equal(recommendSize(jacket, 103), 'S');
  const bag = products.find(product => product.id === 'bag');
  assert.equal(recommendSize(bag, NaN), 'ONE');
  assert.equal(evaluateFit(bag, 'ONE', NaN).level, 'none');
});

test('쇼핑백 추가, 수량 변경, 삭제와 합계를 처리한다', () => {
  const item = { id: 'blouson', size: 'M' };
  let cart = cartReducer([], { type: 'add', ...item });
  cart = cartReducer(cart, { type: 'add', ...item });
  assert.equal(cart[0].quantity, 2);
  assert.equal(cartTotal(cart), 178000);
  cart = cartReducer(cart, { type: 'quantity', ...item, quantity: 3 });
  assert.equal(cartTotal(cart), 267000);
  assert.deepEqual(cartReducer(cart, { type: 'remove', ...item }), []);
  assert.deepEqual(cartReducer(cart, { type: 'quantity', ...item, quantity: 0 }), []);
});

test('잘못된 상품과 수량을 무시하고 최대 수량을 제한한다', () => {
  const cart = [{ id: 'blouson', size: 'M', quantity: 9 }];
  assert.deepEqual(cartReducer(cart, { type: 'add', id: 'unknown', size: 'M' }), cart);
  assert.deepEqual(cartReducer(cart, { type: 'add', id: 'blouson', size: 'XXL' }), cart);
  assert.deepEqual(cartReducer(cart, { type: 'add', id: 'blouson', size: 'M' }), cart);
  assert.deepEqual(cartReducer(cart, { type: 'quantity', id: 'blouson', size: 'M', quantity: 1.5 }), cart);
  assert.deepEqual(cartReducer(cart, { type: 'clear' }), []);
});

test('가격은 한국 원화 형식으로 표시한다', () => {
  assert.equal(money(89000), '₩89,000');
});
