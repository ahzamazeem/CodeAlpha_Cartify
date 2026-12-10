const test = require('node:test');
const assert = require('node:assert/strict');
const Product = require('../Models/Product');
const Category = require('../Models/Category');
const { createProduct, getProductById, updateProduct } = require('../Controllers/ProductController');
const { createCategory } = require('../Controllers/CategoryController');

const categoryId = '507f1f77bcf86cd799439011';
const productId = '507f1f77bcf86cd799439012';
const body = (extra = {}) => ({ name: 'Everyday cup', description: 'A ceramic cup.', price: 100, stock: 5, category: categoryId, ...extra });
const response = () => ({
  statusCode: 200,
  status(code) { this.statusCode = code; return this; },
  json(value) { this.body = value; return this; },
});
const validCategory = (t) => t.mock.method(Category, 'exists', async () => ({ _id: categoryId }));
const validatedSave = (t) => t.mock.method(Product.prototype, 'save', async function () {
  await this.validate();
  return this;
});

test('catalogue accepts a free, out-of-stock product without changing false or zero values', async (t) => {
  validCategory(t);
  validatedSave(t);
  const res = response();
  await createProduct({ body: body({ price: 0, stock: 0, isFeatured: false }) }, res);
  assert.equal(res.statusCode, 201);
  assert.equal(res.body.data.price, 0);
  assert.equal(res.body.data.stock, 0);
  assert.equal(res.body.data.isFeatured, false);
});

test('a stale category selection cannot create a product in a missing category', async (t) => {
  t.mock.method(Category, 'exists', async () => null);
  t.mock.method(Product.prototype, 'save', () => assert.fail('Must not save an orphaned product'));
  const res = response();
  await createProduct({ body: body() }, res);
  assert.equal(res.statusCode, 400);
  assert.match(res.body.message, /category no longer exists/);
});

test('editing a product rejects a missing category before mutating its fields', async (t) => {
  const product = new Product(body({ slug: 'everyday-cup' }));
  t.mock.method(Product, 'findById', async () => product);
  t.mock.method(Category, 'exists', async () => null);
  const res = response();
  await updateProduct({ params: { id: productId }, body: { category: categoryId, name: 'Renamed' } }, res);
  assert.equal(res.statusCode, 400);
  assert.equal(product.name, 'Everyday cup');
});

test('stock is a nonnegative whole number and invalid quantities return a client error', async (t) => {
  validCategory(t);
  validatedSave(t);
  for (const stock of [-1, 1.5, Number.MAX_SAFE_INTEGER + 1, Infinity]) {
    const res = response();
    await createProduct({ body: body({ stock }) }, res);
    assert.equal(res.statusCode, 400, `stock ${stock} must be rejected`);
  }
});

test('prices cannot store infinity or a negative amount', async (t) => {
  validCategory(t);
  validatedSave(t);
  for (const extra of [{ price: Infinity }, { price: -1 }, { compareAtPrice: Infinity }]) {
    const res = response();
    await createProduct({ body: body(extra) }, res);
    assert.equal(res.statusCode, 400);
  }
});

test('malformed product links return 400 without querying the database', async (t) => {
  t.mock.method(Product, 'findById', () => assert.fail('Invalid identifier must not be queried'));
  const res = response();
  await getProductById({ params: { id: 'missing-product' } }, res);
  assert.equal(res.statusCode, 400);
});

test('duplicate catalogue slugs return an actionable conflict', async (t) => {
  validCategory(t);
  t.mock.method(Product.prototype, 'save', async () => { throw Object.assign(new Error('duplicate key'), { code: 11000 }); });
  const res = response();
  await createProduct({ body: body() }, res);
  assert.equal(res.statusCode, 409);
  assert.match(res.body.message, /already in use/);
});

test('blank and malformed catalogue names return 400', async () => {
  for (const name of ['', '   ', 123, {}]) {
    for (const create of [createProduct, createCategory]) {
      const res = response();
      await create({ body: body({ name }) }, res);
      assert.equal(res.statusCode, 400);
    }
  }
});
