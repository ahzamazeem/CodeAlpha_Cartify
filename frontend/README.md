# Cartify frontend

Cartify is a React storefront built with Vite. Its development server proxies `/api` requests to the Express backend on `http://localhost:5000`.

## Run locally

1. Start MongoDB and the backend from the `backend` folder with `npm start`.
2. In another terminal, open this `frontend` folder and run `npm install` once, then `npm run dev`.
3. Open the local URL printed by Vite (usually `http://localhost:5173`).

The customer storefront includes category, price and stock filters, search and sorting, saved favourites, product reviews, a shopping bag that slides in from the left, cash-on-delivery checkout, order tracking and an account page. Cart quantities, prices and the header count share one state. Checkout recalculates the bag before submitting; the server prices orders and clears purchased quantities.

## Separate panels

- Customer storefront: `/` with sign-in at `/login` and registration at `/register`.
- Administrator workspace: `/admin`, with its own sign-in page at `/admin/login`. It has no customer navigation, cart or storefront links.
- Administrators are redirected to their workspace if they open customer routes. Customers cannot access admin routes or management APIs. New registration always creates a customer; use an existing administrator account for the admin workspace.

The admin workspace manages products, categories and orders, and lists customers. Image uploads use the backend's configured Cloudinary account. Add products and categories before browsing the catalogue.

Run `npm run build` for a production build. A production host must route `/api` to the backend (or configure `VITE_API_URL`) and serve the app's `index.html` for client-side routes.

To use a different API host, set `VITE_API_URL` in a frontend `.env` file, for example `VITE_API_URL=http://localhost:5000/api`.
