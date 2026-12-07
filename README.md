# Route IQ Frontend — Team Starter

**Scope:** Web application only. React + Vite + TypeScript + npm Workspaces. No mobile app and no Module Federation.

## Quick start (from repository root)

```powershell
npm install
Copy-Item client/.env.example client/.env
npm run dev
```

Visit http://localhost:5173. The sample login is **demo only**; any valid email and password of at least six characters works while `VITE_DEMO_AUTH=true`. No production authentication is implemented.

To preview the shared UI components and their variants, visit http://localhost:5173/ui-preview.

```powershell
npm run typecheck
npm run build
npm run format
```

## Architecture

- `client/src/app`: router, providers, one Redux store.
- `client/src/styles`: global styles and Tailwind CSS v4 utilities, loaded through the Vite plugin.
- `client/src/layouts`: `AuthLayout` for `/auth/*`, `AppLayout` for `/app/*`.
- `client/src/features`: one directory per business feature; pages currently contain text only.
- `packages/api`: centralized RTK Query `baseApi`; feature endpoints use `injectEndpoints`.
- `packages/validation`: reusable Joi primitives; business schemas stay in features.
- `packages/socket`: lazy Socket.IO connection manager; no connection until explicitly requested.
- `packages/ui`: accessible UI primitives and the RouteIQ theme. Import `@routeiq/ui/theme.css` once from the client entry stylesheet and use semantic tokens/components across features.
- `packages/types`: shared cross-feature contracts.

## Add a feature

1. Create `client/src/features/<feature>/pages/<Feature>Page.tsx`.
2. Add its route in `client/src/app/router/index.tsx` under the existing `/app` route.
3. Add its sidebar link to `client/src/config/navigation.ts`.
4. Add `api`, `schemas`, `types`, `hooks`, and `components` directories **only when needed**.
5. Use the example in `features/orders/` for RTK Query and Joi patterns.

## Team rules

- Do not create additional Redux stores, base APIs, or socket connections per feature.
- API requests must go through the backend API Gateway. The frontend does not enforce backend authorization.
- Keep feature-specific code inside its feature. Shared packages require review.
- Do not put JWTs or secrets in `localStorage` or `VITE_*` variables.
- Use route-level lazy loading as modules become large.
- Real authentication needs server session validation and secure HttpOnly cookies before deployment.
- Tracking event subscriptions must be cleaned up on unmount; avoid high-frequency GPS data in global Redux state.

## Notes

This starter intentionally uses basic text pages. The example auth is for local navigation testing, not a secure auth implementation. Real RTK Query endpoints are defined as examples but do not execute until their hooks are used.
