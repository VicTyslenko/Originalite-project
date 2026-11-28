# Known Issues

Found while writing the API docs (Nov 2026). Remove an entry when it's fixed.

## Security

| # | Severity | Issue | Where | Fix |
|---|----------|-------|-------|-----|
| 1 | 🔴 Critical | `GET /api/customers` is **public** and returns every customer document, including **password hashes and refresh tokens**. | [routers/customers.js:33](../../routers/customers.js#L33), [controllers/customers.js:274](../../controllers/customers.js#L274) | Guard with `jwt-admin` and `.select("-password -refreshToken")`. The admin panel ([client/src/@editor/store/actions/usersAction.js](../../client/src/@editor/store/actions/usersAction.js)) already sends a token. |
| 2 | 🟠 High | `POST /api/products` (create product) has no auth guard. | [routers/products.js](../../routers/products.js) | Add `passport.authenticate("jwt-admin", ...)`. |
| 3 | 🟠 High | `PUT /api/orders/:id` has no auth guard — anyone can change any order. | [routers/orders.js:14](../../routers/orders.js#L14) | Restore the commented-out `jwt` guard and check the order belongs to `req.user` (or require admin). |
| 4 | 🟡 Medium | Subscriber list and update endpoints are public (guards commented out) — leaks emails. | [routers/subscribers.js](../../routers/subscribers.js) | Make `GET /` and the `PUT`s admin-only. |
| 5 | 🟡 Medium | The app's MongoDB user has `atlasAdmin` and Atlas network access is `0.0.0.0/0`. | MongoDB Atlas | Create a separate app user with `readWrite` on the app database only. |

## Bugs

| # | Issue | Where | Fix |
|---|-------|-------|-----|
| 6 | `PUT /api/customers/password` never runs — Express matches `PUT /:id` first with `id = "password"`. | [routers/customers.js:56-61](../../routers/customers.js#L56-L61) | Move the `/password` route above `/:id`. |
| 7 | `GET /api/products/search` never runs — `GET /:itemNo` matches first. It also reads `req.body`, which GET requests normally don't send. Root README documents it as `POST`. | [routers/products.js:74-76](../../routers/products.js#L74-L76) | Change to `router.post("/search", ...)` and place it above `/:itemNo`. |
| 8 | `searchProducts` doesn't `return` after sending the 400, so an empty query crashes with "headers already sent". | [controllers/products.js:151-153](../../controllers/products.js#L151-L153) | `return res.status(400)...` |
| 9 | Refresh cookie `maxAge` is 1 day but the refresh JWT is valid for 7 days. | [controllers/customers.js:198](../../controllers/customers.js#L198), [utils/tokens.js](../../utils/tokens.js) | Pick one lifetime and use it in both places. |
| 10 | Duplicate `router.put("/", updateCart)` line. | [routers/cart.js:17-18](../../routers/cart.js#L17-L18) | Delete one. |
| 11 | Passport strategies swallow DB errors with `console.log` and never call `done(err)` — the request hangs. | [config/passport.js](../../config/passport.js) | `.catch(err => done(err, false))`. |

## Maintenance

- **Mongoose 5.13 / MongoDB driver 3.7** against an Atlas **8.0** server — outside the driver's official support range. Plan an upgrade to Mongoose 8.
- CORS whitelist is duplicated in [config/corsOptions.js](../../config/corsOptions.js) and [middleware/credentials.js](../../middleware/credentials.js) — move to one shared list (or an env var).
- Root README's env-var table is missing `EMAIL_SECRET` and `CLIENT_URL`.
