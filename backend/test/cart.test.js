const test = require('node:test');
const assert = require('node:assert/strict');
const { createCartService } = require('../Services/CartService');
const Cart = require('../Models/Cart');

const clone = (value) => structuredClone(value);
const tick = () => new Promise((resolve) => setImmediate(resolve));
const query = (read) => ({
  select() { return this; },
  populate() { return this; },
  async lean() { const snapshot = clone(read()); await tick(); return snapshot; },
});

const fixture = () => {
  const records = new Map();
  const products = new Map([
    ['a', { _id: 'a', name: 'Everyday tote', price: 100, images: ['tote.jpg'], stock: 20 }],
    ['b', { _id: 'b', name: 'Ceramic cup', price: 50, images: ['cup.jpg'], stock: 10 }],
  ]);
  const CartModel = {
    findOne({ user }) { return query(() => records.get(user) || null); },
    async updateOne(filter, update, options = {}) {
      await tick();
      if (options.upsert) {
        if (!records.has(filter.user)) records.set(filter.user, { _id: filter.user, ...clone(update.$setOnInsert), processedOrders: [] });
        return { modifiedCount: 0 };
      }
      const cart = records.get(filter._id);
      if (!cart || cart.__v !== filter.__v) return { modifiedCount: 0 };
      Object.assign(cart, clone(update.$set));
      cart.__v += update.$inc.__v;
      if (update.$addToSet && !cart.processedOrders.includes(update.$addToSet.processedOrders)) {
        cart.processedOrders.push(update.$addToSet.processedOrders);
      }
      return { modifiedCount: 1 };
    },
  };
  const ProductModel = {
    find({ _id }) { return query(() => _id.$in.map((id) => products.get(id)).filter(Boolean)); },
    findById(id) { return query(() => products.get(id) || null); },
  };
  return { service: createCartService(CartModel, ProductModel), records, products };
};

test('one cart per user is enforced by the database schema', () => {
  assert.ok(Cart.schema.indexes().some(([keys, options]) => keys.user === 1 && options.unique));
});

test('concurrent first additions preserve both items in one cart with full metadata', async () => {
  const { service, records } = fixture();
  await Promise.all([service.add('user', 'a', 2), service.add('user', 'b', 3)]);
  const cart = await service.get('user');
  assert.equal(records.size, 1);
  assert.equal(cart.items.length, 2);
  assert.equal(cart.totalPrice, 350);
  assert.equal(cart.items.find((item) => item.product._id === 'a').product.name, 'Everyday tote');
  assert.equal(cart.items.find((item) => item.product._id === 'b').product.stock, 10);
  assert.equal(cart.processedOrders, undefined);
});

test('competing additions cannot lose quantities or exceed the checked stock', async () => {
  const { service, products } = fixture();
  products.get('a').stock = 3;
  const results = await Promise.allSettled([service.add('user', 'a', 2), service.add('user', 'a', 2)]);
  assert.equal(results.filter((result) => result.status === 'fulfilled').length, 1);
  assert.equal(results.find((result) => result.status === 'rejected').reason.status, 400);
  assert.equal((await service.get('user')).items[0].quantity, 2);
});

test('reads use current prices and recover gracefully from deleted products', async () => {
  const { service, products } = fixture();
  await service.add('user', 'a', 2);
  await service.add('user', 'b', 1);
  products.get('a').price = 150;
  products.delete('b');
  const cart = await service.get('user');
  assert.equal(cart.totalPrice, 300);
  assert.equal(cart.items.length, 1);
  assert.equal((await service.remove('user', 'b')).items.length, 1);
  assert.deepEqual((await service.clear('user')).items, []);
});

test('checkout removes purchased quantities once while preserving concurrent additions', async () => {
  const { service } = fixture();
  await service.add('user', 'a', 3);
  await Promise.all([
    service.removePurchased('user', 'order', [{ product: 'a', quantity: 2 }]),
    service.add('user', 'a', 1),
    service.add('user', 'b', 1),
  ]);
  await service.removePurchased('user', 'order', [{ product: 'a', quantity: 2 }]);
  const cart = await service.get('user');
  assert.equal(cart.items.find((item) => item.product._id === 'a').quantity, 2);
  assert.equal(cart.items.find((item) => item.product._id === 'b').quantity, 1);
  assert.equal(cart.totalPrice, 250);
});

test('remove and add on different products do not overwrite each other', async () => {
  const { service } = fixture();
  await service.add('user', 'a', 1);
  await Promise.all([service.remove('user', 'a'), service.add('user', 'b', 1)]);
  const cart = await service.get('user');
  assert.equal(cart.items.length, 1);
  assert.equal(cart.items[0].product._id, 'b');
});
