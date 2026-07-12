# SimpleInvoice

A simple invoicing web app built for the 101 Digital Web Engineer Assessment (v2.2.4). Built with Next.js (App Router), TypeScript, Tailwind CSS, and shadcn/ui.

## Features

- **Login** — authenticates against the 101 Digital sandbox identity server and stores the resulting access/org tokens server-side.
- **Create invoice** — a validated form (single line item) that submits to the invoice service.
- **List / search / sort / filter / paginate invoices** — the default landing screen after login.

## Getting started

```bash
cp .env.example .env.local   # then fill in real sandbox credentials
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). You'll be redirected to `/login`.

### Environment variables

| Variable         | Description                                              |
| ---------------- | --------------------------------------------------------- |
| `AUTH_BASE_URL`  | 101 Digital identity server base URL                       |
| `API_BASE_URL`   | 101 Digital API gateway base URL (membership/invoice)      |
| `CLIENT_ID`      | OAuth2 client id for the password grant                    |
| `CLIENT_SECRET`  | OAuth2 client secret — **server-only**, never exposed to the browser |

These are read only inside server-only modules (`src/lib/env.ts`) — there are no `NEXT_PUBLIC_*` variables in this project.

### Scripts

```bash
npm run dev      # start the dev server
npm run build    # production build (also type-checks)
npm run lint     # eslint
npm test         # run the Vitest suite once
npm run test:watch
```

## Architecture

This app uses Next.js as a **Backend-for-Frontend (BFF)**: the browser never talks to `101digital.io` directly, only to this app's own routes.

```
Browser  ──►  Next.js Route Handlers (/api/auth/login, /api/invoices)  ──►  101 Digital identity/invoice services
   ▲                          │
   └── httpOnly session cookies (access_token, org_token) set by the server
```

- **Login & create invoice** go through explicit Route Handlers (`src/app/api/**/route.ts`) called via `fetch` from client components. This keeps the BFF boundary obvious: the Network tab only ever shows requests to `/api/*`.
- **Invoice list/search/sort/filter/pagination** is a Server Component (`src/app/invoices/page.tsx`) that reads `searchParams` and fetches directly from the invoice service on the server (via `src/lib/invoice-service.ts`), using the session cookies. Filter controls are client components that update the URL, which triggers a server re-render — no client-visible API call is needed for reads at all.
- **Session** (`src/lib/session.ts`): `access_token`, `org_token`, and a display name are stored in `httpOnly`, `Secure` (in production), `SameSite=Lax` cookies, set only from Route Handlers. They're never read from `localStorage`/`sessionStorage` or exposed to client JS.
- **Proxy** (`src/proxy.ts` — Next.js 16 renamed `middleware.ts` to `proxy.ts`) redirects unauthenticated requests to `/invoices/**` back to `/login`, and redirects an already-authenticated user away from `/login`.
- **Security headers** are set in `next.config.ts` (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, a baseline `Content-Security-Policy`).
- **Validation**: the same Zod schemas (`src/lib/validations.ts`) drive both the client-side form (via `react-hook-form` + `@hookform/resolvers/zod`) and the server-side Route Handler check — so validation can never be bypassed by calling the API directly.

### Key files

- `src/lib/env.ts` — reads server-only env vars, throws loudly if missing.
- `src/lib/identity-service.ts` — OAuth2 token exchange + user profile/org-token fetch.
- `src/lib/invoice-service.ts` — list/create invoice calls, plus the pure, unit-tested query-string builder and response normalizer.
- `src/lib/session.ts` — cookie-based session helpers.
- `src/lib/validations.ts` — Zod schemas + the flat-form-to-nested-API-payload mapper.
- `src/app/api/auth/login/route.ts`, `src/app/api/invoices/route.ts` — the two Route Handlers.
- `src/app/invoices/page.tsx` — the list/search/sort/filter/pagination screen.
- `src/components/invoices/invoice-form.tsx` — the create-invoice form.

## Assumptions & simplifications

- Each invoice has exactly **one line item**, per the spec.
- No refresh-token rotation: the session cookie's `maxAge` matches the access token's `expires_in` (~1 hour); a 401 from the upstream API surfaces as an error rather than silently refreshing. Rotating via the `refresh_token` returned by the token endpoint would be a natural next step.
- The Content-Security-Policy allows `'unsafe-inline'` for scripts/styles for simplicity; a stricter nonce-based policy is a reasonable hardening step. In development only, it additionally allows `'unsafe-eval'` and `ws:` (`connect-src`), which React dev-mode debugging and the Next.js HMR client require — neither is present in the production CSP.
- The invoice list response shape isn't fully documented, so `parseInvoiceListResponse` defensively handles both a top-level `{ invoices, totalRecords }` shape and a `{ data: { invoices, totalCount } }` wrapped shape.

## Known sandbox issue: single active session per account

The sandbox account (`94756921275`) appears to only allow **one active session at a time**. Every new `POST /oauth2/token` call for this account silently invalidates any `access_token`/`org_token` issued to a previous session — even though the JWT's own `exp` claim hasn't been reached yet. Calling any invoice-service/membership-service endpoint with an invalidated (but not yet JWT-expired) token returns:

```json
{ "errors": [{ "code": "899.S00.401.00", "message": "Authentication failed. Missing, invalid, or expired credentials." }] }
```

This was confirmed by direct comparison: replaying an older (still JWT-valid) token consistently returned this 401 on `GET`/`POST /invoice-service/1.0.0/invoices`, while logging in fresh and immediately retrying the exact same call succeeded every time. This also explains earlier-observed intermittent 401s on the list endpoint during development — they coincided with a second login (e.g. a concurrent `curl` test) happening against the same shared account.

**Practical implication:** since this is a shared sandbox credential, logging in from a second tab/device/tool invalidates whichever session logged in first. Always use the session from the most recent login; don't reuse an older captured request/cookie once a newer login has happened. This is sandbox/account behavior, not an application bug.

Because of this, the invoice list screen may show "No invoices found" or a red error banner (surfacing the upstream message) depending on the sandbox's state at demo time — the list Server Component intentionally catches this and renders the error inline rather than crashing the page. Worth flagging to the 101 Digital contacts if it persists; the fix is entirely on the gateway/environment side.

## Testing

Unit tests (Vitest + React Testing Library) cover:

- Zod validation schemas and the form-to-payload mapper.
- The invoice query-string builder and list-response normalizer.
- The identity service (token exchange + profile/org-token extraction, including both response shapes).
- Both Route Handlers (validation short-circuits before calling upstream, success, and upstream-error passthrough), with `fetch` and the session/service modules mocked.
- The login form (client validation, success redirect, server error surfacing).

Run with `npm test`.
