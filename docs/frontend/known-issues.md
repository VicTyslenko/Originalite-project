# Frontend Known Issues

Found while writing the frontend docs (Nov 2026). Remove an entry when it's fixed.

## Bugs

| # | Issue | Where | Fix |
|---|-------|-------|-----|
| 1 | **Token refresh never fires when the access token expires.** The interceptor retries on `403`, but the backend's passport guard answers `401` for an expired/invalid access token. After 15 minutes, logged-in requests (cart, wishlist, orders) just fail until the page is reloaded. | [services/api/axios.ts:35](../../client/src/services/api/axios.ts#L35) | Check `status === 401` (and keep the `sent` flag to avoid loops). |
| 2 | Wishlist add/remove use the **private** instance under the name `axiosInstance`, and `categoriesApi`/`colorsApi`/`productsApi` also import the default (private) export for public data. Works, but the naming is misleading and public calls get the 3 s timeout. | [services/api/](../../client/src/services/api/) | Use `publicInstance` for public endpoints; name the default import `privateInstance` everywhere. |
| 3 | `refreshToken()` swallows errors and returns `undefined`; the interceptor then retries with `Bearer undefined`. | [shared/utils.ts](../../client/src/shared/utils.ts) | Re-throw (or return `null` and skip the retry), and clear auth state so the user is sent to login. |
| 4 | `/editor/*` and `/account/*` have no route guard — anyone can open the admin UI. The server still rejects admin writes, so this is UX/information exposure rather than a security hole, but see backend known issue #1. | [routes/index.tsx](../../client/src/routes/index.tsx) | Add a `RequireAuth` / `RequireAdmin` wrapper using `useUserData()`. |

## Cleanup

- [services/sendRequest.ts](../../client/src/services/sendRequest.ts) is unused and points at `http://localhost:5000` — delete it.
- [shared/hooks/use-axios-private.ts](../../client/src/shared/hooks/use-axios-private.ts) is fully commented out — delete it.
- `start:claster` script in [client/package.json](../../client/package.json) runs `nodemon index.js` from `client/`, where there is no `index.js` — fix the path or remove it.
- `routes/layouts/MainLayout.tsx` is unused (has a TODO).
- `js-cookie` and `redux-thunk` are installed but not needed (refresh cookie is httpOnly; Redux Toolkit already includes thunk).
- [client/README.md](../../client/README.md) is outdated (old fly.dev link, `@editer` typo, Ukrainian-only) — replace it with a short pointer to these docs.
- Root README tells you to create `client/.env` with `REACT_APP_API_URL`, but the code doesn't read it (see [architecture.md → API URL](architecture.md#api-url)). Either remove that from the README or make `axios.ts` use `process.env.REACT_APP_API_URL`.
