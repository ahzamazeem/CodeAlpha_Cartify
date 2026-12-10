const test = require('node:test');
const assert = require('node:assert/strict');
const { createOrderService } = require('../Services/OrderService');

const fixture = () => {
  const products = new Map([
    ['a', { stock: 5, restockedOrders: [] }],
    ['b', { stock: 10, restockedOrders: [] }],
  ]);
  const updates = [];
  let failProduct;
  let failOrder = false;
  const ProductModel = {
    async updateOne(filter, update) {
      await new Promise((resolve) => setImmediate(resolve));
      if (failProduct === filter._id) { failProduct = undefined; throw new Error('Temporary database interruption'); }
      const product = products.get(filter._id);
      if (!product || product.restockedOrders.includes(filter.restockedOrders.$ne)) return { modifiedCount: 0 };
      product.stock += update.$inc.stock;
      product.restockedOrders.push(update.$addToSet.restockedOrders);
      return { modifiedCount: 1 };
    },
  };
  const OrderModel = {
    async updateOne(filter, update) {
      if (failOrder) { failOrder = false; throw new Error('Order save interrupted'); }
      updates.push({ filter, update });
    },
  };
  const order = () => ({
    _id: 'order', user: 'user', orderStatus: 'Cancelled', stockReserved: true,
    stockRestocked: false, cartCleared: false,
    orderItems: [{ product: 'a', quantity: 2 }, { product: 'a', quantity: 1 }, { product: 'b', quantity: 4 }],
  });
  const cartCalls = [];
  const carts = { async removePurchased(...args) { cartCalls.push(args); } };
  return {
    service: createOrderService(OrderModel, ProductModel, carts), products, updates, order, cartCalls,
    failProduct(id) { failProduct = id; }, failOrder() { failOrder = true; },
  };
};

test('concurrent cancellation attempts restock each product exactly once', async () => {
  const { service, products, order } = fixture();
  await Promise.all(Array.from({ length: 6 }, () => service.finishCancellation(order())));
  assert.equal(products.get('a').stock, 8);
  assert.equal(products.get('b').stock, 14);
  assert.deepEqual(products.get('a').restockedOrders, ['order']);
});

test('retry resumes after a partial restock without repeating completed increments', async () => {
  const f = fixture();
  f.failProduct('b');
  await assert.rejects(f.service.finishCancellation(f.order()), /interruption/);
  assert.equal(f.products.get('a').stock, 8);
  assert.equal(f.updates.length, 0);
  await f.service.finishCancellation(f.order());
  assert.equal(f.products.get('a').stock, 8);
  assert.equal(f.products.get('b').stock, 14);
  assert.equal(f.updates[0].update.$set.stockRestocked, true);
});

test('retry after stock succeeded but order flag failed does not restock twice', async () => {
  const f = fixture();
  f.failOrder();
  await assert.rejects(f.service.finishCancellation(f.order()), /interrupted/);
  await f.service.finishCancellation(f.order());
  assert.equal(f.products.get('a').stock, 8);
  assert.equal(f.products.get('b').stock, 14);
});

test('orders without a reservation never manufacture stock during cancellation', async () => {
  const { service, products, order } = fixture();
  await service.finishCancellation({ ...order(), stockReserved: false });
  assert.equal(products.get('a').stock, 5);
  assert.equal(products.get('b').stock, 10);
});

test('successful checkout cleanup is marked only after removing purchased quantities', async () => {
  const { service, order, updates, cartCalls } = fixture();
  const document = order();
  await service.clearPurchasedCart(document);
  await service.clearPurchasedCart(document);
  assert.equal(cartCalls.length, 1);
  assert.deepEqual(cartCalls[0], ['user', 'order', document.orderItems]);
  assert.equal(updates[0].update.$set.cartCleared, true);
});
