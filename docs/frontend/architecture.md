# Frontend Architecture

React 18 + TypeScript single-page app, built with Create React App (`react-scripts` 5). Lives in [client/](../../client/), deployed to Vercel.

## Running it

```bash
cd client
npm install
npm start        # http://localhost:3000 — expects the API on http://localhost:4444
```

The backend must be running (see the [root README](../../README.md)) and its CORS whitelist must include the frontend origin.

| Script | What it does |
|--------|--------------|
| `npm start` | Dev server with hot reload on :3000 |
| `npm run build` | Production build into `client/build/` |
| `npm test` | Jest + React Testing Library (watch mode) |
| `npm run lint` | ESLint with `--fix` |
| `npm run format` | Prettier, including automatic import sorting |

## API URL

There is **no `.env` for the frontend** — the API base URL is chosen in [services/api/axios.ts](../../client/src/services/api/axios.ts) from `NODE_ENV`:

| `NODE_ENV` | API |
|-----------|-----|
| `development` (`npm start`) | `http://localhost:4444/api` |
| `production` (`npm run build`) | `https://originalite-server.onrender.com/api` |

## Folder layout

The app is split into three **sub-apps**, each with its own router, containers and (sometimes) store code. Folder names start with `@`.

| Folder | URL prefix | What it is |
|--------|------------|-----------|
| [src/@main/](../../client/src/@main/) | `/*` | The shop: home, product list, product page, cart, checkout, login/register, static pages |
| [src/@profile/](../../client/src/@profile/) | `/account/*` | Customer account: profile and account settings |
| [src/@editor/](../../client/src/@editor/) | `/editor/*` | Admin panel: dashboard, products, orders, users, shop settings |

Shared code:

| Folder | What goes there |
|--------|-----------------|
| [src/components/](../../client/src/components/) | App-wide components: `Header`, `Footer`, email `Verification` page |
| [src/shared/](../../client/src/shared/) | Shared hooks (`use-auto-login`, `use-logout`, typed store hooks), TypeScript models, typography, `refreshToken()` in `utils.ts` |
| [src/hooks/](../../client/src/hooks/) | Data hooks: `use-user-data`, `use-cart-data`, `use-categories`, `use-store-dispatch` |
| [src/services/api/](../../client/src/services/api/) | Axios instances and one file per backend resource (`cartApi.ts`, `productsApi.ts`, …) |
| [src/store/](../../client/src/store/index.ts) | Redux store setup — combines slices from all sub-apps |
| [src/routes/](../../client/src/routes/) | Top-level router that lazy-loads the three sub-apps |
| [src/theme/](../../client/src/theme/index.ts) | MUI theme |
| [src/utils/](../../client/src/utils/) | `localStorage` / `sessionStorage` wrappers |

Inside a sub-app:

```
@main/
  main.tsx        sub-app entry, renders its router
  router/         <Routes> for this sub-app
  containers/     pages (one folder per page, with its own components/styles/hooks)
  store/
    actions/      createAsyncThunk API calls
    slices/       Redux Toolkit slices
```

Imports are absolute from `src/` (`baseUrl: "src"` in [tsconfig.json](../../client/tsconfig.json)), e.g. `import { refreshToken } from "shared/utils"`.

## App shell

[index.tsx](../../client/src/index.tsx) → `BrowserRouter` → Redux `Provider` → `PersistGate` → [App.tsx](../../client/src/App.tsx) → MUI `ThemeProvider` → `Header` + [routes](../../client/src/routes/index.tsx) + `Footer` + toast container.

Each sub-app is loaded with `React.lazy`, so the admin panel's code isn't downloaded by normal shoppers.

## Pages (`@main`)

Defined in [@main/router](../../client/src/@main/router/).

| Path | Page |
|------|------|
| `/` | Home |
| `/store/:category` | Product list with filters |
| `/product/:id` | Product page |
| `/shopping-cart`, `/empty-cart` | Cart |
| `/payment` | Checkout / payment |
| `/login`, `/login-form` | Login and registration |
| `/verify` | Email verification (link from the sign-up email) |
| `/address-details` | Delivery address |
| `/contact`, `/history-brand`, `/policy`, `/questions`, `/work-us` | Static pages |

`@profile`: `/account/my-account`, `/account/profile`.
`@editor`: `/editor/dashboard`, `/editor/products`, `/editor/orders`, `/editor/users`, `/editor/shop`, `/editor/style-shop`.

## State management

Redux Toolkit store in [store/index.ts](../../client/src/store/index.ts).

| Slice | Source | Persisted? |
|-------|--------|-----------|
| `auth` | `@main` | Only `isLoggedOut` — the access token is **kept in memory only** |
| `cart`, `wishlist`, `productList`, `colors`, `categories` | `@main` | Yes (localStorage key `root`) |
| `orders` | `@main` | Only `data` |
| `product`, `filters`, `modal` | `@main` | No |
| `users`, `newProduct` | `@editor` | Yes |

Pattern for server data: a `createAsyncThunk` in `store/actions/` calls a function from `services/api/`, and the slice handles `pending` / `fulfilled` / `rejected`. Use the typed hooks from `shared/hooks/global/` and `hooks/use-store-dispatch.ts` rather than raw `useSelector` / `useDispatch`.

## Talking to the backend

Two Axios instances in [services/api/axios.ts](../../client/src/services/api/axios.ts), both with `withCredentials: true` so the refresh-token cookie is sent:

| Instance | Use for | Adds `Authorization` header? |
|----------|---------|------------------------------|
| `publicInstance` | Login-free calls: refresh, verify email, discount codes | No |
| `privateInstance` (default export) | Everything else | Yes — reads `auth.data.accessToken` from the store |

The private instance also has a response interceptor: on an auth error it calls `refreshToken()`, stores the new access token, and retries the request once. (See [known-issues.md](known-issues.md#bugs) — it currently listens for the wrong status code.)

## Authentication flow (client side)

1. **Login** — `actionFetchAuth` posts to `/customers/login`; the response `{ accessToken }` goes into `auth.data`. The server also sets the `jwt` httpOnly refresh cookie.
2. **User info** — [hooks/use-user-data.ts](../../client/src/hooks/use-user-data.ts) decodes the access token with `jwt-decode` (name, email, `isAdmin`, …). There is no separate "get profile" call on load.
3. **Page reload** — the access token is gone (not persisted). [use-auto-login](../../client/src/shared/hooks/use-auto-login.ts) calls `GET /customers/refresh` if the user ticked "keep me signed in" (`localStorage.keepSignedIn`) and didn't log out.
4. **Logout** — [use-logout.ts](../../client/src/shared/hooks/use-logout.ts) calls `POST /customers/logout`, clears the auth and cart slices, removes `keepSignedIn` and the persisted `root` from localStorage, and navigates home.

## Styling

Three systems are in use — pick the one the surrounding code already uses:

- **MUI v5** components + theme ([theme/index.ts](../../client/src/theme/index.ts)) — default for new UI.
- **styled-components / Emotion** (`styles.ts` files next to components) for custom styling.
- **Sass** for a few legacy styles.

Animations: Framer Motion. Toasts: `react-hot-toast`. Charts in the admin panel: ApexCharts. Forms: Formik + Yup.

## Code style

- Prettier config: [client/.prettierrc](../../client/.prettierrc) — 2 spaces, 120 columns, double quotes, trailing commas, imports auto-sorted.
- New files should be TypeScript (`.ts` / `.tsx`); the `@editor` sub-app is still largely `.jsx`.
