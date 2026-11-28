# Frontend Known Issues

Found while writing the frontend docs (Nov 2026). Remove an entry when it's fixed.

## Bugs

| # | Issue | Where | Fix |
|---|-------|-------|-----|
| 1 | Wishlist add/remove use the **private** instance under the name `axiosInstance`, and `categoriesApi`/`colorsApi`/`productsApi` also import the default (private) export for public data. Works, but the naming is misleading and public calls get the 3 s timeout. | [services/api/](../../client/src/services/api/) | Use `publicInstance` for public endpoints; name the default import `privateInstance` everywhere. |
| 2 | `/editor/*` and `/account/*` have no route guard — anyone can open the admin UI. The server rejects admin requests, so this is UX rather than a security hole. | [routes/index.tsx](../../client/src/routes/index.tsx) | Add a `RequireAuth` / `RequireAdmin` wrapper using `useUserData()`. |

## Cleanup

- [services/sendRequest.ts](../../client/src/services/sendRequest.ts) is unused and points at `http://localhost:5000` — delete it.
- [shared/hooks/use-axios-private.ts](../../client/src/shared/hooks/use-axios-private.ts) is fully commented out — delete it.
- `start:claster` script in [client/package.json](../../client/package.json) runs `nodemon index.js` from `client/`, where there is no `index.js` — fix the path or remove it.
- `routes/layouts/MainLayout.tsx` is unused (has a TODO).
- `js-cookie` and `redux-thunk` are installed but not needed (refresh cookie is httpOnly; Redux Toolkit already includes thunk).
- [client/README.md](../../client/README.md) is outdated (old fly.dev link, `@editer` typo, Ukrainian-only) — replace it with a short pointer to these docs.
- Root README tells you to create `client/.env` with `REACT_APP_API_URL`, but the code doesn't read it (see [architecture.md → API URL](architecture.md#api-url)). Either remove that from the README or make `axios.ts` use `process.env.REACT_APP_API_URL`.

## Fixed

- Token refresh never fired: the interceptor listened for `403`, the backend sends `401` → now refreshes on `401`.
- `refreshToken()` swallowed errors and the interceptor retried with `Bearer undefined` → returns `null` on failure, clears the session, and the original error is surfaced.
- `updateOrder` shared the action type `"orders/actionFetchData"` with `ordersFetchData`, wiping order data when paying; a failed payment cleared the order silently → own action type, errors shown, order kept for retry.
- Payment form accepted a pre-filled, expired card date with no visible error → empty date by default, month+year expiry check, errors shown under the selects.
