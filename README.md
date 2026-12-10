# Cartify

Cartify is a full-stack e-commerce application with a customer storefront and a protected administrator workspace. Customers can browse products, save favourites, manage a shopping bag, place cash-on-delivery orders, leave reviews and track their orders. Administrators can manage products, categories, orders and customer accounts.

The storefront uses live API/database data only. There is no static product or category fallback.

## Technology stack

- Frontend: React, React Router, Axios, Vite and Oxlint
- Backend: Node.js, Express 5 and Mongoose
- Database: MongoDB
- Authentication: JWT with bcrypt password hashing
- Media uploads: Cloudinary through Multer
- UI: responsive customer storefront and admin workspace

## Project structure

```text
Cartify/
├── backend/
│   ├── Config/          Database and Cloudinary configuration
│   ├── Controllers/     Request handlers
│   ├── Middleware/      Authentication and error handling
│   ├── Models/          Mongoose models
│   ├── Routes/          Express API routes
│   ├── Services/        Catalog and order services
│   ├── test/            Node test suite
│   ├── .env.example
│   └── server.js
└── frontend/
    ├── public/           Public assets
    └── src/
        ├── components/   Shared UI components
        ├── context/      Auth, catalog, cart and wishlist state
        ├── pages/        Customer and admin pages
        ├── services/     API clients
        └── App.jsx
```

## Requirements

Install the following before starting the project:

- Node.js and npm
- MongoDB running locally or a MongoDB connection string
- Cloudinary account credentials for product, category and profile image uploads

## Environment configuration

From the `backend` directory, create an environment file:

```powershell
Copy-Item .env.example .env
```

Update `backend/.env` with real values:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/cartify
JWT_SECRET=replace-with-a-long-random-secret
ADMIN_NAME=Cartify Admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=Use-a-strong-password-here
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

Keep `.env` private. It is excluded from version control.

## Installation and local development

Open two terminals from the project root.

### 1. Install backend dependencies

```powershell
cd backend
npm install
```

### 2. Start the backend

For development with automatic restarts:

```powershell
npm run dev
```

Or start it normally:

```powershell
npm start
```

The API runs on `http://localhost:5000` by default.

### 3. Install and start the frontend

In a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal, normally `http://localhost:5173`.

During development, Vite proxies `/api` requests to `http://localhost:5000`.

## Application URLs

| Area | URL |
| --- | --- |
| Customer storefront | `http://localhost:5173/` |
| Customer login | `http://localhost:5173/login` |
| Customer registration | `http://localhost:5173/register` |
| Admin workspace | `http://localhost:5173/admin` |
| Admin login | `http://localhost:5173/admin/login` |
| Backend health check | `http://localhost:5000/` |

## Create an administrator

Set `ADMIN_EMAIL`, `ADMIN_PASSWORD` and optionally `ADMIN_NAME` in `backend/.env`, then run:

```powershell
cd backend
npm run seed:admin
```

The command creates a new admin account or promotes an existing account with the same email. Use a password with at least 12 characters, uppercase and lowercase letters, a number and one of `@$!%*?&`.

## Available commands

### Backend

```powershell
npm start          # Start the API
npm run dev        # Start the API with nodemon
npm test           # Run backend tests
npm run seed:admin # Create or update the admin account
```

### Frontend

```powershell
npm run dev      # Start Vite development server
npm run build    # Create a production build
npm run preview  # Preview the production build locally
npm run lint     # Run Oxlint
```

## Main features

### Customer storefront

- Responsive homepage with featured products and collections
- Product search and sorting
- Product detail pages with image galleries and related products
- Product reviews and ratings
- Authenticated wishlist
- Shopping bag with quantity controls and live totals
- Cash-on-delivery checkout
- Order history and order status tracking
- Customer profile updates and profile image upload

### Admin workspace

- Dashboard overview
- Create, edit and delete categories
- Create, edit and delete products
- Product image uploads through Cloudinary
- Stock and featured-product controls
- Order management and status updates
- Customer list and account overview

## API overview

The frontend uses the `/api` prefix. Protected routes require an `Authorization: Bearer <token>` header.

| Resource | Main endpoints | Access |
| --- | --- | --- |
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` | Public / authenticated |
| Products | `GET /api/products`, `GET /api/products/:id` | Public |
| Product management | `POST`, `PUT`, `DELETE /api/products` or `/api/products/:id` | Admin |
| Categories | `GET /api/categories` | Public |
| Category management | `POST`, `PUT`, `DELETE /api/categories` or `/api/categories/:id` | Admin |
| Reviews | `GET` and `POST /api/products/:id/reviews` | Public / authenticated |
| Cart | `GET`, `POST`, `PUT`, `DELETE /api/cart` | Authenticated |
| Orders | `POST /api/orders`, `GET /api/orders/myorders` | Authenticated |
| Order management | `GET /api/orders`, `PUT /api/orders/:id/status` | Admin |
| Wishlist | `GET`, `POST /api/wishlist` | Authenticated |
| Users | `GET /api/users`, `PUT /api/users/me` | Admin / authenticated |

## Catalog and order rules

- Products must reference an existing category.
- Prices cannot be negative or infinite.
- Stock must be a nonnegative whole number.
- Product and category names/slugs must be unique where enforced by the database.
- Orders use the current database price at checkout.
- Checkout reserves available stock and removes only purchased quantities from the cart.
- Cancelling an eligible order returns its reserved stock.

## Testing and verification

Run backend tests from `backend`:

```powershell
npm test
```

Run frontend checks from `frontend`:

```powershell
npm run lint
npm run build
```

The frontend lint command may report existing advisory React warnings, but it exits successfully when there are no blocking lint errors.

## Troubleshooting

### The frontend cannot load products

Confirm that:

1. MongoDB is running.
2. `MONGO_URI` is correct.
3. The backend is running on port `5000`.
4. The frontend is using the correct API URL.

To use a different backend host, create `frontend/.env` with:

```env
VITE_API_URL=http://localhost:5000/api
```

Restart Vite after changing environment variables.

### Image uploads fail

Check all three Cloudinary variables in `backend/.env`. Product, category and profile uploads require a working Cloudinary configuration.

### Admin access is denied

Run `npm run seed:admin` with the intended admin email and password, then sign in through `/admin/login`. Admin authorization is based on the database-backed user role.

## Production notes

Build the frontend with:

```powershell
cd frontend
npm run build
```

Serve the generated `frontend/dist` directory from a static host and route `/api` to the running backend. The production host must also return `index.html` for client-side routes such as `/products/:id` and `/admin`.

Use a strong production `JWT_SECRET`, restrict CORS to trusted frontend origins, and never commit `.env` files or Cloudinary credentials.

