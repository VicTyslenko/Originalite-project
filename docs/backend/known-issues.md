# Known Issues

Found while writing the API docs (Nov 2026). Remove an entry when it's fixed.

## Security

| # | Severity | Issue | Where | Fix |
|---|----------|-------|-------|-----|
| 1 | 🟡 Medium | The app's MongoDB user has `atlasAdmin` and Atlas network access is `0.0.0.0/0`. | MongoDB Atlas | Create a separate app user with `readWrite` on the app database only. |
| 2 | 🟡 Medium | Payment status is set by the client (`PUT /api/orders/:id` with `paymentStatus: "paid"`) — there is no real payment provider, so "paid" can't be trusted. | [controllers/orders.js](../../controllers/orders.js) | When a payment provider is added, set `paymentStatus` only from its webhook and remove it from `ORDER_UPDATE_FIELDS`. |
| 3 | 🟢 Low | Guest orders can be updated by anyone who knows the order `_id` (there is no other credential for guests). The id is only returned to whoever placed the order, but Mongo ObjectIds are not secret random values. | [controllers/orders.js](../../controllers/orders.js) `canModifyOrder` | Issue a random per-order secret to guests and require it on update. |

## Email delivery

Emails (registration confirmation, order confirmation) are **not delivered in production**:

- Render's free plan blocks outgoing SMTP, so Gmail can't be reached from the live API.
- The Gmail credentials (`NODEMAILER_USER` / `NODEMAILER_PASSWORD`) are rejected (`535 Username and Password not accepted`) — `NODEMAILER_PASSWORD` must be a Gmail **App Password**.

Requests no longer hang because of this (emails are sent in the background with 10 s timeouts — see [commonHelpers/mailSender.js](../../commonHelpers/mailSender.js)); failures appear in the logs as `Failed to send email ...`.

**Fix:** switch `mailSender.js` to an HTTPS email API (e.g. Resend or Brevo), or move the API to a paid Render instance and use a Gmail App Password.

## Maintenance

- **Mongoose 5.13 / MongoDB driver 3.7** against an Atlas **8.0** server — outside the driver's official support range. Plan an upgrade to Mongoose 8.
- CORS whitelist is duplicated in [config/corsOptions.js](../../config/corsOptions.js) and [middleware/credentials.js](../../middleware/credentials.js) — move to one shared list (or an env var).
- Root README's env-var table is missing `EMAIL_SECRET`, `DISCOUNT_SECRET` and `CLIENT_URL`.

## Fixed

Kept briefly for reference — delete once the fix is deployed.

- `GET /api/customers` was public and returned password hashes and refresh tokens → admin-only; the Customer model now strips `password` / `refreshToken` from every JSON response (including populated orders).
- `PUT /api/customers/:id` let any logged-in user edit any profile → own profile or admin only.
- `POST /api/products` had no auth → admin-only.
- Orders: `PUT /:id` had no auth and accepted any field; `cancel` / `get` had no ownership check → ownership checks, field whitelist, `DELETE /:id` admin-only.
- Open email relay: order update/cancel and `POST /api/subscribers` sent client-supplied subject/HTML to any address from the shop's mailbox → email content is now fixed on the server.
- Subscriber list/update endpoints were public → admin-only.
- Registered customers' `POST /api/orders` never responded → fixed; owner comes from the token, not the request body.
- `PUT /customers/password` and product search were unreachable because of route order → fixed (search is now `POST /api/products/search`).
- `searchProducts` crashed on empty query; refresh cookie (1 day) vs refresh JWT (7 days) mismatch; duplicate cart route; passport strategies hung on DB errors → fixed.
