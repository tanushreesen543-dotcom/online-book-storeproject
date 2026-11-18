# The Magic Shelf

Responsive React bookstore with an Express REST API, MongoDB/Mongoose persistence, bcrypt password hashing, JWT authentication, and email OTP verification.

## Local setup

1. Install Node.js 20.19+ (or 22.12+) and run `npm ci`.
2. Start MongoDB locally, or create a MongoDB Atlas database.
3. Copy `.env.example` to `.env`. Set `MONGODB_URI`, a long random `JWT_SECRET`, a Resend `RESEND_API_KEY`, and a sender address verified by Resend in `EMAIL_FROM`.
4. Start the API with `npm run server` and the website with `npm run dev` in separate terminals.

The Vite development server proxies `/api` to `http://localhost:3000`. On first database startup, the API seeds the book catalog. Signup and every sign-in require a six-digit email code. Codes expire after 10 minutes, allow five attempts, and have a one-minute resend cooldown. MongoDB stores users, books, wishlists, and orders. Passwords use bcrypt; successful OTP verification issues a 30-day JWT.

The checkout currently places cash-on-delivery orders. The API calculates prices from MongoDB and reserves stock; the UI includes delivery details, order history, and cancellation while an order is still new. Online payments need payment-provider keys and webhook/signature verification before they can be enabled.

## REST API

All request and response bodies use JSON. Authenticated routes use `Authorization: Bearer <JWT>`.

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/health` | API and MongoDB health |
| POST | `/api/auth/signup` | Create a pending account and email a signup OTP |
| POST | `/api/auth/login` | Check password and email a sign-in OTP |
| POST | `/api/auth/verify` | Verify `{ email, code, purpose }`, return JWT and profile |
| POST | `/api/auth/resend` | Resend `{ email, purpose }` OTP |
| GET | `/api/auth/me` | Current verified account (JWT required) |
| GET | `/api/books?search=&category=&featured=&page=&limit=` | Search and browse products |
| GET | `/api/books/categories` | List categories |
| GET | `/api/books/:id` | Get one book by catalog ID |
| GET | `/api/books/wishlist/mine` | List signed-in user's wishlist |
| PUT | `/api/books/wishlist/:bookId` | Toggle a book in the wishlist |
| POST | `/api/orders` | Place a cash-on-delivery order (JWT required) |
| GET | `/api/orders/mine` | List signed-in user's orders |
| PATCH | `/api/orders/:id/cancel` | Cancel a newly placed order and restore stock |

Import [`postman/Magic-Shelf.postman_collection.json`](postman/Magic-Shelf.postman_collection.json) into Postman. Set the collection's `baseUrl`; after verification, copy the returned JWT into the `token` variable. Use a real email for OTP requests.

## Deployment

### Render (API and website together)

Create a Render Web Service from this repository. Use `npm ci && npm run build` as the build command and `npm start` as the start command, then set `MONGODB_URI`, `JWT_SECRET`, `RESEND_API_KEY`, and `EMAIL_FROM` in the Render environment. `render.yaml` includes the service defaults. The Express server serves the built React app and `/api` from one origin.

### Vercel frontend + Render API

Deploy the Vite app to Vercel with the included `vercel.json`. Set `VITE_API_URL` to the Render API URL in Vercel and set `FRONTEND_URL` to the Vercel site URL in Render. Set the same private backend secrets in Render. Do not put database, JWT, or email provider secrets in Vercel `VITE_` variables.

`npm run build`, `npm run lint`, and `node --check server/index.js` are available for local validation. MongoDB and email provider credentials are required for end-to-end account and order flows.
