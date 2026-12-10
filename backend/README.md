# Cartify backend

Copy `.env.example` to `.env`, add your MongoDB URI, JWT secret, and Cloudinary credentials, then run `npm install` and `npm run dev`.

The API connects to MongoDB before accepting requests. Run `npm test` for auth, catalogue validation, concurrent cart changes and order-recovery checks. Tests use isolated mocks and do not connect to your database.

Catalogue writes require an existing category, nonnegative finite prices and whole-number stock. Invalid input returns HTTP 400; duplicate names or slugs return HTTP 409 with a readable message.

Orders use prices stored in the database and reserve available stock. Cancelling an eligible order returns stock. MongoDB is currently running as a single node, so a process crash between reserving stock and saving an order can leave stock temporarily reduced; transaction-backed inventory updates require a replica set.

Cart reads and mutations return populated products and totals calculated from current prices. Cart updates use an optimistic version check and a unique user index. `DELETE /api/cart` clears the authenticated user's cart. Order creation removes only purchased quantities; the client must not subsequently delete those cart items. A confirmed order may include a `cartWarning` if cleanup is awaiting recovery.

Cancellation commits its status first, then uses a durable order marker on each product so concurrent requests and retries cannot restock twice. Pending restocks and checkout cleanup resume on startup and every 30 seconds. These internal markers must be retained when maintaining product/cart records. Existing duplicate carts must be reconciled before the unique user index can be created; startup will fail rather than silently allow duplicates.

`GET /api/auth/me` returns the current authenticated account (`_id`, `name`, `email`, `role`). Admin-only APIs continue to require both authentication and the database-backed admin role.

## Seed an admin account

Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env` (and optionally `ADMIN_NAME`). Use a password with at least 12 characters, uppercase and lowercase letters, a number, and one of `@$!%*?&`. From the `backend` directory, run:

```sh
npm run seed:admin
```

The command creates the account if the email is new. If that email already belongs to a customer or admin, it promotes/updates that account and sets its password to `ADMIN_PASSWORD`. It stores only a bcrypt hash. Run this command manually when provisioning an admin; it is not run during server startup.
