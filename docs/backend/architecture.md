# Backend Architecture

Node.js + Express 4 REST API backed by MongoDB Atlas (Mongoose 5). Entry point: [index.js](../../index.js).

## Folder layout

| Folder | Responsibility |
|--------|----------------|
| [routers/](../../routers/) | URL → handler mapping and auth guards. One file per resource. No business logic. |
| [controllers/](../../controllers/) | Business logic: validate input, query models, build the response. Same file names as `routers/`. |
| [models/](../../models/) | Mongoose schemas — the shape of every MongoDB collection. |
| [config/](../../config/) | Environment keys, Passport JWT strategies, CORS options, optional-auth helper. |
| [middleware/](../../middleware/) | Express middleware (currently: `credentials.js` for CORS cookies). |
| [validation/](../../validation/) | `FormValidator` and the rules used for registration/profile forms. |
| [commonHelpers/](../../commonHelpers/) | Shared helpers: query building, product filter parsing, mail sending, cart/stock checks. |
| [utils/](../../utils/) | JWT token generation, Winston logger, standard error response. |

**Rule of thumb:** a new resource = a model + a controller + a router + one `app.use("/api/<name>", ...)` line in `index.js`.

## Request lifecycle

Every request passes through this chain (in order, see [index.js](../../index.js)):

```
request
  → cookieParser          reads the refresh-token cookie
  → credentials           sets Access-Control-Allow-Credentials for whitelisted origins
  → cors(corsOptions)     rejects origins not in the whitelist
  → bodyParser            parses JSON / urlencoded bodies
  → mongoSanitize         strips `$` and `.` keys (NoSQL-injection protection)
  → passport.initialize
  → router  /api/<resource>
      → [auth guard]      passport "jwt" or "jwt-admin" (per route)
      → controller        → Mongoose model → MongoDB Atlas
  → JSON response
```

Allowed origins are hard-coded in two places — [config/corsOptions.js](../../config/corsOptions.js) and [middleware/credentials.js](../../middleware/credentials.js): `http://localhost:3000` and `https://originalite-shop.vercel.app`. Add new frontend URLs to **both**.

## Authentication

Defined in [config/passport.js](../../config/passport.js), [utils/tokens.js](../../utils/tokens.js) and [controllers/customers.js](../../controllers/customers.js).

| Token | Lifetime | Where it lives | Signed with |
|-------|----------|----------------|-------------|
| Access token (JWT) | 15 min | Returned in the login response body; client sends it as `Authorization: Bearer <token>` | `SECRET_OR_KEY` |
| Refresh token (JWT) | 7 days (JWT) / 1 day (cookie `maxAge`) | `httpOnly` cookie named `jwt`, also stored on the customer document | `SECRET_REFRESH_KEY` |
| Email verification token | 1 day | Link in the sign-up email: `${CLIENT_URL}/verify?token=...` | `EMAIL_SECRET` |

**Flow**

1. `POST /api/customers` — register; a verification email is sent.
2. `GET /api/customers/verify/:token` — confirms the email.
3. `POST /api/customers/login` — returns `{ accessToken }` and sets the `jwt` refresh cookie.
4. Client calls protected routes with `Authorization: Bearer <accessToken>`.
5. When the access token expires, `GET /api/customers/refresh` (cookie sent automatically) returns a new access token.
6. `POST /api/customers/logout` — clears the cookie and the stored refresh token.

**Route guards**

| Guard | Who passes |
|-------|-----------|
| `passport.authenticate("jwt")` | Any logged-in customer |
| `passport.authenticate("jwt-admin")` | Logged-in customer with `isAdmin: true` |
| `optionalAuth` ([config/optionalAuth.js](../../config/optionalAuth.js)) | Everyone; sets `req.user` if a valid token is present |

Login, registration and resend-email are rate-limited to **10 requests / 15 min per IP**.

## Data models

All in [models/](../../models/). Collection names in brackets.

| Model | Key fields | Relations |
|-------|-----------|-----------|
| **Customer** `[customers]` | `firstName`, `lastName`, `login`, `email`, `password` (bcrypt hash), `isAdmin`, `emailConfirmed`, `refreshToken`, `address`, `telephone` | — |
| **Product** `[products]` | `itemNo` (public id), `name`, `currentPrice`, `previousPrice`, `categories`, `colors`, `sizes`, `quantity`, `imageUrls`, `enabled` | `discount` → Discount |
| **Cart** `[cart]` | `products: [{ product, cartQuantity }]` | `customerId` → Customer, `product` → Product |
| **Wishlist** | `products: [product]` | `customerId` → Customer |
| **Order** `[orders]` | `orderNo`, `products`, `totalSum`, `status`, `canceled`, `paymentStatus`, `address`, `email`, `guest` | `customerId` → Customer (optional for guests) |
| **Discount** `[global-discount]` | `code`, `type` (flat / percentage), `value`, `expiresAt`, `minOrderValue`, `usageLimit`, `usedCount`, `isActive` | — |
| **Comment** | product reviews | Customer, Product |

Reference/CMS data (mostly admin-managed, publicly readable): `Catalog` (categories), `Color`, `Size`, `Filter`, `Slider` (home-page slides), `Page`, `Link`, `Partner`, `PaymentMethod`, `ShippingMethod`, `GlobalConfig`, `Subscriber`.

## Configuration

- [config/keys.js](../../config/keys.js) loads `keys_prod.js` when `NODE_ENV=production`, otherwise `keys_dev.js` (which calls `dotenv`).
- In production (Render) env vars come from the platform dashboard; locally from `.env` in the project root.
- Full list of variables: [.env.example](../../.env.example). Note that `EMAIL_SECRET` and `CLIENT_URL` are read directly from `process.env` in the customers controller.

## Logging and errors

- Use `logger` from [utils/logger.js](../../utils/logger.js) (Winston) instead of `console.log`. Level is `info` in development, `warn` in production.
- For new code, return errors with `sendError(res, status, message, errors?)` from [utils/errorResponse.js](../../utils/errorResponse.js) so the shape is always `{ success: false, message, errors? }`. Older controllers still return mixed shapes.

## Deployment

| Part | Platform |
|------|----------|
| API | Render — `npm start` (`node index.js`) |
| Database | MongoDB Atlas, cluster `Originalite-claster`, AWS eu-west-1, free tier (M0) |
| Frontend | Vercel |

Free-tier Atlas clusters are **paused automatically after a period of inactivity**. If the API logs `MongoDB connection error`, check in Atlas that the cluster is running and resume it if needed.
