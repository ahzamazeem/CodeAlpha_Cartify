const assert = require('node:assert/strict');
const { protect, admin } = require('../Middleware/AuthMiddleware');

const createResponse = () => ({
    statusCode: 200,
    body: null,
    status(code) {
        this.statusCode = code;
        return this;
    },
    json(body) {
        this.body = body;
        return this;
    },
});

const run = async () => {
    const noTokenResponse = createResponse();
    await protect({ headers: {} }, noTokenResponse, () => {
        throw new Error('Protect should reject a request without a token.');
    });
    assert.equal(noTokenResponse.statusCode, 401);
    assert.equal(noTokenResponse.body.message, 'Not authorized, no token');

    const customerResponse = createResponse();
    let customerPassed = false;
    admin({ user: { role: 'customer' } }, customerResponse, () => {
        customerPassed = true;
    });
    assert.equal(customerPassed, false);
    assert.equal(customerResponse.statusCode, 403);

    let adminPassed = false;
    admin({ user: { role: 'admin' } }, createResponse(), () => {
        adminPassed = true;
    });
    assert.equal(adminPassed, true);

    console.log('Authentication guard checks passed.');
};

run().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
