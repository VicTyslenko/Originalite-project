# API Reference

Base URL: `http://localhost:4444/api` (local) · `https://originalite-server.onrender.com/api` (production)

**Access** column:
- **Public** — no token needed
- **User** — `Authorization: Bearer <accessToken>` of any logged-in customer
- **Admin** — access token of a customer with `isAdmin: true`
- **Public · limited** — public, rate-limited to 10 requests / 15 min per IP

Entries marked ⚠️ have a problem described in [known-issues.md](known-issues.md).

## Customers & auth — `/api/customers`

| Method | Path | Access | Description |
|--------|------|--------|-------------|
| POST | `/` | Public · limited | Register; sends a verification email |
| POST | `/resend-email` | Public · limited | Resend the verification email |
| GET | `/verify/:token` | Public | Confirm email address |
| POST | `/login` | Public · limited | Body `{ loginOrEmail, password }` → `{ accessToken }` + sets `jwt` refresh cookie |
| GET | `/refresh` | Public (cookie) | New access token from the refresh cookie |
| POST | `/logout` | Public (cookie) | Clear refresh cookie and stored token |
| GET | `/me` | User | Current customer's profile |
| PUT | `/password` | User | Change own password |
| PUT | `/:id` | User | Edit own profile (admins: any profile) |
| GET | `/` | Admin | List all customers (without passwords / tokens) |

## Products — `/api/products`

| Method | Path | Access | Description |
|--------|------|--------|-------------|
| GET | `/` | Public | Paginated list. Query: `perPage`, `startPage`, `sort` (e.g. `-currentPrice`) |
| GET | `/filter` | Public | Filtered list → `{ products, productsQuantity }`. Query: `perPage`, `startPage`, `minPrice` + `maxPrice`, `colors`, and any product field (`categories=men`, comma-separated for multiple values) |
| GET | `/:itemNo` | Public | Single product by `itemNo` |
| POST | `/search` | Public | Search by keywords in body `{ query }` |
| POST | `/` | Admin | Create product |
| PUT | `/:id` | Admin | Update product |
| POST | `/images` | Admin | Upload product images |

## Cart — `/api/cart`

| Method | Path | Access | Description |
|--------|------|--------|-------------|
| GET | `/` | User | Current customer's cart |
| POST | `/` | User | Create cart |
| PUT | `/` | User | Replace cart contents |
| PUT | `/:productId` | User | Add one product (or increase its quantity) |
| DELETE | `/product/:productId` | User | Decrease a product's quantity by one |
| DELETE | `/:productId` | User | Remove a product completely |
| DELETE | `/` | User | Delete the cart |
| POST | `/discount` | Public | Validate / apply a discount code |

## Wishlist — `/api/wishlist`

| Method | Path | Access | Description |
|--------|------|--------|-------------|
| GET | `/` | User | Current customer's wishlist |
| POST | `/` | User | Create wishlist |
| PUT | `/` | User | Replace wishlist |
| PUT | `/:productId` | User | Add product |
| DELETE | `/:productId` | User | Remove product |
| DELETE | `/` | User | Delete wishlist |

## Orders — `/api/orders`

| Method | Path | Access | Description |
|--------|------|--------|-------------|
| POST | `/` | Public · optional token | Place an order. With a valid token the order belongs to that customer; without one it's a guest order. `customerId` / `paymentStatus` in the body are ignored |
| PUT | `/:id` | Public · optional token | Update contact/address/payment fields. Customer orders: owner or admin only. Sends a fixed confirmation email |
| GET | `/` | User | Current customer's orders |
| GET | `/:orderNo` | User | Single order — owner or admin only (404 otherwise) |
| DELETE | `/cancel/:id` | User | Cancel order — owner or admin only |
| DELETE | `/:id` | Admin | Delete order |

"Optional token" routes return `401` if an `Authorization` header is sent but the token is expired or invalid, so the client refreshes instead of silently continuing as a guest.

## Comments — `/api/comments`

| Method | Path | Access | Description |
|--------|------|--------|-------------|
| GET | `/` | Public | All comments |
| GET | `/product/:productId` | Public | Comments for a product |
| GET | `/customer/:customerId` | Public | Comments by a customer |
| POST | `/` | User | Add comment |
| PUT | `/:id` | User | Edit comment |
| DELETE | `/:id` | User | Delete comment |

## Subscribers — `/api/subscribers`

| Method | Path | Access | Description |
|--------|------|--------|-------------|
| POST | `/` | Public | Subscribe to newsletter (body `{ email }`); sends a fixed welcome email |
| GET | `/` | Admin | List all subscribers |
| GET | `/:email` | Admin | Get subscriber by email |
| PUT | `/:id` | Admin | Update subscriber |
| PUT | `/email/:email` | Admin | Update subscriber by email and send them a letter |

## Reference & CMS data

All of these follow the same pattern: **reads are Public, writes (POST / PUT / DELETE) are Admin.**

| Prefix | Read endpoints | Write endpoints keyed by |
|--------|----------------|--------------------------|
| `/api/catalog` | `GET /`, `GET /:id` | `:id` |
| `/api/colors` | `GET /` | `:id` |
| `/api/sizes` | `GET /` | `:id` |
| `/api/filters` | `GET /`, `GET /:type` | `:id` |
| `/api/slides` | `GET /` | `:customId` |
| `/api/pages` | `GET /:customId` | `:customId` |
| `/api/links` | `GET /`, `GET /:id` | `:id` |
| `/api/partners` | `GET /` | `:customId` |
| `/api/payment-methods` | `GET /`, `GET /:customId` | `:customId` |
| `/api/shipping-methods` | `GET /`, `GET /:customId` | `:customId` |
| `/api/configs` | `GET /`, `GET /:customId` | `:customId` |

## Error format

New code should use [utils/errorResponse.js](../../utils/errorResponse.js):

```json
{ "success": false, "message": "Human readable message", "errors": { "field": "reason" } }
```

Older endpoints return a mix of `{ message }`, plain field-error objects, or plain strings — check the controller if you depend on the shape.

Common status codes: `400` validation error, `401` missing/invalid token, `403` refresh token invalid, `404` not found, `429` rate limit hit, `500` server error.
