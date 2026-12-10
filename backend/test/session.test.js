const test = require('node:test');
const assert = require('node:assert/strict');
const jwt = require('jsonwebtoken');
const User = require('../Models/User');
const { protect, admin } = require('../Middleware/AuthMiddleware');

const response = () => ({
  statusCode: 200,
  status(code) { this.statusCode = code; return this; },
  json(body) { this.body = body; return this; },
});

const configureSecret = (t) => {
  const previous = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'test-secret-for-isolated-auth-checks';
  t.after(() => {
    if (previous === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = previous;
  });
};

test('authorization uses the current database role rather than a role claim in the token', async (t) => {
  configureSecret(t);
  const user = { _id: 'account', name: 'Customer', role: 'customer' };
  t.mock.method(User, 'findById', () => ({ select: async () => user }));
  const token = jwt.sign({ id: 'account', role: 'admin' }, process.env.JWT_SECRET);
  const req = { headers: { authorization: `Bearer ${token}` } };
  const res = response();
  let called = false;
  await protect(req, res, () => { called = true; });
  assert.equal(called, true);
  admin(req, res, () => { throw new Error('Customer must not reach admin API'); });
  assert.equal(res.statusCode, 403);
});

test('deleted accounts cannot keep using previously issued access tokens', async (t) => {
  configureSecret(t);
  t.mock.method(User, 'findById', () => ({ select: async () => null }));
  const token = jwt.sign({ id: 'deleted' }, process.env.JWT_SECRET);
  const res = response();
  await protect({ headers: { authorization: `Bearer ${token}` } }, res, () => assert.fail('Must reject deleted user'));
  assert.equal(res.statusCode, 401);
});

test('database outages do not falsely invalidate a valid user session', async (t) => {
  configureSecret(t);
  t.mock.method(User, 'findById', () => ({ select: async () => { throw new Error('Database temporarily offline'); } }));
  const token = jwt.sign({ id: 'account' }, process.env.JWT_SECRET);
  const res = response();
  await protect({ headers: { authorization: `Bearer ${token}` } }, res, () => assert.fail('Must wait for account verification'));
  assert.equal(res.statusCode, 503);
});

test('invalid tokens return unauthorized', async (t) => {
  configureSecret(t);
  const res = response();
  await protect({ headers: { authorization: 'Bearer invalid-token' } }, res, () => assert.fail('Must reject invalid token'));
  assert.equal(res.statusCode, 401);
});
