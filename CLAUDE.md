# otvori (qr-menu) — project conventions

Multi-tenant QR table-menu SaaS for restaurants. npm-workspaces monorepo driven by Turborepo.
Product name: **otvori** (lowercase in running text and in the wordmark; "otvori.menu" when referring to the service or the
domain). Tagline "Skeniraj. Otvori. Naruči." (EN "Scan. Open. Order."); the concept is *opening* — the code opens the menu,
the venue opens its doors — never napkins. Public menus live on `https://{slug}.otvori.menu`, the admin CMS on
`app.otvori.menu`, the API on `api.otvori.menu`, the marketing site on the apex. Brand assets come from
`design/otvori-brand.html` (Claude Design export, markup in the `__bundler/template` script tag): the mark is a QR finder
square whose right side has swung open (32-unit grid, frame stroke 3.2, inner square 8, door hinged at x=24.5), the wordmark
is lowercase "otvori" in Libre Baskerville **400**, plum `#7A3E48`, paper `#F7F2EB`, ink `#1F1A17`; the favicon tile is the
mark at 75 % on a plum square with radius 7/32. The CMS uses `components/Wordmark.tsx` (`OtvoriMark` + `Wordmark`), the menu
app inlines the mark in `components/Footer.tsx`, the PDF QR sheet draws the same paths with
`apps/api/assets/fonts/LibreBaskerville-Regular.ttf`, the marketing site has `components/brand/Mark.tsx` + `Wordmark.tsx`
(icons and OG images via `scripts/assets.mjs`; its palette is cream / terracotta / dark green, not plum — see "Marketing site"),
the CMS icons via `scripts/make-icons.mjs`.

**Historical identifiers that deliberately keep old names** (renaming them would break existing installs, sessions and
saved browser state for no user-visible gain): the repo and npm scope (`qr-menu`, `@qr-menu/*`), env var names, the refresh
cookie `tabla_refresh`, every `tabla.*` localStorage / sessionStorage key, the service-worker cache name `tabla-cms-shell-*`,
and the demo passwords `tabla1234`. The GitHub repo (`MihajloZivkovic1/otvori`), the compose project name, the volume
names and the Postgres role/database are `otvori` since 2026-10-29 (`deploy/rename-to-otvori.sh` did the production move). Anything a user can read — UI copy, mail, PDF, titles,
manifests, docs, image names, domains, the superadmin seed `admin@otvori.menu`, the mail sender `otvori <zdravo@otvori.menu>`
— says otvori.

## Layout

| Path | What | Status |
| --- | --- | --- |
| `packages/shared` | Constants, Zod request schemas, response DTO schemas + inferred types, `resolveText()` | Phase 1 (done) |
| `apps/api` | Express 5 API (Sequelize 6 + sequelize-typescript, Postgres 16) | Phase 1 (done) |
| `apps/menu` | Public guest menu (React 19 + Vite 8 + Tailwind v4) | Phase 2 (done) |
| `apps/cms` | Admin CMS (React 19 + Vite 8 + Tailwind v4, react-router data router, TanStack Query, react-hook-form) | Phase 3 (done) |
| `apps/web` | Marketing site at the apex (Next.js 16 static export, React 19, Tailwind v4, Framer Motion) | Phase 5, rebuilt 2026-12 |
| `deploy/` | Production stack for one 1 GB droplet: compose file, two Dockerfiles, Caddyfile, deploy/backup/restore scripts, README | Phase 4 (done) |
| `docs/` | `PRE-DEPLOY-AUDIT.md` (Phase 9a audit), `octopos.md` (what the Octopos API does + open questions), `DEMO.md` (end-to-end demo script), `PERMISSIONS.md` (owner/service route matrix, Phase 11) | Phase 9–11 |

`apps/api/src`: `config/` (env), `db/` (sequelize instance, `models/`, `migrations/`, `seeders/`),
`modules/<name>/` (`router.ts`, `controller.ts`, `service.ts`, `schemas.ts`; `promotions/` adds `active.ts`), `middleware/`, `utils/`, `scripts/`
(`create-superadmin.ts`), `app.ts`, `index.ts` (connects, runs migrations when `MIGRATE_ON_START`, listens, graceful SIGTERM).
Tests live in `apps/api/test`.

`apps/cms/src`: `main.tsx` (QueryClient → I18nProvider → ToastProvider → AuthProvider → RouterProvider, SW registration), `router.tsx`
(route tree, lazy pages), `pages/` (one file per screen, `auth/` for login/register/forgot/magic/reset/change-password, `admin/` for the
superadmin area, `PromotionsPage.tsx` + `PromotionEditorPage.tsx`, `ErrorPages.tsx`), `components/ui/` (primitives incl. `DataTable`, `Tabs`), `components/shell/` (sidebar, top bar, tab
bar, layouts, guards, command palette, global keys), `components/admin/` (admin shell, venue pages, onboarding wizard),
`components/account/` (account menu, profile), `components/audit/` (shared audit list), `components/{menu,tables,branding,settings,orders,promotions}/`,
`lib/` (api, auth, queries, admin, account, impersonation, i18n, theme, undo, storage, format, screens, slug, crop, download, color, notify),
`hooks/`, `styles.css`. Tests in `apps/cms/test`.

`apps/menu/src`: `main.tsx` (QueryClient, `BrowserRouter`, re-applies the cached tenant theme before first paint), `App.tsx`
(routes `/r/:slug/t/:table`, `/r/:slug/*`, `/t/:table` and `*`), `pages/MenuPage.tsx` (the one screen: data, locale, theme, events, sheet routing),
`components/` (Header, CategoryBar, CategorySection, ItemRow, ItemSheet, OfflineScreen, MenuSkeleton, Footer, Chips, LogoTile, icons,
PromotionsHost, PromotionModal), `promotions/` (the four promotion templates + `PromotionView`, plain CSS, exported to the CMS as
`@qr-menu/menu/promotions`), `hooks/` (useMenu, usePromotions, useActiveCategory, useLockBodyScroll, useFocusTrap), `lib/` (api, tenant, session,
locale, i18n, format, theme, events, promotions), `styles.css` (tokens + Tailwind). Tests live in `apps/menu/test` (vitest + Testing Library, jsdom; `helpers.tsx` has the
menu fixtures, a fetch mock and `renderMenu()`).

## Commands

```bash
npm run db:up                 # Postgres 16 in Docker (POSTGRES_PORT=5433 npm run db:up to change the host port)
cp apps/api/.env.example apps/api/.env   # then edit DATABASE_URL etc.
npm run build -w @qr-menu/shared         # api imports shared from packages/shared/dist (turbo does this automatically)
npm run migrate               # umzug up      (apps/api: npm run migrate / migrate:undo / migrate:status)
npm run seed                  # demo data (dev only; real venues are created in the CMS at /admin/restaurants/new); re-runnable
npm run create-superadmin:dev -w @qr-menu/api -- admin@x.y 'password'   # dev; prod image: npm run create-superadmin (dist)
npm run dev                   # turbo: shared tsc --watch + api tsx watch (+ vite apps)
npm run typecheck             # all workspaces (apps/web runs `next typegen && tsc --noEmit`)
npm run lint                  # eslint in every workspace
npm test                      # every suite, turbo --concurrency=2 (api needs Postgres; uses "<db>_test" or TEST_DATABASE_URL)
OWNER_PASSWORD=… npm run seed:fabrika -w @qr-menu/api -- --logo logo.png   # the real Fabrika Kafeterija venue (scripts/fabrika-menu.ts); replaces slug "fabrika"
npm run seed:fabrika -w @qr-menu/api -- --photos-only   # live venue untouched; items without a photo get theirs from scripts/fabrika-photos.ts
npm run seed:fabrika -w @qr-menu/api -- --photos-only --replace-category Kafa   # re-sync one category with the list, over existing photos
npm run seed:fabrika -w @qr-menu/api -- --sync-menu [--category Vino] [--prune]   # live venue kept; seed text/prices/variants written by Serbian name; --prune removes items the seed no longer lists
OWNER_PASSWORD=… npm run seed:living-room -w @qr-menu/api      # the real Living Room 21 venue (scripts/living-room-menu.ts + its own photos); --sync-menu / --photos-only [--replace-category Doručak] like Fabrika, --branding-only = logo colours
```

Fabrika's own photos live in `apps/api/assets/fabrika-photos/` (800×800 JPEGs, pre-cropped around the dish because the item
pipeline centre-crops), mapped by Serbian item name in `scripts/fabrika-photos.ts`; the full seed attaches them too.
Living Room 21's photos live in `apps/api/assets/living-room-21/photos/` the same way (`scripts/living-room-photos.ts`; a
name used in two categories gets the photo on both items).

`@qr-menu/shared` is a compiled package: consumers import `dist/`. After editing shared, rebuild it (or keep `npm run dev` running).

## Stack rules

- Node 22, TypeScript strict, **ESM everywhere** (`"type": "module"`, `module: NodeNext`, relative imports end in `.js`).
- TypeScript **5.9.3**, pinned exactly in every workspace (typescript-eslint and ts-api-utils do not support
  TS 6/7; a nested `typescript@6` in the lockfile is a regression). Decorators are legacy `experimentalDecorators` with `useDefineForClassFields: false`.
  `emitDecoratorMetadata` is **off** (tsx/esbuild cannot emit it) → every `@Column` declares its `DataType` explicitly.
- Express 5: async handlers may `throw`; rejections reach the error middleware. No try/catch boilerplate in controllers.
- Validation: **every** request body/query is parsed with a Zod schema from `@qr-menu/shared` (`schema.parse(req.body)` in the controller).
  Route params that are ids go through `uuidParam()`. `ZodError` → 400.
- Error shape is always `{ error: { code, message, details? } }` (`utils/errors.ts`, `middleware/error.ts`).
  400 validation, 401 auth, 403 membership/role, 404 not found, 409 conflict (`EMAIL_TAKEN`, `SLUG_TAKEN`, `TABLE_NUMBER_TAKEN`), 413/415 uploads, 429 rate limit.
- Logging: pino (`utils/logger.ts`), pino-http per request with custom serializers: only `id`, `method`, `url` (with
  `?token=` and `/magic-link/<token>` redacted by `stripTokenParam()`) and `remoteAddress` for the request, only `statusCode`
  for the response — never headers (Authorization, Cookie, Set-Cookie). Never `console.log` in app code.
- `GET /api/health` → `{ ok, db, version }`; `ok:false` + 503 when the 2 s Postgres ping fails. `version` = `APP_VERSION` env
  (the git short SHA baked into the Docker image; `dev` when unset).
- Migrations only (umzug + Sequelize QueryInterface, `src/db/migrations/*.ts`); **never** `sequelize.sync()`.
  Migration names are stored without extension so `.ts` (dev) and `.js` (dist) agree. `MIGRATE_ON_START` (default on in
  production, off elsewhere) makes `index.ts` run pending migrations before listening, so the container needs no init step.

## Tenant isolation (non-negotiable)

- Admin routes are `/api/admin/restaurants/:restaurantId/...`. `requireMembership()` resolves the membership of the
  authenticated user for the `:restaurantId` route param and stores `req.membership`.
- `POST /api/admin/restaurants` `{ name }` is the one admin route without a `:restaurantId`: it creates another venue (unique
  slug, own 14-day trial) with the caller as owner. Gate: the caller owns a venue on plan `pro` or is a superadmin, otherwise
  403 `PLAN_REQUIRED`. `createRestaurantWithOwner()` in `modules/restaurants/service.ts` is shared with `POST /api/auth/register`.
- Services take `restaurantId` as an explicit argument (from `restaurantIdOf(req)`), and **every query filters by it**.
  The restaurant id is never read from the request body.
- **Owner vs service routes (Phase 11, matrix in `docs/PERMISSIONS.md`)**: the single `requireOwner` guard answers
  403 `ROLE_REQUIRED` to staff and, when the venue has an owner PIN, 403 `PIN_REQUIRED` to an owner request without a
  valid `X-Elevation` token. Owner = prices, item/category create/edit/reorder/delete, images, tables create/edit/
  delete, QR files, branding, settings, modules, payment/POS config (reads included), team, audit log, delete venue.
  Service (both roles) = reading, `PATCH /items/:id/availability`, table block, orders, calls, SSE, cash, fiscal
  retry/manual, analytics. `requireOwnerRole` (role only, no PIN) exists for `/security/*`.
- Superadmins pass membership checks as implicit owners (support use), skip the PIN, and get `/api/superadmin/*`. The CMS never
  uses that implicit path: a superadmin enters a venue through **impersonation** (Phase 13, below).

## Data conventions

- DB columns are `snake_case`; model attributes and all JSON over the wire are `camelCase` (`price_cents` ↔ `priceCents`).
  Sequelize `underscored: true` does the mapping.
- Prices are integers in minor units (`priceCents`; 250,00 RSD = 25000).
- Translatable text is JSONB keyed by locale: `{ "sr": "...", "en": "..." }` (`TranslatedText`). Public endpoints resolve it
  with `resolveText(text, locale, restaurant.defaultLocale)`; admin endpoints return the raw object.
- Allowed allergens `ALLERGENS` = G, M, E, N, S, F, C, Se; tags `TAGS` = vegan, spicy, new; locales `LOCALES` = sr, en (all in shared).
- `RestaurantSummaryDto` (memberships in `/me` and auth responses) carries `city`, `logoUrl`, `primaryColor`; `SuperadminRestaurantDto`
  carries `city`, `logoUrl`, `primaryColor` too, so switchers and the superadmin index can render branded tiles without extra requests.
- Effective availability = `isAvailable && (unavailableUntil == null || unavailableUntil < now)`; DTOs expose `isEffectivelyAvailable`.
  `PATCH /items/:id/availability`: `{available:true}` clears, `{available:false}` is indefinite,
  `{available:false, until}` sets `isAvailable=true` + `unavailableUntil` (`'tomorrow-06:00'` = next 06:00 in the restaurant time zone).
- `restaurants.updated_at` is bumped (`touchRestaurant()`) by every service that changes categories, items, variants or tables.
- Item variants are nested in item create/update payloads with replace-all semantics. `variantLabel` (translated, nullable,
  migration `20261030000000-item-variant-label`) names the group on the guest's sheet ("Vrsta kafe", "Ukus"); null = the
  menu app's default "Veličina / Size". The CMS shows the field (with preset chips) under the variants table once a variant exists.
- Reorder endpoints (`PUT .../reorder`) accept `{ ids: [...] }` or a bare array; send the complete ordered list
  (for items: all items of one category).
- Timestamps in DTOs are ISO strings. Time-zone math uses `utils/time.ts` (Intl based, no date library).

## Auth

- Access token: HS256 JWT (`JWT_ACCESS_SECRET`, default 15 min) in `Authorization: Bearer`.
- Refresh token: opaque random token, stored as SHA-256 hash in `auth_tokens` (type `refresh`), sent as httpOnly cookie
  (`tabla_refresh`, path `/api/auth`, SameSite=Lax, Secure in production). `POST /api/auth/refresh` rotates it;
  reuse of a consumed token revokes all of the user's sessions.
- Magic links and password resets are one-time `auth_tokens` rows (15 min / 1 h). `utils/mailer.ts` picks the provider from
  `MAIL_PROVIDER`: `log` (dev/test; messages are also collected in `outbox`) or `resend` (Resend REST API with `RESEND_API_KEY`,
  no SDK). Links point at `APP_URL/auth/magic?token=` and `APP_URL/auth/reset?token=`.
- `POST /register` creates user + restaurant (slug from the name, made unique with `-2`, `-3`, …) + owner membership; 14-day trial.
- `/forgot-password` and `/magic-link` answer 200 immediately; the mail is sent detached (`void …catch`) so neither the
  response time nor a provider failure reveals whether the account exists.
- Production refuses to start with `MAIL_PROVIDER=log` unless `ALLOW_LOG_MAIL=1`, and with a `JWT_ACCESS_SECRET` shorter
  than 32 characters or containing a placeholder word. The seed refuses to run in production unless `ALLOW_SEED=1`.

## Public menu

- `GET /api/public/:slug/menu?locale=sr` or, host-based, `GET /api/public/menu` with `Host: {slug}.<suffix>` where the suffix
  comes from `PUBLIC_MENU_BASE_URL` (`http://{slug}.localhost:5174` in dev, `https://{slug}.otvori.menu` in prod).
- Only when `published_at` is set and status ≠ `suspended`; hidden categories and categories without items are omitted;
  unavailable items are included with `isAvailable:false`. Response has `Cache-Control: public, max-age=30`.
- `POST /api/public/:slug/events` with `{type:'scan', sessionId, tableNumber?}` or `{type:'item_view', sessionId, itemId}`
  (rate-limited per IP). A repeated scan from the same session within 30 min is ignored; item views attach to the session's
  latest scan (one is created if missing). Table QR codes encode `PUBLIC_MENU_BASE_URL/t/<tableNumber>` (`utils/public-url.ts`;
  the menu app still accepts the older `?t=<tableNumber>`).

## Feature flags, branches and production (Phase 10)

**`main` is production.** Every push to `main` that passes CI is built into images and deployed to the droplet by
`.github/workflows/deploy.yml`. Online payment is **not released**: payment/POS work continues on **`feature/payments`**
and merges to `main` only behind the flag below — CI's `npm run check:flags` (`scripts/check-feature-defaults.mjs`)
fails the build if `FEATURE_PAYMENTS` ever defaults to true in the API schema, the shared defaults, `.env.prod.example`,
the compose file, the Caddy Dockerfile or the Deploy workflow.

- **Global flags**, separate from the per-venue modules: env `FEATURE_PAYMENTS` (default **false**) and `FEATURE_POS`
  (default **true**). Shared: `packages/shared/src/features.ts` (`FeatureFlags`, `DEFAULT_FEATURE_FLAGS`,
  `moduleAvailable(features, module)`, `visibleModules(modules, features)`). API: `config/features.ts` (`features`,
  `featureEnabled()`, `moduleOn(restaurant, module)` — use it instead of `hasModule()` inside the API — `dtoModules()`,
  `setFeaturesForTests()`). Exposed by `GET /api/health` (`features`) and the auth-less `GET /api/config`
  (`{ version, features }`, `max-age=60`) that the CMS reads at startup (`lib/config.ts` → `useAppConfig()`).
- **Flag off ⇒ the module does not exist in that deployment**: every DTO masks it (`RestaurantDto`,
  `SuperadminRestaurantDto`, `PublicMenuDto.restaurant.modules`, `PublicOrderDto.payments.enabled`), `requireModule()`
  and `requireFeature()` answer **404** on its routes (payment-config, order payment, guest payments, POS config/sync),
  the bank webhook `/api/webhooks/payments/*` and the `/dev/pay` simulator are not mounted, the reconcile job / POS
  queue are not started, and a superadmin PATCH silently drops that module (the stored value is left alone, so a
  masked round-trip from the drawer never flips it). CMS: `useRestaurantContext().hasModule()` already includes the
  flag; the Modules page shows "Not available yet" instead of the mailto, the superadmin drawer disables the switch.
  Menu app: nothing to do — it only ever sees the masked payload. Marketing site: the Caddy image still
  receives the build arg `FEATURE_PAYMENTS` (GitHub variable `vars.FEATURE_PAYMENTS`, exposed as
  `PUBLIC_FEATURE_PAYMENTS`), but the rebuilt site has **no online-payment copy at all** — nothing reads the variable
  until that copy is written (`apps/web/test/content.test.ts` asserts the copy never mentions payment).
- **Mocks can never run in production**: `env.ts` forces `PAYMENTS_MOCK` and `POS_MOCK` to false when
  `NODE_ENV=production` (with a warning), and `app.ts` mounts `/dev/pay` only outside production *and* with the
  payments feature on. Tests: `apps/api/test/features.test.ts`, `apps/cms/test/features.test.tsx`,
  `apps/web/test/content.test.ts`; the API suite runs with `FEATURE_PAYMENTS=true` (vitest env) and flips it per test.
- **Storage in production = AWS S3** bucket `otvori-media` (eu-central-1), IAM user `otvori-api` limited to that
  bucket, bucket policy making `restaurants/*` public-read, `backups/*` private. `S3_ENDPOINT` empty ⇒ AWS (regional
  endpoint, virtual-hosted URLs, **no per-object ACL**); `S3_PUBLIC_BASE_URL` is the base of every image URL
  (`S3_PUBLIC_URL` is the older alias). DigitalOcean Spaces (or any S3-compatible service) stays available by setting
  `S3_ENDPOINT`, which switches `ACL: public-read` back on (`utils/storage.ts`: `s3ClientOptions`, `s3PublicBase`,
  `s3ObjectAcl`; `test/storage.test.ts`). `deploy/backup.sh` / `restore.sh` use the plain aws CLI against the same
  bucket (`--endpoint-url` only when `S3_ENDPOINT` is set).

## Restaurant modules (Phase 9b)

Per-venue feature switches so the CMS stays a plain QR menu by default: `restaurants.modules` JSONB
`{ ordering, payments, pos }` (all `false` for new venues; the migration switched `ordering` on for venues whose
`ordering_mode` was not `off`). Shared: `packages/shared/src/modules.ts` — `MODULES`, `restaurantModulesSchema`,
`DEFAULT_MODULES`, `hasModule(restaurant, key)`, `effectiveOrderingMode(restaurant)` (= `orderingMode` only while
`modules.ordering`, else `off`), `OWNER_TOGGLABLE_MODULES` (= `['ordering']`).

- **Who toggles what**: owners `PATCH /admin/restaurants/:id { modules: { ordering } }` (the schema is `strict`, so
  `payments`/`pos` from an owner are a 400); superadmins `PATCH /superadmin/restaurants/:id { modules: {…} }` for any
  module (they need contracts: bank e-commerce for payments, Octopos API access for POS). `modules` is in
  `RestaurantDto`, `SuperadminRestaurantDto` and `PublicMenuDto.restaurant`; the public `orderingMode` is already the
  effective one.
- **API gating** (`middleware/modules.ts`): `requireModule('ordering')` on `/orders`, `/requests`, `/sse-token`,
  `/events` (after the SSE token guard) and `/tables/:id/block` → 403 `MODULE_DISABLED` with `details.module`; guest
  `POST /orders` and `POST /requests` answer 403 `MODULE_DISABLED` without the module (`ORDERING_DISABLED` only when the
  module is on and the mode is off). `GET /analytics` returns `ordering: null` without the module. A venue with every
  module off behaves exactly like the pre-Phase-6 app.
- **CMS**: `useRestaurantContext().hasModule(key)`; `OrderingProvider` is idle unless `effectiveOrderingMode !== 'off'`,
  which hides the Orders nav item / tab / badge, the Home card, the Tables block controls, the More → Analytics row and
  the Analytics card in one place. Settings shows a "Modules" card linking to `settings/modules` (`pages/ModulesPage.tsx`:
  one card per module with status pill, explanation, requirements, the owner's `Switch` for ordering or a
  "Contact us to enable" mailto for payments/POS; staff see the switch disabled) and the Ordering card only with the
  module on. The superadmin drawer has a switch per module. Switching the module on swaps the ordering provider to its
  live tree, which remounts the page under it (tests re-query after the toggle).
- **Menu app**: `MenuPage` derives the mode with `effectiveOrderingMode()` too, so a payload without the module never
  shows "+", the cart or the call bar.
- Tests: `apps/api/test/modules.test.ts`, `apps/cms/test/modules.test.tsx`, the module-off case in
  `apps/menu/test/ordering.test.tsx`; fixtures carry `modules`, and the CMS helpers `orderingMode()` / `liveOrdering()`
  switch the module on together with the mode.

## Owner PIN, team and audit log (Phase 11)

Reality: one shared phone/tablet at the bar, signed in as the owner, used by waiters. Everything lives in
`apps/api/src/modules/{security,team,audit}/`, shared `packages/shared/src/security.ts` (+ `schemas/{security,team,audit}.ts`),
CMS `components/security/`, `components/settings/{SecurityCard,TeamCard}.tsx`, `pages/AuditLogPage.tsx`,
`pages/auth/{InvitePage,JoinPage}.tsx`, `lib/elevation.ts`. Tests: `apps/api/test/{permissions,pin,team,audit}.test.ts`,
`apps/cms/test/{security,team}.test.tsx`.

- **Owner PIN**: `restaurants.owner_pin_hash` (bcrypt; 4 digits; `weakPinReason()` rejects the 20 most common PINs
  (`COMMON_PINS`), repeated digits and straight runs). Set/change/remove with the account password
  (`PUT`/`DELETE …/security/pin`), never with the PIN itself. `RestaurantDto.pinSet`.
- **Elevation**: `POST …/security/unlock { pin | password, window: '1'|'5'|'15'|'session' }` → `ElevationDto`
  (`utils/jwt.ts` `signElevationToken`: `type:'elevation'`, `rid`, `sid`, `win`; TTL = window, capped at
  `PIN_LIMITS.maxTokenMinutes` = 15; `session` tokens are renewed by `POST …/security/extend`). Bound to the sign-in:
  `auth_tokens.session_id` is kept across refresh rotations and rides in the access token as `sid` (`req.user.sessionId`);
  the elevation's `sid` must match. Sent as header `X-Elevation`. A password sign-in / reset returns
  `AuthResponseDto.elevations` for every owned venue with a PIN (default window 5 min). Superadmins skip the gate.
- **Lockout** (`modules/security/lockout.ts`, in-memory, single instance like the SSE bus): 5 wrong attempts per
  sign-in **and** per venue → 15 min (`423 PIN_LOCKED { lockedUntil }`; `401 PIN_INVALID { attemptsLeft }` before);
  every attempt and lockout is an audit row (`auth.pin_failed` / `auth.pin_lockout`); the second lockout within 24 h
  (counted from the audit log) mails every owner (`sendPinLockoutAlert`). `resetPinLockouts()` for tests.
- **CMS**: `lib/elevation.ts` keeps the token per venue in memory + `sessionStorage['tabla.cms.elevation.<rid>']`
  (reload keeps it, closing the tab locks); `api()` adds `X-Elevation` for `/api/admin/restaurants/<rid>/…` and, on
  403 `PIN_REQUIRED`, asks the `ElevationProvider` (mounted by `RestaurantLayout`) to open the `PinKeypad` and replays
  the request once; 401 `PIN_INVALID` / `INVALID_CREDENTIALS` never trigger a refresh or sign-out. `useElevation()`
  = `{ pinSet, locked, elevation, ensureElevated, lock }`, `useGuard()` = `{ locked, guard(fn) }` wraps owner entry
  points (Add item, edit, reorder, categories, tables, print, Settings/Branding save) so the keypad opens before the
  action; `LockGlyph` marks those controls while locked; `LockStatus` is the top-bar pill / phone strip with Lock /
  Unlock. The keypad remembers the window in `localStorage['tabla.cms.unlockWindow']`; "Password" on the keypad
  unlocks with the owner's password. Staff never see owner controls (menu = switches only, tables = share/copy/block).
- **Team**: `team_invites` (kind `email` = one-time token hash, 7 days, mail `sendTeamInvite` → `APP_URL/auth/invite?token=`;
  kind `code` = plain 6-digit join code, 24 h, one active per venue). `GET/POST/DELETE …/team/*` (owner, PIN-gated),
  `GET /api/auth/invite/:token` (preview) + `POST /api/auth/invite { token, name?, password? }` and
  `POST /api/auth/join { code, name, email?, password }` end in a session. Join without e-mail → synthetic sign-in
  `<handle>@<slug>.staff.otvori.menu` (`STAFF_EMAIL_SUFFIX`; `TeamMemberDto.hasRealEmail`; such accounts get no mail).
  The last owner can neither be demoted nor removed (`409 LAST_OWNER`). `memberships.daily_digest` is the per-member
  digest opt-in (`PATCH …/security { dailyDigest }`). Seed: Kafeterija has staff `marko@kafeterija.rs` / `tabla1234`; no PIN is seeded.
- **Audit log** `audit_log` (restaurant, user + name/e-mail snapshots, role, `elevated`, action, entity type/id/label,
  `before`/`after` JSONB diff, ip). Actor comes from `AsyncLocalStorage` opened by `requireMembership()`
  (`modules/audit/context.ts`); services call `audit.record()` (never throws) after the change commits, with
  `audit.diff()` for changed keys only (availability stores both fields in full). Actions: `AUDIT_ACTIONS` (menu,
  tables, settings, configs, `order.accept|reject|deliver|cash|fiscal_*`, `request.done`, `auth.login` per venue with
  the method, PIN events, `team.*`). `GET …/audit-log` (owner) with `kind` (`AUDIT_KINDS`; `prices` = item rows whose
  `after` has `priceCents`/`variants`/`priceChanges`), `action`, `userId`, `from`/`to`, pagination + the `users`
  list; `priceChange` is derived (`isPriceChange()`). Retention `pruneAuditLog()` every 6 h (`AUDIT_LIMITS.retentionDays`
  = 90). CMS: Settings → Protection card (PIN, digest switch, link) and `settings/history` (`AuditLogPage`: kind chips,
  who, dates, price rows highlighted, PIN failures tinted).
- **Daily digest** (`modules/audit/digest.ts`, every 15 min): per venue, once per local day at/after 07:00
  (`restaurants.digest_sent_on`), to opted-in members with a real e-mail, only when yesterday had entries; subject
  `"<venue> · Juče: 3 promene cena, 1 novi artikal, 2 pogrešna PIN-a"` (`digestSummary()`, Serbian plurals via
  `srPlural()`) with the history link. `runDailyDigest(now)` is the testable entry point.

## Superadmin area, onboarding and admin polish (Phase 13)

Reality: one operator sets venues up for their owners. Code: `apps/api/src/modules/superadmin/` (`service.ts` restaurants +
impersonation, `members.ts`, `users.ts`, `activity.ts`, `system.ts`, `search.ts`, `onboarding.ts`), `modules/menu-import/`
(spreadsheet import), `modules/auth/account.ts`, `utils/xlsx.ts`; shared `packages/shared/src/admin.ts` +
`schemas/{superadmin,account}.ts`; CMS `components/admin/`, `pages/admin/`, `lib/{admin,impersonation,account,i18n,theme,undo}.ts`.
Tests: `apps/api/test/{superadmin,onboarding,account}.test.ts`, `apps/cms/test/{admin-shell,onboarding}.test.tsx`. Design
decisions and the open TODO list: `docs/ADMIN-UX-REVIEW.md`.

- **Routes**: the CMS admin area is `/admin/{restaurants,users,activity,system}` with its own shell
  (`components/admin/AdminShell.tsx`: no venue switcher/nav/publish pill; entering it clears `lastRestaurant` and any
  impersonation). `/superadmin` redirects there. `/admin/restaurants/:id/:tab?` (overview, members, plan, billing, activity,
  danger), `/admin/restaurants/new` and `/admin/restaurants/:id/setup/:step` (wizard).
- **Impersonation ("Open as owner")**: `POST /api/superadmin/restaurants/:id/impersonate` → `ImpersonationDto` with a
  60-minute access token (`IMPERSONATION_LIMITS.ttlMinutes`) whose `imp` claim names the one venue. `requireAuth` reads it as
  `isSuperadmin: false` + `req.user.impersonation`, `requireMembership` refuses any other venue (403 `IMPERSONATION_SCOPE`),
  `/api/superadmin/*` and `/api/auth/{me PATCH,change-password,sessions}` refuse it, every issue is an `auth.impersonate`
  audit row and later rows name the superadmin (role `superadmin`). The owner's password and sessions are never touched.
  CMS: `lib/impersonation.ts` keeps it in memory + `sessionStorage['tabla.cms.impersonation']`; `api()` sends it instead of
  the own token on `/api/admin/restaurants/<rid>/…` and renews it on 401; `RestaurantLayout` requests one automatically for a
  superadmin who is not a member (so `/r/:id` links work) and shows `ImpersonationBanner` ("Prijavljen kao vlasnik lokala X ·
  Nazad u admin"); the sidebar switcher's `AdminVenueList` (all venues, grouped by status, searchable) always goes through it.
- **Superadmin API** (`requireSuperadmin` + `adminActorContext` so `audit.record()` works): restaurants list
  (`superadminListRestaurantsQuerySchema`: search over name/slug/city/owner e-mail, status/plan/module/onboarding filters,
  `sort`/`dir` over `RESTAURANT_SORT_KEYS`, pages of 50), `POST /restaurants` (wizard step 1, no owner, `onboardingStep: 2`),
  `GET/PATCH/DELETE /restaurants/:id` (`SuperadminRestaurantDetailDto`: members, invites, counts, billing; PATCH takes venue
  fields, plan, modules, `billingNote`, `paidUntil`, `adminNotes`, `onboardingStep`), `GET /slug-check?slug=`,
  members (`POST` attaches an existing account by e-mail or creates one with an admin-typed password +
  `mustChangePassword` + `phone`; `PATCH/DELETE :membershipId` with `LAST_OWNER`; `POST /invites`), users
  (list/search, `PATCH`, `reset-password` / `magic-link` → link returned + mailed when the address is real,
  `password` (set directly), `deactivate` / `activate` → `users.deactivated_at`, every session revoked, 401
  `ACCOUNT_DEACTIVATED`; last superadmin and self are protected), `GET /activity` (global audit log,
  `audit_log.restaurant_id` is nullable for platform rows, `kind=admin`), `GET /system` (`SystemStatusDto`: db, build,
  flags, mail/storage, mocks, counts, POS/payment queues, failed register jobs) + `POST /system/pos-jobs/:id/retry`,
  `GET /search?q=` (⌘K), `POST /restaurants/:id/menu/copy`, `POST /restaurants/:id/welcome-email`.
- **Onboarding wizard** (4 saved steps, `restaurants.onboarding_step`, resumable from the list badge "SETUP n/4", the venue
  page and the finish screen): venue → owner (`components/admin/MemberForm.tsx`, password generator from
  `PASSWORD_GENERATOR`, kept only in `sessionStorage['tabla.cms.onboarding.<id>']` for the welcome mail) → plan & modules →
  setup (bulk tables `POST /tables/bulk { count, prefix, startAt? }`, logo + colour, spreadsheet import, copy menu) → done
  (Open as owner, QR sheet PDF, welcome e-mail in Serbian: login URL, e-mail, the password or a 7-day set-password link, the
  admin's name/e-mail/`users.phone`, `WELCOME_STEPS_SR`). Every wizard action is also on the venue page ("Setup actions").
- **Spreadsheet import** (owner route, also the menu editor's "Import from spreadsheet"): `GET …/menu/import/template.csv|xlsx`,
  `POST …/menu/import/preview` (multipart `file`, CSV with `,` or `;` or XLSX, sniffed by bytes) → `MenuImportPreviewDto` with
  per-row errors, `POST …/menu/import { rows, existing: merge|skip }`. Columns `MENU_IMPORT_COLUMNS` with Serbian/English
  header aliases; prices "1.290,50" / "1,290.50" / "650 RSD"; allergen and tag names. `utils/xlsx.ts` reads and writes XLSX
  without a dependency (zip + SpreadsheetML, first sheet, shared/inline strings). Audit `menu.import`, `menu.copy`,
  `table.bulk_create`.
- **Account** (`/api/auth`): `PATCH /me` (name; e-mail with `currentPassword`), `POST /change-password` (clears
  `mustChangePassword`, signs other devices out, answers a fresh session), `GET/DELETE /sessions[/:id]`
  (`SessionDto` from `auth_tokens.session_id` + `ip`/`user_agent`). Revocation **expires** refresh tokens instead of marking
  them used, so a stale device presenting one gets `TOKEN_EXPIRED` rather than tripping reuse detection against the live
  session. `UserDto.mustChangePassword` makes `RequireAuth` show `ChangePasswordPage` before the app. `users.last_login_at`
  is set on every sign-in.
- **Polish** (Phase 13c, details in `docs/ADMIN-UX-REVIEW.md`): `DataTable` (sticky header, sort, keyboard rows,
  "Showing 1–50 of 212"), filters in the URL, `useDirtyGuard` + `useSaveShortcut` (⌘S), undo toasts for item/category/table
  deletes (`lib/undo.ts`: optimistic removal, request after 6 s, flushed on `pagehide`), ⌘K palette + `?` help + `g` jumps
  (`components/shell/GlobalKeys.tsx`), account menu (`components/account/`), CMS language EN/SR for the shell
  (`lib/i18n.tsx`, `localStorage['tabla.cms.locale']`) and theme (`lib/theme.ts`, `localStorage['tabla.cms.theme']`,
  `data-theme` on `<html>`), 403/404/500 pages, readable API errors (`errorMessage()` code map), silent refresh a minute
  before expiry, `localStorage['tabla.cms.lastPath.<userId>']` for "/" and re-login.

## Promotions (Phase 14)

Venue announcements on the guest menu: a cocktail card, a happy hour, tonight's special. Code: `apps/api/src/modules/promotions/`
(`active.ts` active-now, `service.ts`, `controller.ts`, `router.ts`), model `db/models/promotion.model.ts`, migration
`20261101000000-promotions`; shared `packages/shared/src/promotions.ts` + `schemas/promotions.ts`; menu app `src/promotions/`
(templates) + `components/PromotionsHost.tsx` / `PromotionModal.tsx` + `lib/promotions.ts`; CMS `pages/Promotions{,Editor}Page.tsx`
+ `components/promotions/` (`draft.ts`, `PromotionPreview`, `TemplatePicker`, `MenuItemPicker`, `fields/*`). Design reference for the
drink list: `design/cocktail-menu.pdf`. Tests: `apps/api/test/promotions.test.ts` (active-now unit tests incl. the cross-midnight case,
routes, tenant isolation), `apps/menu/test/promotions.test.tsx`, `apps/cms/test/promotions.test.tsx`.

- **Entity** `promotions` (restaurant CASCADE, `title`, `template` enum `drink_list | featured_items | deal | notice`, `content` JSONB
  validated per template by the shared discriminated union `promotionBodySchema` (`{ template, content }`), `display` enum
  `modal | banner | card`, `accent_color` (null = the venue's `primaryColor`), `priority` (default 0, higher first), `is_active`,
  `starts_at` / `ends_at`, `recurrence` JSONB `{ weekdays (ISO 1 = Monday … 7), from 'HH:mm', to 'HH:mm' }` in the venue's time zone
  (`to` at or before `from` = past midnight), `style` JSONB `{ textColor?, backgroundColor?, pillPosition?: 'right'|'left', pillColor?, pillStyle?: 'solid'|'outline', pillTextColor? }`
  (migration `20261102000000-promotion-style`; null = template defaults; applied as `--promo-text` / `--promo-bg` inline on `.promo-root` (the `.promo` tokens read them through
  `var()` fallbacks, so never redeclare them on `.promo`), as the banner / card colours, and the pill's corner, colour and solid /
  outline look (`promotionChrome()` in the menu's `lib/promotions.ts`)), `link_url` + `link_label` (migration
  `20261103000000-promotion-link`; optional outbound http(s) link ≤ 500 chars, `promotionLinkUrlSchema`, rendered by
  `PromotionView` under every template as the `.promo-cta` button, `target=_blank rel=noopener`, label = `linkLabel` or
  `t.promo.openLink` "Saznaj više / Learn more"; the CMS display step has "Link (URL)" + "Button text", the label field is
  disabled until a URL is typed and is sent as null without one), `image_url`). Content shapes (`PromotionBody`): drink_list `{ subtitle?,
  logoText?, entries: { name, lines[], menuItemId? }[], columns: 1|2, variant?: 'poster'|'simple'|'chalk', icons?: 'cocktails'|'none' }`
  (`poster` = the printed card, `simple` = title across the top without icons, `chalk` = dark board with light type; entries picked
  from the menu copy name + description lines and keep the id), featured_items `{ intro?, items: { menuItemId, badge? }[] }` (1–3), deal `{ headline, description?, priceCents, oldPriceCents?,
  menuItemId? }` (prices in minor units like everywhere else), notice `{ headline, body }`. Limits in `PROMOTION_LIMITS`.
- **Active now** (`isPromotionActiveNow()` in `active.ts`, pure `inRecurrenceWindow()` in shared): `is_active` AND start/end bounds AND,
  with a recurrence, the wall clock in the venue zone (`utils/time.ts` `zonedParts`) is inside a window — a window that crosses midnight
  also matches the small hours of the *next* day through the previous weekday. DTOs carry `isActiveNow`; the CMS derives the status
  chip with `promotionStatus()` (`active | scheduled | expired | off`).
- **Admin API**: scoped `GET/POST /admin/restaurants/:id/promotions`, `GET/PATCH/DELETE …/promotions/:promoId`, `PATCH …/toggle
  { isActive }`, `POST …/image` (multer + the item-photo pipeline, 800×800 WebP under `restaurants/<id>/promotions/`); reads are
  service-level, every change `requireOwner`. The same handlers are mounted by id at `/admin/promotions/:promoId` (+ `/toggle`,
  `/image`): `requireMembership({ restaurantId })` resolves the venue from the row before the membership check (403 for other
  venues' members). `PATCH` sends `template` + `content` together (a template switch replaces the content in one request; content
  alone is a 400); referenced items must belong to the venue (404). Audit `promotion.create|update|delete|toggle|image` (kind `menu`).
  The CMS always calls the scoped form so `X-Elevation` / impersonation headers attach as usual.
- **Public API** `GET /api/public/r/:slug/promotions` (also `/:slug/promotions` and the host-based `/promotions`, `?locale=`): active-now
  promotions, priority DESC then newest, **at most one `modal`** (the first in that order), each with `items` = the referenced menu
  items resolved in the locale (`name, description, priceCents, imageUrl, thumbnailUrl, isAvailable` — hidden category / unavailable /
  not orderable on POS read as unavailable). `Cache-Control: public, max-age=30` like the menu. Only for published venues.
- **Menu app**: `usePromotions` loads them next to the menu (`['promotions', tenantKey, locale]`, never blocking; a failed or
  non-array response = none). `PromotionsHost`: the `modal` opens once per page load `PROMOTION_LIMITS.modalDelayMs` (600 ms) after
  the menu painted unless another overlay is open or it was dismissed; closing (X, scrim tap, Escape, swipe down ≥ 72 px) records
  `localStorage['tabla.promo.dismissed']` keyed `${id}:${updatedAt}` for 24 h (an owner edit resets it). `banner` = fixed bar above
  the cart bar (`raised`) with title, one-line summary and "Pogledaj"; X collapses it to a pill in the bottom corner
  (`sessionStorage['tabla.promo.collapsed.<id>']`); tapping the pill opens the full view directly and the banner stays collapsed. `card` = `PromotionCard` above the first category (hidden while
  searching). Banner / card open the full view with `?promo=<id>` (pushed with `state.sheet` like `?item=`; "See in menu" swaps it for
  `?item=`). `PromotionModal` is a centred dialog (`aria-modal`, focus trap, body lock); the templates ship as their own chunk,
  prefetched once promotions exist. Accent = `accentColor ?? primaryColor` via `--promo-accent` on `.promo-root`; chrome strings in
  `t.promo` (sr/en), promotion content is single-language.
- **Templates** live in `apps/menu/src/promotions/` and use plain CSS (`promotions.css`, `promo-*` classes, host tokens with
  guest-palette fallbacks) so the CMS renders the very same components: `apps/menu/package.json` exports
  `"./promotions"` → `src/promotions/index.ts` and the CMS depends on `@qr-menu/menu` (Vite/TS resolve the TSX source; nothing
  in that folder may import `lib/api`, the router or `import.meta.env`). `DrinkList` reproduces `design/cocktail-menu.pdf` at
  390 px (vertical title, three line-art drinks, rounded panel, two columns left/right-aligned, the venue's logo text; on desktop
  a tall portrait card centred in the modal).
- **CMS**: sidebar "Promotions" (SR "Promocije", `g p`, under More on phones). `PromotionsPage` lists title, template, display,
  status chip (Active / Scheduled / Expired / Off), the active switch (optimistic `PATCH …/toggle`), edit, delete with confirm.
  `PromotionEditorPage` (`promotions/new`, `promotions/:promotionId`) = three steps: template (four cards rendering the real
  templates with sample content), content (per-template fields, `MenuItemPicker` grouped by category for drink list / featured /
  deal, photo upload for saved non-drink-list promotions) next to a **live 390 px phone preview** (`PromotionPreview` wraps
  `PromotionView` in the guest light palette), then display mode, accent (venue colour default + presets + hex), background and text colour (presets + hex,
  "default" = the template's own), the collapsed pill's corner, solid / outline style, colour and text colour (banner only; hex fields are `HexInput`, local state so partial input is typeable), priority, active, date range and the weekly recurrence
  (weekday chips + from/to); the drink list step also picks the look (Poster / Simple / Chalkboard) and the icon switch. The draft (`draft.ts`) keeps every template's content so switching
  back loses nothing; saving validates with `createPromotionSchema` and sends the whole form (create or PATCH). Query keys
  `['promotions', rid]`. The CMS chrome stays plum; the tenant accent only appears inside the preview.
- Seed: the demo venues get no promotions (owners build their own). The real Fabrika venue gets the "Cocktail Menu" drink list
  (`scripts/fabrika-promotions.ts`: accent `#E8453C`, banner, two columns, the twelve cocktails from the reference, logo text
  "Fabrika Kafeterija") and the owner's delivery notice "Sva pića mogu za poneti i dostava preko Alidede" (title copied from
  the live row so the upsert finds it; `linkUrl` = `FABRIKA_DELIVERY_URL` alideda.rs page, label "Naruči dostavu") from
  `seed:fabrika`, which upserts them by title (style is left alone); `seed:fabrika -- --promo-only` adds/refreshes only the
  promotions on the live venue without replacing its menu.

## Online payment (Phase 9c)

Model: Serbian IPS instant payments through the venue's own bank e-commerce gateway (OTP eCommerce; Monri WSPay later).
The venue holds the merchant contract and receives the money; otvori creates a payment, shows the QR / deep link and
receives the webhook. Everything lives in `apps/api/src/modules/payments/` (`providers/` = `types.ts` interface,
`mock.ts`, `otp.ts` skeleton, `index.ts` registry; `config.ts` stored config + DTO + decrypted credentials; `service.ts`
domain; `controller.ts` + `router.ts`; `simulator.ts` the dev "bank" page; `reconcile.ts` interval job; `hooks.ts`
"order became paid" hooks for Phase 9d).

- **Entities**: `orders.payment_status` `unpaid | pending | paid | failed | cash` (+ `tip_cents`, `paid_amount_cents`
  (total + tip), `paid_at`, `provider_ref` = latest attempt) and the Phase 9d fiscal columns (`fiscal_status`
  `none | pending | issued | failed`, `fiscal_invoice_number`, `fiscal_verification_url`, `fiscal_receipt_text`,
  `fiscal_error`, `pos_ref`); `payments` = one row per attempt (`provider`, `provider_ref` unique per provider,
  `status` `pending | paid | failed | expired`, `base_cents`, `tip_cents`, `amount_cents`, `qr_payload`,
  `deep_link`, `expires_at`, `paid_at`, `raw`); `restaurants.payment_config` JSONB `{ provider, merchantId,
  secretEncrypted, tipPresets, receiptEmailEnabled }`. Secrets at rest: AES-256-GCM (`utils/crypto.ts`) with
  `PAYMENTS_ENCRYPTION_KEY` (required in production, derived from the JWT secret elsewhere); DTOs only carry
  `hasSecret`. Shared: `packages/shared/src/payments.ts` (`PAYMENT_STATUSES`, `PAYMENT_LIMITS` = tip ≤ 50 %, 10-minute
  QR, reconcile after 2 min, poll 3 s; `canPayOrder()`, `tipCentsFor()`) and `schemas/payments.ts`.
- **`PaymentProvider`** (`providers/types.ts`): `createPayment({ order, amountCents, tipCents, currency, description,
  callbackUrl, credentials })` → `{ providerRef, qrPayload, deepLink?, expiresAt }`; `parseWebhook(req, lookupSecret)`
  verifies the signature with the venue's secret (looked up by the reference in the unverified body) and maps to
  `{ providerRef, status: paid | failed | expired, amountCents, paidAt, raw }`; `getStatus(ref, credentials)`;
  `testConnection(credentials)`. Credentials are per venue and passed per call; providers are stateless.
  `paymentProvider(key)` refuses `mock` unless `PAYMENTS_MOCK=true` (and production refuses to start with it).
- **Mock provider + simulator** (`PAYMENTS_MOCK=true`): `qrPayload` = `deepLink` = `API_URL/dev/pay/<ref>`. Scanning
  the QR with any phone opens the simulator page ("Plati 660 RSD" / "Odbij"); the page POSTs to
  `/dev/pay/<ref>/confirm`, which signs a webhook body (hex HMAC-SHA256 over the exact JSON bytes with the venue's
  decrypted secret, header `X-Mock-Signature`) and sends it to `API_URL/api/webhooks/payments/mock` like a bank would;
  the outcome is also kept in memory so the reconciliation poll finds it if the HTTP hop fails. Guest UI
  "Otvori aplikaciju banke" opens the same page, so a one-phone demo works too. The seed gives Kafeterija
  `provider: mock`, merchant `DEMO-KAFETERIJA`, secret `demo-secret`, tips 0/5/10/15. End-to-end script: `docs/DEMO.md`.
- **Guest API** (session-bound like orders): `POST /api/public/:slug/orders/:id/payments { tipPercent }` → 201
  `PublicPaymentDto` (`ref, status, baseCents, tipCents, amountCents, currency, qrPayload, deepLink, expiresAt,
  paidAt`); allowed only with the payments module (403 `MODULE_DISABLED`), a configured provider (503
  `PAYMENT_PROVIDER_UNAVAILABLE`) and an `accepted`/`delivered` order that is not `paid`/`cash` (409
  `PAYMENT_NOT_ALLOWED`). A still-valid pending attempt with the same tip is returned again; a different tip retires
  it and starts a new one. `GET …/payments/:ref` = the attempt (a pending one past `expiresAt` reads as `expired` and
  the order goes back to `unpaid`). `PublicOrderDto` carries `paymentStatus`, `tipCents`, `paidAmountCents`,
  `paidAt`, `payments: { enabled, tipPresets, receiptEmailEnabled }` and the fiscal trio.
- **Webhook** `POST /api/webhooks/payments/:provider` (no auth; raw body kept by `express.json({ verify })` as
  `req.rawBody`): bad signature → 401 `INVALID_SIGNATURE`; otherwise `{ received: true }` at once and the result is
  applied on `setImmediate`. `applyPaymentResult()` is idempotent under row locks: a final attempt never changes,
  except that `paid` always wins (money moved) even for an attempt we expired; the amount must be ≥ the requested
  one; the order's `paymentStatus` only follows its latest attempt; `order.updated` is published and
  `runPaidOrderHooks()` fires once per order. Unknown references are acknowledged and logged.
- **Reconciliation** (`startPaymentReconcileJob()` in `index.ts`, every 60 s): pending attempts older than 2 min →
  `getStatus`; still pending past `expiresAt` → `expired`.
- **Staff**: `PATCH /admin/restaurants/:id/orders/:orderId/payment { paymentStatus: 'cash' }` (both roles; 409 over
  an online payment); `GET/PATCH /payment-config` (`updatePaymentConfigSchema`: provider, merchantId, write-only
  `secret`, tipPresets ≤ 6 of 0–50 (0 always kept), receiptEmailEnabled; PATCH + `POST /payment-config/test` owner
  only). `OrderDto` carries the payment + fiscal fields and `providerRef`. Analytics `ordering` gains
  `paidOnlineCount`, `paidOnlineCents` (without tips), `tipsCents`. Webhook/public routes answer `no-store`.
- **Menu app**: `pages/OrderPage.tsx` shows "Plati telefonom" when `payments.enabled && canPayOrder()`, "Plaćeno ✓
  · uklj. napojnicu …" / "Plaćeno kešom" afterwards; `components/PaymentSheet.tsx` (lazy) = tip chips (presets),
  amount, QR (`components/QrCode.tsx`, `qrcode-generator`), "Otvori aplikaciju banke" (deep link), countdown, polling
  every 3 s until paid / failed / expired with retry; copy in `t.pay`. Tests `test/payment.test.tsx`.
- **CMS**: `components/orders/PaymentChip.tsx` (Unpaid / Paying… / Paid · IPS · tip / Payment failed / Cash) in the
  order card header and the Today rows; "Cash" on in-progress and delivered-unpaid orders (`useMarkOrderCash`); live
  through the existing `order.updated` stream. Settings → `components/settings/PaymentCard.tsx` (owner, module on):
  provider, merchant ID, write-only secret, tip presets, receipt-mail switch, Test connection, SIMULATOR badge when
  `paymentConfig.simulator`. Analytics card gains "paid online", amount and "tips" tiles. Tests
  `test/payments.test.tsx`. Query keys `['paymentConfig', rid]`.

## POS integration — Octopos (Phase 9d)

Accepted orders open on the venue's register; an online payment closes them with a fiscal receipt. What the Octopos
API does (and what it leaves open) is in `docs/octopos.md`; the end-to-end demo script is `docs/DEMO.md`. Code:
`apps/api/src/modules/pos/` (`providers/types.ts` interface, `octopos.ts`, `mock.ts`, `index.ts`; `config.ts`;
`service.ts`; `queue.ts`; `controller.ts` + `router.ts`).

- **`PosProvider`**: `testConnection(credentials)`, `fetchProducts(credentials)` → `PosProduct[]` (code, name, group,
  priceCents, taxLabel, active), `sendOrder({ order, lines, externalId, tableName })` (Octopos: `POST /weborder` with
  `TableName` and no `Payments`), `closeOrder({ …, payment: { kind: instant | cash, amountCents }, closeMode, openRef })`
  (`POST /weborder` with `Payments: [{ FiscalPaymentTypeId: 6 | 1, Amount }]`, `FiscalReceiptData.ReturnTextualRepresentation`,
  `ExternalId` `otvori-<orderId>` — `otvori-dev-<orderId>` on mock / sandbox), `getFiscalReceipt(ref)`. Prices on the
  wire are dinars, ours minor units. Every response is Zod-parsed and treated as untrusted. `posProvider('mock')` only
  with `POS_MOCK=true` (production refuses to start with it). The mock register logs `[pos] would open/close …`,
  keeps `mockPos.calls()` and returns fake receipts (`MOCKPFR0-MOCKPFR0-001`, a `sandbox.suf.purs.gov.rs` URL).
- **Config** `restaurants.pos_config` JSONB `{ provider, baseUrl, apiKeyEncrypted, tableMapping { ourTableId: TableName },
  sendOrdersToPos, closeOnPayment, printOnClose, closeMode: 'reuse-external-id' | 'new-receipt' }` (API key encrypted like
  merchant secrets; DTO `posConfig` has `hasApiKey`). `GET/PATCH /admin/restaurants/:id/pos-config`, `POST …/test`
  (owner; module `pos` → 403 `MODULE_DISABLED` otherwise). `closeMode` exists because the docs do not say how an order
  opened on a table is closed (docs/octopos.md, open question 1).
- **Menu ↔ POS**: `menu_items.pos_product_code` (`posProductCode` in item schemas/DTOs; the editor has the field with a
  warning and the table a "NO POS CODE" tag). `GET …/pos/products` = preview (`create` = codes not in the menu,
  `update` = mapped items whose register price differs, `missing`, `unmapped`), `POST …/pos/sync { createCodes,
  updateCodes, categoryId? }` applies the reviewed rows (new items go to a hidden "Sa kase" category). With
  `sendOrdersToPos` on, items without a code are `isAvailable: false` on the public menu and 409 `ITEM_UNAVAILABLE`
  at order time (`orderableOnPos()` in `modules/public/service.ts`).
- **Flow & queue**: `pos_jobs` (type `send_order | close_order`, status `queued | running | done | failed`, attempts,
  next_run_at, last_error, payload). `onOrderAccepted` (`modules/ordering/hooks.ts`) → `send_order` when
  `sendOrdersToPos`; `onOrderPaid` (`modules/payments/hooks.ts`) → `close_order` with the **pre-tip** amount when
  `closeOnPayment` and `orders.fiscal_status = pending`. `startPosQueue()` (index.ts) runs `runDuePosJobs()` every 10 s:
  jobs are claimed `FOR UPDATE SKIP LOCKED`, retried after 30 s / 2 m / 10 m / 30 m / 2 h (`POS_LIMITS.retryDelaysSeconds`),
  then `failed` → `fiscal_status = failed` + `fiscal_error`; success stores `pos_ref`, `fiscal_invoice_number`,
  `fiscal_verification_url`, `fiscal_receipt_text` and publishes `order.updated`. Failures never touch the paid state.
  Staff `POST …/orders/:id/fiscal/retry` re-queues. Hooks are registered once by `registerPosHooks()` in `createApp()`.
- **Guest**: `PublicOrderDto` carries `fiscalStatus`, `fiscalInvoiceNumber`, `fiscalVerificationUrl`,
  `fiscalReceiptText`; `components/FiscalReceipt.tsx` shows the number, a QR of the verification URL, "Otvori račun"
  and "Pošalji na mejl" (`POST …/orders/:id/receipt-email { email }` → `sendFiscalReceipt()` in the mailer; only
  when `payments.receiptEmailEnabled`).
- **CMS**: `components/orders/FiscalChip.tsx` (issued · last 8 chars / pending… / "Fiscal receipt pending — issue it
  at the register" + Retry) on in-progress cards and Today rows; Settings → `components/settings/IntegrationsCard.tsx`
  (provider, base URL, write-only API key, close mode, three switches, table mapping editor, Test connection, Sync
  products → `PosSyncModal.tsx` review with checkboxes), MOCK REGISTER badge when `posConfig.simulator`.
- **Mixed orders** (first round by phone, second typed at the register): the integration is one-way, so before a
  payment attempt `registerMismatch()` (`modules/pos/service.ts`) reads the opened order back
  (`PosProvider.getOrder()` = Octopos `GET /weborder/{id}`, BillItems resolved to codes through the product list; the
  mock keeps what it received plus `mockPos.addLiveLines()`) and compares codes and quantities; any difference → 409
  `POS_MISMATCH` with `details { extra, missing }` and the guest copy "plati ceo račun kod konobara". An unreachable
  register does not block. A paid order can no longer be `rejected` (409 `PAYMENT_NOT_ALLOWED`; refunds happen at the
  register). Staff `POST …/orders/:id/fiscal/manual` = "Receipt issued at the register": `fiscal_status = manual`,
  the close job is marked done (no retry, no duplicate receipt), the guest sees no receipt block.
- **Sandbox & tests**: the public sandbox token (`.env` `OCTOPOS_SANDBOX_AUTH`, base `https://sandbox.octopos.rs/api`)
  can read `GET /product` but every `POST /weborder` answers 401, so `apps/api/test/pos.test.ts` runs `fetchProducts`
  live when the auth is set and the write path only against the recorded samples in `test/fixtures/octopos/`
  ("fixture-only"); the full accept → pay (simulator webhook) → close → receipt → e-mail flow runs against the mock
  register. CMS `test/pos.test.tsx`, menu `test/payment.test.tsx` ("fiscal receipt").

## Table ordering (Phase 6)

Guests send orders / call the waiter from the public menu; staff handle them on their phone in the CMS. No payment:
orders are messages to staff, not transactions. API code lives in `apps/api/src/modules/ordering/` (`service.ts` domain,
`controller.ts` guest + staff handlers, `router.ts` staff routers, `events.ts` in-process bus, `sse.ts` stream + token
guard, `expiry.ts` interval job); guest routes are mounted in `modules/public/router.ts`, table blocking in `modules/tables`.

- **Restaurant flags** (`PATCH /admin/restaurants/:id`, owner only; all of it only effective while `modules.ordering`): `orderingMode` = `off` (default, view-only) |
  `call_waiter` (call/bill buttons only) | `order` (guests order; calls included); `orderingPaused` + `pausedMessage`
  (≤ 120 chars). Paused = the menu shows the banner and hides "+" / cart, `POST /orders` → 409 `ORDERING_PAUSED`;
  calls keep working. Both flags are in `RestaurantDto` and in `PublicMenuDto.restaurant`; because the public menu is
  cached for 30 s (HTTP + query staleTime) a mode/pause change reaches open guest menus within about a minute, while
  the API enforces it immediately (a stale client gets the 409/403 and refetches).
- **Entities**: `orders` (restaurant_id, table_id SET NULL + `table_number` snapshot, session_id, status, `number` =
  daily sequential per restaurant in its time zone (assigned under `SELECT … FOR UPDATE` on the restaurant row, shown as
  "#142"), guest_name ≤ 40, note ≤ 200, total_cents (always computed server-side; the client's total is ignored), locale,
  rejected_reason, created/updated/accepted/delivered/closed_at), `order_items` (menu_item_id / variant_id SET NULL,
  `name` JSONB snapshot in the guest locale + restaurant default locale, variant_name, unit_price_cents, quantity,
  line_note ≤ 80, sort_order), `service_requests` (table_id CASCADE + table_number, type `call_waiter|bill`,
  status `open|done`, done_at), `tables.blocked_until`. Indexes on (restaurant_id, status, created_at) and a partial
  index on `new` orders for the expiry job. Orders never touch `restaurants.updated_at` (they are not menu content).
- **Statuses** `ORDER_STATUSES` and the transition table `ORDER_TRANSITIONS` / `canTransitionOrder()` in
  `packages/shared/src/ordering.ts`: `new → accepted | rejected | cancelled | expired`, `accepted → delivered | rejected`,
  final states never change. Guests may only `cancel` while `new`; staff set `accepted | delivered | rejected`
  (`STAFF_ORDER_STATUSES`; `rejectedReason` ≤ 200 only with `rejected`, the guest sees it); `expired` is set by
  `expireStaleOrders()` (every minute via `startOrderExpiryJob()` in `index.ts`, plus lazily when a guest reads a stale
  `new` order) after `ORDERING_LIMITS.expiryMinutes` = 20. Staff status changes are conditional updates on the status
  that was read, so two waiters cannot both accept. Illegal moves → 409 `INVALID_TRANSITION`.
- **Guest API** (`/api/public/:slug/…` and the host-based form; every route needs `X-Session-Id: <uuid>` = the menu
  app's `sessionStorage['tabla.session']`, else 400 `SESSION_REQUIRED`): `POST /orders` `{ tableNumber, items:
  [{ itemId, variantId?, quantity 1–20, note? }] (1–30 lines), note?, guestName?, locale? }` → 201 `PublicOrderDto`;
  `GET /orders/:id` and `POST /orders/:id/cancel` only for the matching session (otherwise 404); `POST /requests`
  `{ type, tableNumber }` → 201 (or 200 when the same type is already open for that table: its `updatedAt` is bumped,
  one card per table and type). Validation at submit: the table must exist (404 `TABLE_NOT_FOUND`) and not be blocked
  (423 `TABLE_BLOCKED`), items must belong to the restaurant, sit in a visible category and be effectively available
  (409 `ITEM_UNAVAILABLE` with `details.itemIds`), a variant is required when the item has variants and must belong to
  it (400), mode must allow it (403 `ORDERING_DISABLED`), max 3 open (`new`/`accepted`) orders per session (409
  `TOO_MANY_OPEN_ORDERS`). Responses are `Cache-Control: no-store`.
- **Staff API** (`/api/admin/restaurants/:id/…`, membership, both roles): `GET /orders?status=new,accepted&since=`
  (no params = open orders ∪ today's, oldest first, `expiresAt` set while `new`), `GET /orders/:id`, `PATCH /orders/:id`
  `{ status, rejectedReason? }`, `GET /requests?status=open` (no params = open ∪ today's), `PATCH /requests/:id`
  `{ status: 'done' }` (idempotent), `POST /tables/:id/block` (30 min) / `DELETE /tables/:id/block`; `TableDto.blockedUntil`
  is null once the block has passed. `GET /analytics` gained `ordering` (orders, accepted rate %, median seconds to
  accept, ordered revenue = accepted + delivered; guest-cancelled orders are excluded everywhere).
- **Real-time**: `POST /admin/restaurants/:id/sse-token` → `{ token, expiresIn: 300 }` (HS256 JWT `type: 'sse'`,
  `rid` = restaurant), then `GET /admin/restaurants/:id/events?token=` (EventSource cannot send headers; the guard
  re-checks the membership on connect and is mounted **before** the bearer-protected scoped router). Events:
  `order.created`, `order.updated`, `request.created`, `request.updated` (payload = the staff DTO) and `ping` every
  25 s; the stream sends `retry: 3000`, `Cache-Control: no-cache, no-transform` (Caddy's `encode` honours
  `no-transform`, so the stream is never compressed/buffered; `deploy/Caddyfile*` also proxy `…/events` with
  `flush_interval -1`), `X-Accel-Buffering: no`, and flushes headers immediately. Nothing in the API compresses
  responses. Fan-out is the in-process `orderingBus` (one `EventEmitter`, channel per restaurant): **single API
  instance only** — with several instances `publish()` would also go to Redis pub/sub and every instance would forward
  what it receives to its own streams; the expiry job would run on one instance. Shutdown ends all streams first so
  `server.close()` can finish; clients reconnect.
- **Abuse controls** (`middleware/rate-limit.ts`, in-memory, skipped in tests): `POST /orders` 10 per session and 60 per
  IP per 10 min, `POST /requests` 8 per session and 60 per IP per 10 min, plus the 3-open-orders cap and the staff
  table block (423 "Ordering from this table is temporarily disabled. Please call the waiter."). All limits are in
  `ORDERING_LIMITS` (shared).
- Seed: Kafeterija Dorćol has every module on and runs in `order` mode with a week of orders (mostly delivered, some rejected/expired/
  cancelled), two `new` + one `accepted` right now and two open requests; Bistro Zemun is `call_waiter`.

## Uploads / storage

- multer (memory, 8 MB, JPEG/PNG/WebP/GIF/AVIF/HEIC/TIFF — no SVG) → sharp (`limitInputPixels` 40 MP against decompression
  bombs). Logo: 256×256 palette PNG (`fit: contain`, transparent; PNG because pdfkit cannot embed WebP). Item image: 800×800
  WebP (`fit: cover`) **plus** a 160×160 WebP thumbnail (`…-thumb.webp`, `thumbnailUrl`, null for photos uploaded before
  Phase 9a) that list rows use; the CMS table and the menu rows fall back to `imageUrl`.
- Slugs: `slugSchema` (shared) rejects `RESERVED_SLUGS` (`app`, `api`, `www`, `mail`, …) and `uniqueSlug()` skips them, so a
  venue can never shadow a service subdomain.
- `utils/storage.ts`: S3 driver (AWS when `S3_ENDPOINT` is empty, any S3-compatible service otherwise) when `S3_BUCKET` + keys are set, otherwise local
  `UPLOADS_DIR` served at `API_URL/uploads`. Keys: `restaurants/<id>/logo-<ts>.png`, `restaurants/<id>/items/<itemId>-<ts>.webp`.
- QR: `qrcode` (PNG/SVG); A4 QR sheet via pdfkit with DejaVu Sans (needed for č/ć/đ/š/ž). The venue also has a universal
  QR without a table (`GET /admin/restaurants/:id/qr.png|qr.svg|qr-card.pdf`, owner; the card is one cell of the sheet
  labelled "Meni"/"Menu") — CMS Tables → "Menu QR" (`components/tables/MenuQrModal.tsx`, test `tables-qr.test.tsx`).

## Public menu app (`apps/menu`)

Stack: React 19, Vite 8, TypeScript strict, Tailwind v4 via `@tailwindcss/vite`, React Router 8 (declarative `BrowserRouter`,
`useSearchParams`), TanStack Query 5. No UI kit, icon or animation library; the few SVGs are inlined in `components/icons.tsx`.
Budget: initial JS ≈ 108 KB gzipped (react-dom alone is 64 KB); the item sheet, the cart sheet and the order status page
are lazy chunks (the sheets are prefetched when idle).
Lighthouse mobile on the seeded menu with real photos and a logo uploaded: 97/100/100/100 (the row thumbnails and the
256 px logo are what keep LCP under 3 s on simulated 4G).

### Running it on this machine
```bash
npm run dev -w @qr-menu/api            # apps/api/.env → PORT=3100, Postgres on 5433 (see .env; seed with `npm run seed`)
npm run dev -w @qr-menu/menu           # http://localhost:5174/t/7  ·  http://kafeterija.localhost:5174/t/7  ·  /r/bistro-zemun
```
`apps/menu/.env` (gitignored, copy from `.env.example`): `VITE_API_URL=http://localhost:3100`, `VITE_DEFAULT_SLUG=kafeterija`.
The dev and preview servers listen on 5174 and proxy `/api` to `API_PROXY_TARGET || VITE_API_URL` with the Host header preserved
(`changeOrigin: false`), so `{slug}.localhost:5174` lets the API resolve the slug from the Host exactly like `{slug}.otvori.menu`.
Useful URL bits: `/t/7` table (legacy `?t=7` still works), `?lang=en`, `?item=<itemId>` opens the sheet, `?cart=1` the cart,
`/order/<orderId>` the status page (only readable with the session that placed it).

To reproduce the production same-origin setup (and the Lighthouse run): `VITE_API_URL= npx vite build` then
`API_PROXY_TARGET=http://localhost:3100 npx vite preview --port 4174` in `apps/menu`, open `http://kafeterija.localhost:4174/t/7`,
and run `npx lighthouse <that url>` (mobile is Lighthouse's default).

### Conventions
- **Restaurant resolution** (`lib/tenant.ts` → `resolveTenant`): `/r/:slug` path → host subdomain (`kafeterija.otvori.menu`,
  `kafeterija.localhost`; apex/`www`/IPs/`localhost` give nothing) → `VITE_DEFAULT_SLUG` → none. With a slug the app calls
  `/api/public/:slug/menu`; with none, or when the slug came from the host *and* the API is same-origin, it calls the host-based
  `/api/public/menu` — the URL the production build preloads (`<link rel="preload" as="fetch">`, emitted only when `VITE_API_URL` is empty).
- **API base** (`lib/api.ts`): dev → always same origin (Vite proxy); production build → `VITE_API_URL`, or same origin when empty.
  Errors are `ApiError(status, code)` / `NetworkError`; `menuErrorKind()` maps them to the offline-screen copy
  (`network`, `not-published` = 404 `MENU_NOT_PUBLISHED`, `not-found`, `error`).
- **Shared package**: types (`PublicMenuDto`, …), `pickLocale`, constants come from `@qr-menu/shared`; nothing is redefined.
  Zod never ships to the browser: `publicMenuDtoSchema` is only used behind `import.meta.env.DEV` (shared is `sideEffects: false`).
- **Tokens & theming** (`styles.css`, `lib/theme.ts`): raw tokens on `:root` — `--bg --surface --ink --muted --line --line-strong
  --chip --placeholder --scrim --accent --on-accent` — dark values under `:root[data-theme="dark"]` and, for `theme: auto`,
  under `@media (prefers-color-scheme: dark) :root:not([data-theme="light"])`. `@theme inline` maps them to utilities
  (`bg-canvas text-ink text-muted border-line border-line-strong bg-chip bg-surface bg-placeholder bg-scrim bg-accent text-on-accent`).
  `applyTheme(theme, primaryColor, backgroundColor)` sets `data-theme` (removed for auto) plus `--accent-light` = primaryColor and `--on-accent-light`
  (white vs dark ink by luminance), and the light-appearance surfaces `--bg-light --surface-light --chip-light --placeholder-light`
  from `restaurant.backgroundColor` (shared `lightSurfaces()` in `packages/shared/src/color.ts`: the default cream `#F7F2EB` keeps the
  designed palette, any other light background derives card/chip/placeholder tones from itself; `lightHexColorSchema` refuses
  backgrounds below 0.6 luminance so the dark ink stays readable). Dark mode never changes with it. The CMS Branding page has the
  "Background color" swatches (cream, white, ivory, stone, mist + hex) and `PhonePreview` uses the same helper. On dark surfaces CSS lifts the accent with `oklch(from …)` (50 % toward white, 85 % chroma), which
  reproduces the design's light/dark accent pairs. The accent is only used for chips, the logo tile, the retry button and focus rings,
  never for body text. Light/dark palettes, type sizes and spacing come from `design/Tabla Guest Menu.html`.
- **Fonts**: Google Fonts (Figtree 400/500/600, Libre Baskerville 400/700, `display=swap`) via preconnect + a non-blocking stylesheet
  in `index.html`. Serif = restaurant name, category headings, item names (400 in rows, 700 in the sheet) and the "otvori" wordmark in the footer (400).
- **Error boundary**: `components/ErrorBoundary.tsx` + `lib/stale-chunk.ts` wrap the app; a lazy chunk that vanished after a
  deploy triggers one `location.reload()` (flag `sessionStorage['tabla.chunkReload']`), anything else shows a bilingual reload
  screen instead of a blank page; `main.tsx` also listens to `vite:preloadError`. The CMS has the same pair
  (`components/shell/RouteError.tsx` as the root route `ErrorBoundary`, `lib/stale-chunk.ts`, key `tabla.cms.chunkReload`).
- **index.html** carries a static copy of `MenuSkeleton` inside `#root` (first paint without JS; React replaces it) and the build
  inlines the stylesheet (`inlineCss` plugin in `vite.config.ts`). Keep the static skeleton in sync when `MenuSkeleton` changes.
- **i18n** (`lib/i18n.ts`): UI strings for `sr`/`en` only; menu content arrives resolved from the API. UI locale =
  `pickLocale(?lang ?? localStorage['tabla.lang'], restaurant.supportedLocales, restaurant.defaultLocale)`; the switcher writes
  `?lang` (replace) + localStorage, which changes the query key `['menu', tenantKey, locale]` and refetches (`keepPreviousData`).
  Prices: `formatPrice(cents, currency, locale)` — amount first, currency last ("290 RSD", "1.290,50 RSD"), cents only when non-zero;
  variants show `od/from <lowest variant>`. Serbian plurals via `Intl.PluralRules` ("1 stavka / 2 stavke / 5 stavki").
- **Events** (`lib/events.ts`): `scan` once per tab session and table (`sessionStorage['tabla.scan.<tenant>.<table>']`; the API also
  de-duplicates for 30 min), `item_view` when the sheet opens; `fetch(..., { keepalive: true })`, errors swallowed. Session id = uuid in
  `sessionStorage['tabla.session']`; table = the `/t/:table` route param (fallback `?t=`) persisted in `sessionStorage['tabla.table.<tenant>']`.
- **Sheet**: opened by pushing `?item=<id>` with `state.sheet`, so Back closes it (direct links close with `replace`). Modal dialog:
  body scroll locked (`position: fixed`), focus trapped, Escape closes, focus returns to the row. Unavailable rows render as a
  non-interactive `div` at 45 % opacity with "Danas nije dostupno / Not available today".
- **Category bar**: `useActiveCategory` observes sections with `rootMargin: -61px 0px -55% 0px` (61 = sticky bar height, sections have
  `scroll-mt-[61px]`); taps lock the observer for ~0.8 s so the chip does not flicker; reaching the page bottom selects the last category.
- The last loaded header (name, logo, accent, theme) is cached per tenant in `localStorage['tabla.tenant.<tenant>']` so the skeleton
  and offline screens are branded and returning guests get no light→dark flash.
- **Ordering** (design/ordering-menu.html A1–A6; gated by `restaurant.orderingMode` / `orderingPaused` from the menu payload):
  `order` mode = "+" on available rows (direct add + toast, or the item sheet with variant radio, quantity stepper 1–20 and line
  note ≤ 80), the fixed accent cart bar and the cart sheet (`?cart=1` pushed with `state.sheet` like `?item=`): steppers, order
  note ≤ 200, optional name ≤ 40, inline table field only when no table is known, "Pošalji konobaru". `call_waiter` and `order`
  modes show the call bar (`OrderingBar`: "Pozovi konobara" / "Račun", 60 s cooldown per type persisted in
  `sessionStorage['tabla.call.<tenant>.<type>']`, "Konobar je obavešten" chip); without a table the buttons first open
  `TablePrompt`. Paused (`order` mode only) = banner with `pausedMessage` (or the default copy), no "+", no cart bar, calls still
  work. The cart is `sessionStorage['tabla.cart.<tenant>']` (`lib/cart.ts`: ids + quantity + note only; `priceCart()` re-prices
  against the live menu and drops lines whose item vanished; unavailable lines are dimmed and left out of the payload).
  `POST /orders` goes through `lib/api.ts` with `X-Session-Id`; on success the cart is cleared, the order is remembered in
  `sessionStorage['tabla.orders.<tenant>']` (`lib/orders.ts`, newest first, feeds the "Tvoje narudžbine" header link with the
  open count) and the app navigates (replace) to `/order/:id` (`/r/:slug/order/:id` in the path form). `pages/OrderPage.tsx`
  polls `GET /orders/:id` every 5 s until a final status, renders the three-step progress, the rejection reason, "Otkaži"
  (two-tap confirm, only while `new`), "Naruči ponovo" (re-fills the cart from `menuItemId`/`variantId` and opens it),
  "Pozovi konobara" with the same cooldown, "Nazad na meni", and the session's earlier orders. API error codes map to copy
  in `orderingErrorMessage()` (`ORDERING_PAUSED` shows the venue's own message). Status colours `text-ok`/`bg-ok-soft` and
  `text-bad`/`bg-bad-soft` reuse the vegan/spicy tag tokens; `.pulse-dot` is the live indicator. The accent is additionally
  used for the "+" glyph and the "Tvoje narudžbine" link (controls, not body text).
- Scripts: `npm run dev|build|preview|typecheck|test -w @qr-menu/menu` (same for `@qr-menu/cms`). Root `npm run build` builds shared → api, menu, cms.

## Admin CMS app (`apps/cms`)

Stack: React 19, Vite 8, TypeScript strict, Tailwind v4 (`@tailwindcss/vite`), React Router 8 **data router** (`createBrowserRouter`
in `router.tsx`, every page is a `lazy` chunk, tests mount the same `routes` with `createMemoryRouter`), TanStack Query 5,
react-hook-form + `@hookform/resolvers/zod` with the schemas from `@qr-menu/shared`, `@dnd-kit/core` + `sortable` for reordering.
No UI kit; icons are inline SVGs traced from the design (`components/icons.tsx`). Design sources: `design/Tabla Admin Panel (1).html`
and `design/ordering-cms.html` (waiter screen).

### Running it on this machine
```bash
npm run dev -w @qr-menu/api            # PORT=3100 (apps/api/.env); APP_URL=http://localhost:5173 so magic links land in the CMS
npm run dev -w @qr-menu/cms            # http://localhost:5173 — Vite proxies /api to VITE_API_URL (apps/cms/.env, gitignored)
```
`apps/cms/.env.example`: `VITE_API_URL=http://localhost:3100` (dev proxy target; production builds call it directly, empty =
same origin); `APP_VERSION` (build env, the git short SHA in Docker) versions the service-worker cache. Seed logins: `ana@kafeterija.rs` / `tabla1234` (owner), `admin@otvori.menu` /
`admin1234` (superadmin, no memberships → lands on `/superadmin`).

### Auth flow (`lib/api.ts`, `lib/auth.tsx`)
- Access token lives only in memory (`tokenStore`); the refresh token is the httpOnly cookie the API sets (`credentials: 'include'`).
- `api()` adds `Authorization: Bearer`, and on a 401 calls `POST /api/auth/refresh` **once** (single-flight) and retries; if that
  fails too it clears the token and calls the unauthorized handler → `AuthProvider` goes `anonymous` → `RequireAuth` renders
  `<Navigate to="/login" state={{ from }}>` (no `from` after an explicit sign-out). Public auth endpoints pass `auth: false`.
- `AuthProvider` status: `restoring | anonymous | authenticated`. On load it restores silently via the cookie only when
  `localStorage['tabla.cms.remember']` ("Remember me", default on) or `sessionStorage['tabla.cms.session']` (same tab) is set —
  that is how "Remember me" works, since the API cookie always lives 30 days. `signIn(session, remember)` after
  login/register/magic link/reset; `signOut()` posts `/logout` and clears the QueryClient; `refreshMe()` re-reads `/api/auth/me`.
- Auth screens: `/login` (password, "Email me a magic link"), `/register` (creates user + venue and opens its empty menu),
  `/forgot`, `/auth/magic?token=`, `/auth/reset?token=` (the paths the API mailer links to).

### Routing & active restaurant
- `/` → `HomeRedirect`: last used venue (`localStorage['tabla.cms.lastRestaurant.<userId>']`) → first membership → `/superadmin`
  (superadmins) → `/no-venue`. `/r/:restaurantId/*` → `RestaurantLayout` checks the membership (superadmins pass as owners), loads
  `GET /admin/restaurants/:id`, stores it as last used and provides `useRestaurantContext()` = `{ restaurant, role, isOwner, isMobile }`,
  wrapped in the `ElevationProvider` (owner PIN, Phase 11) and the `OrderingProvider`.
- Screens: `menu` (`?c=<categoryId>` selected category, `?item=<id>|new` opens the editor), `menu/unavailable`, `tables`,
  `orders` (only while the ordering module is on and `orderingMode ≠ 'off'`), `settings/modules`, `settings/history` (audit log, owner),
  `branding`, `analytics` (`?range=7d|14d|30d`), `settings`, `more` (mobile), index = Home on phones / redirect to `menu` otherwise.
  Public: `/auth/invite?token=` (team invite) and `/join` (waiter join code, linked from `/login`).
  `/superadmin` lists every venue (`SuperadminLayout` keeps the last venue in the switcher); clicking a row opens `/r/:id/menu`.
- Venue switcher (`Sidebar` dropdown, `VenueSheet` on phones): tile in the venue's `primaryColor`/logo, city as secondary text,
  and “+ Add a venue” at the end → `AddVenueModal` (name → `POST /api/admin/restaurants` → `refreshMe()` → `/r/:id/menu`).
  `canAddVenue(me)` = owner of a venue on plan `pro` or superadmin; everyone else sees the row disabled with “Available on Pro”.
  Superadmin rows use the same tile (`primaryColor`, `logoUrl`) and show the city.
- Owner-only UI (settings/branding edits, Publish, Delete) is gated with `isOwner`; the API enforces it anyway.
- **Orders / waiter screen** (design/ordering-cms.html B1–B9, English like the rest of the admin): `OrderingProvider`
  (`components/orders/OrderingProvider.tsx`, mounted by `RestaurantLayout`) is idle while `orderingMode === 'off'`; otherwise it
  loads `['orders', rid]` + `['requests', rid]`, opens the SSE stream (`POST /sse-token` → `EventSource(…/events?token=)`,
  fresh token on every reconnect, exponential backoff ≤ 30 s, a watchdog that reconnects after 60 s without a `ping`, refetch on
  `open` and on `visibilitychange`) and applies `order.*` / `request.*` events to the query cache (`upsertOrder` / `upsertRequest`,
  newer `updatedAt` wins). While the stream is down both lists poll every 10 s and the pill says "Reconnecting…". `useOrdering()`
  gives `{ enabled, orders, requests, counts: { calls, newOrders, inProgress, open, badge }, connected, muted, setMuted }` anywhere
  under the venue; outside the provider it is the disabled default. Badge = `new` orders + open calls: on the sidebar / rail
  "Orders" item, the phone tab bar (`[Menu, Tables, Orders, More]`, Analytics moves under More) and the document title
  (`(2) Orders · Kafeterija Dorćol`, set in `AppShell`). `order.created` / `request.created` play `public/sounds/order.wav`
  (generated by `scripts/make-sound.mjs`, cached by the service worker) unless muted (`localStorage['tabla.cms.ordersMuted']`),
  vibrate where supported and show a system notification when the tab is hidden; the permission prompt is requested once, from
  the first tap on the Orders screen. `pages/OrdersPage.tsx`: Calls / New / In progress groups (oldest first), accept / deliver /
  done, the reject sheet with reason chips in the venue's **default menu locale** (the guest reads them; `components/orders/reasons.ts`)
  plus an optional message, the collapsed "Today" history with totals, the empty state, and the desktop three-column board. Home
  gets the open-count card, Settings the owner-only "Ordering" card (`components/settings/OrderingCard.tsx`: mode, pause,
  paused message ≤ 120), Tables "Block 30 min" / "Blocked until hh:mm · Unblock" (both roles) with "#142 new" / "1 call" tags,
  Analytics the "Ordering" card (orders, accepted %, median time to accept, ordered revenue). Query keys `['orders', rid]`,
  `['requests', rid]`; tests stub `EventSource` with `MockEventSource` from `test/helpers.tsx` (jsdom has none, so without the
  stub the provider runs in polling mode).

### Layout & tokens
- `≤640px` = phone (bottom tab bar, full-screen `Sheet`s, swipe rows, `useIsMobile()`); `641–1024px` = 64px icon rail with tooltips
  (`useIsCompact()`); `>1024px` = 240px sidebar. Custom Tailwind breakpoints `tab` (641px) and `wide` (1025px); `max-tab:`/`max-wide:` for the inverse.
- Tokens on `:root` (`--bg --surface --ink --ink-2 --ink-3 --muted --faint --line --line2 --line-strong --accent --on-accent
  --accent-soft`) mapped by `@theme inline` to `bg-canvas text-ink text-ink-2 text-muted text-faint border-line bg-line-2
  bg-accent text-on-accent …`. The accent is always the otvori plum `#7A3E48`; the tenant's `primaryColor` is only used by
  `LogoTile` and the Branding `PhonePreview`. The dark variant (`#141416 / #1C1C20 / accent #B86F7C`) applies via
  `prefers-color-scheme: dark` **on phone widths only** (design frame M4). `a` color is in `@layer base` so utilities override it.
- `--sidebar-w` on `<html>` lets the `Drawer` scrim stop at the sidebar edge (drawers/modals/sheets portal to `<body>`).

### UI primitives (`components/ui`)
`Button` (primary/secondary/ghost/danger/danger-ghost/accent-text; sm 32 · md 36 · lg 40 · xl 44 · mobile 48), `IconButton`,
`Field` + `Input`/`Textarea`/`Select`/`AffixInput` (price with currency suffix), `Switch` (+ presentational `SwitchTrack` for
tappable rows; sizes sm 36×20 / md 40×24 / lg 48×28), `Chip` (allergen glyph pills, ink-filled tag pills), `MiniTag`, `Badge`,
`StatusPill`, `Segmented`, `Drawer` (480px, 420px ≤1024), `Sheet` (`full` M7-style or `bottom`), `Modal` + `ConfirmModal`,
`ToastProvider`/`useToast`, `Skeleton`, `EmptyState` (`page`/`inline`), `Tooltip`, `Menu`. All overlays use `useFocusTrap`
(Tab loop, Escape, focus restore, `[data-autofocus]`) and `useLockBodyScroll`.

### Data layer (`lib/queries.ts`)
Query keys: `['restaurant'|'categories'|'items'|'tables', rid]`, `['analytics', rid, range]`, `['qr', rid, tableId, fmt]`,
`['superadmin','restaurants', query]`. Items are fetched for the whole restaurant once and filtered per category. Optimistic
updates (with rollback + `onSettled` invalidate): availability switch, category hide/show, category/item reorder. Everything else
sets the returned DTO into the cache and invalidates. QR images and the PDF come through `apiBlob()` (bearer token) and object URLs.

### Item editor
`useItemForm` (RHF + `zodResolver(createItemSchema)`, also used for updates) feeds `ItemFields`, rendered by `ItemDrawer`
(desktop) and `ItemSheet` (phone). The default-locale tab edits everything; the other locale edits only name/description.
Prices are typed in major units (`PriceInput` ↔ `priceCents`), variants via `useFieldArray`. A new photo is cropped client-side
(`lib/crop.ts`, square, zoom 1–2) and uploaded to `POST /items/:id/image` after the item is saved. `isAvailable` is only sent when
the switch was touched so a "back at 06:00" state survives an unrelated edit. Closing a dirty form asks to discard.

### Mobile specifics
`SwipeRow` (pointer events, −144px reveal for Edit/Delete), press-and-hold grip reorder (dnd-kit `PointerSensor` delay), FAB,
`UnavailablePage` (one switch per item: off → `{available:false, until:'tomorrow-06:00'}`, on → `{available:true}`, "Turn all on"),
Tables rows expand with Share (`navigator.share`, clipboard fallback), Download and the ordering block, `VenueSheet` switcher,
`InstallHint` (`beforeinstallprompt`, iOS Share hint; dismissal in localStorage). PWA: `public/manifest.webmanifest`, `public/icons/*`,
`src/sw.js` (app shell + the alert sound, never `/api`; emitted as `/sw.js` with the cache name stamped per build by `vite.config.ts`), registered in production builds only.

### Tests (`apps/cms/test`)
vitest + Testing Library in jsdom. `helpers.tsx` has DTO fixtures, `mockApi(state, override?)` (default answers for every
endpoint the shell needs, `statefulItems()` persists availability changes across refetches), `setViewport('desktop'|'tablet'|'mobile')`
(matchMedia stub) and `renderApp(route, { viewport, authenticated })` which mounts the real route tree; an authenticated render
sets the session flag and lets the app restore through the mocked `POST /api/auth/refresh`.

## Marketing site (`apps/web`)

Rebuilt in December 2026 (the Astro site it replaced is in git history up to `main` @ 2026-12-08). Stack: Next.js 16 App
Router as a **static export** (`output: 'export'`, `distDir: 'dist'`, `trailingSlash`), React 19, TypeScript strict,
Tailwind v4 via `@tailwindcss/postcss` (tokens in `app/globals.css` `@theme`), Framer Motion through `LazyMotion` + `m.*`
(`domAnimation` only — no `layout` animations), lucide-react, `next/font` (Fraunces for display, Instrument Sans for text,
latin + latin-ext, fetched from Google **at build time** and self-hosted). No server, no API route, no image optimiser.
`AGENTS.md` in the folder is written by Next and points at the bundled docs in `node_modules/next/dist/docs/` — this Next
has breaking changes, read them before touching framework conventions. Research and the UX audit behind the redesign:
`apps/web/NOTES.md`; run/checks/checklist: `apps/web/README.md`.

```bash
npm run dev -w @qr-menu/web          # http://localhost:4321  ·  /en/  ·  /blog/  ·  /print/qr-card/?venue=…&table=7&qr=https://…
npm run build|preview|typecheck|lint|test -w @qr-menu/web     # build → apps/web/dist (what the Caddy image serves)
npm run assets -w @qr-menu/web       # og.png, og-en.png, icons, favicon.ico with the system Chrome (CHROME_PATH)
```

- **Build env** (same names as before, mapped in `next.config.ts`): `SITE_URL` (canonical, hreflang, sitemap, OG, JSON-LD),
  `PUBLIC_ANALYTICS_SRC` + `PUBLIC_ANALYTICS_DOMAIN` (cookieless tag, emitted by `SiteShell` only when both are set),
  `PUBLIC_QUOTE_ENDPOINT` (contact form POST target; empty = `mailto:`).
- **`lib/site.ts`** holds every outbound link (register, sign in, demo menu `kafeterija.otvori.menu/t/1`, e-mail), brand
  constants and the RSD prices (`pricing.starter|pro.monthly|yearly`, `pro.extraVenue`, `setup.from`); `formatRsd()`
  ("1.490" in both languages), `mailto()`.
- **Copy**: `content/sr.ts` is the source of truth ("ti" tone), `content/en.ts` the translation, both typed by `SiteContent`
  in `content/types.ts` (`getContent(locale)`); components contain no text. `routes` (this language's paths), `langSwitch`,
  `printCard` and `meta.ogImage` are part of the content. The demo menu ("Bašta kod Lipe", fictional) is bilingual: English
  reuses the Serbian one with primary/alt swapped. Social proof is **placeholder** (`placeholder: true` draws a visible
  "Primer" tag). The blog is Serbian only; its chrome strings are `content/blog-copy.ts`.
- **Routes**: two root layouts because `<html lang>` differs — `app/(sr)/` (`/`, `/kako-radi/`, `/cene/`, `/kontakt/`,
  `/blog/`, `/blog/<slug>/`, `/blog/rss.xml`) and `app/en/` (`/en/`, `/en/how-it-works/`, `/en/pricing/`, `/en/contact/`);
  both render `components/layout/SiteShell.tsx` and the shared `components/pages/*`. `app/(print)/print/qr-card/` is the
  bare print layout (noindex). `app/global-not-found.tsx` (`experimental.globalNotFound`) becomes `404.html`.
  `app/sitemap.ts` (hreflang per translated URL, blog posts), `app/sitemap-index.xml/route.ts` (the old sitemap URL kept
  alive as an index — CI also tests for it), `app/robots.ts`, `app/manifest.ts`. Section ids are Serbian in both
  languages (`#kako-radi #sta-dobijas #demo #cene #pitanja`); `#kako` and `#dobijas` remain as legacy anchors.
- **Design**: warm "ugostiteljski" palette — cream `#f6efe3`, paper, terracotta `#a94a24` (`terra-ink #8f3d1c` for
  text), dark green `#1f3a2e`, gold accent. **Terracotta button = the free trial, one per screen**; everything else is an
  outline button or an underlined link (the header button is outline until the hero's own button scrolls away —
  `lib/useHeroPassed.ts`; `StickyCta` is the phone bar, hidden over pricing cards, the closing CTA, the footer and the
  contact page). The mark and the "otvori" wordmark (Libre Baskerville outlined to an SVG path in
  `components/brand/wordmark-path.ts`) are the brand; plum is not used here.
- **Hero "opening the menu"** (`components/hero/`, CSS in `globals.css`): desktop = pure-CSS 3D cover swing (`rotateY`,
  ~1.6 s; rotate the `preserve-3d` parent, fade the faces — opacity on the parent flattens it); phones/tablets = two
  halves slide apart when the phone scrolls into view (`.menu-stage[data-open]`); then `HeroStory` plays scan → menu →
  two items in the cart → "Narudžbina poslata, sto 7" + the waiter toast, once. `prefers-reduced-motion` = no cover, a
  static frame; without JS everything is visible (`<noscript>` rule in `SiteShell`).
- **Sections** (`components/sections/`): Hero, HowItWorks (three scenes in `components/how/StepArt.tsx` that play on
  entry), Features (seven cards with small working demos in `components/features/FeatureVisuals.tsx`), Demo (guest phone
  + waiter phone, `components/demo/InteractiveDemo.tsx`, loaded lazily by `DemoLoader` with a same-size placeholder),
  Setup, Proof, Pricing (`components/pricing/PricingPlans.tsx`: radiogroup toggle, counting prices), Faq
  (`components/faq/FaqAccordion.tsx`, answers stay in the DOM), FinalCta, Roles (`/kako-radi/`), contact form
  (`components/contact/ContactForm.tsx`).
- **Blog**: posts are `content/blog/*.md` (frontmatter `title, description, slug, date, updated?, keyword, category:
  smena|poslovanje|uporedbe, faq[{q,a}]`, validated by `parsePost()` — a mistake fails the build naming the file).
  `lib/blog.ts`: `getPublishedPosts()` (future dates hidden), `readingMinutes()`, `renderMarkdown()` (marked; wraps tables,
  repairs the legacy anchors), `articleSchema()`, `rssFeed()`. Post body styles are the `.post` rules in `globals.css`.
- **`/print/qr-card/`**: 90×90 mm card (`@page` in the component), params `venue`, `logo`, `table`, `qr` (URL to encode,
  SVG via `qrcode-generator`) or `qrImage`, `url`, `lang`; `lib/qr-card.ts` (`cardModel()`, `safeImageUrl()`, `qrPath()`)
  treats every parameter as text or an http(s) image URL only.
- **SEO**: `lib/seo.ts` (`rootMetadata`, `pageMetadata` with hreflang sr-Latn/en/x-default, `basicMetadata`, Organization,
  SoftwareApplication with monthly `UnitPriceSpecification` offers + the free trial, FAQPage, BreadcrumbList), rendered by
  `components/ui/JsonLd.tsx`. `app.`, `api.` and `*.DOMAIN` answer `X-Robots-Tag: noindex` (Caddyfiles): only the apex
  is search content.
- **Root `package.json` `overrides`**: `next → sharp 0.35.5` and `fontkit → @swc/helpers 0.5.23` exist only so that adding
  Next did not raise the versions the API resolves (next lists sharp as an optional dependency it never uses in a static
  export, and pins a newer `@swc/helpers` that npm would otherwise hoist over pdfkit's). Lint is the same ESLint 10 stack
  as cms/menu (not `eslint-config-next`), for the same reason.
- Tests (`test/*.test.ts`, vitest, node): prices/plurals/mailto, content parity sr ↔ en, structured data + metadata +
  sitemap, blog helpers and every post's frontmatter, the print card. Verified in a real browser at 360/390/768/1280/1920;
  Lighthouse mobile 99–100/100/100/100 on every page.
- Deploy: unchanged — `deploy/Dockerfile.caddy` runs `npm run build -w @qr-menu/web` with `SITE_URL=https://$DOMAIN` and
  copies `apps/web/dist` to `/srv/web`, served at the apex; `www.` redirects to the apex.

## Deployment (`deploy/`)

Target: one 1 GB DigitalOcean droplet (Ubuntu 24.04, fra1) running `deploy/docker-compose.yml`: `postgres:16-alpine`
(tuned: `shared_buffers=128MB`, `max_connections=40`, limit 256m), `otvori-api` (limit 256m) and `otvori-caddy` (limit 128m,
the three static builds inside). **Images are built by `.github/workflows/deploy.yml`** (after CI succeeds on `main`) and pushed to
`ghcr.io/<owner>/otvori-api|otvori-caddy:<git short sha>` + `latest`; the droplet only runs `deploy/deploy.sh <tag>`
(`compose pull && up -d`, waits for the API health check, `image prune`). Rollback = `deploy.sh <older tag>`.

- Validate routing changes with `docker run --rm -v $PWD/deploy/Caddyfile.local:/etc/caddy/Caddyfile:ro -e DOMAIN=localhost
  -e ACME_EMAIL=x@y.z caddy:2 caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile` (the production file needs the
  Cloudflare module, so it only validates inside the built image). CI builds both images without pushing.
- Runtime config is `deploy/.env.prod` (gitignored; `.env.prod.example` documents every variable; secrets from
  `openssl rand -base64 48`, the Postgres password `openssl rand -hex 32` because it is embedded in `DATABASE_URL`).
- Caddy (`deploy/Caddyfile`): minimal CSP (`frame-ancestors 'none'; object-src 'none'; base-uri 'self'`) + HSTS on every host,
  `request_body max_size 10MB` and upstream `keepalive 50s` (shorter than Node's 65 s) in front of the API; `app`, `api` and `*`
  must stay DNS-only in Cloudflare (`TRUST_PROXY=1` trusts exactly one hop). Apex = marketing site, `www` → apex, `app.` = CMS SPA + `/api` proxy, `api.` = API, `*.` = menu SPA +
  `/api` proxy; every certificate (incl. the wildcard) via Cloudflare DNS-01 (`CF_API_TOKEN`); zstd/gzip, HSTS and friends,
  `/assets` + `/_next/static` immutable, `index.html`/`sw.js` `no-cache`. `Caddyfile.local` = same routes with `local_certs` for the laptop
  stack (`docker-compose.local.yml`, `DOMAIN=localhost`).
- API in production: `TRUST_PROXY=1`, CORS allowlist = `APP_URL` + `CORS_ORIGINS` (apex, www) + every `{slug}.DOMAIN`, secure
  httpOnly cookies, auth/public-event rate limits, JSON logs, graceful SIGTERM (10 s), migrations on start, `APP_VERSION` = image tag.
- Storage: AWS S3 bucket `otvori-media` (eu-central-1): `restaurants/<id>/…` public through the bucket policy, URLs
  from `S3_PUBLIC_BASE_URL`, `backups/` private. `deploy/backup.sh` (cron, `pg_dump | gzip`, keeps 14 days) and
  `deploy/restore.sh` use the plain aws CLI (Spaces remains possible via `S3_ENDPOINT`; see "Feature flags, branches and production").
- `deploy/README.md` is the full checklist (DNS records, AWS S3, droplet, swap, Docker, secrets, first deploy, superadmin, backups,
  rollback, logs); `deploy/TODO-manual.md` the one-time manual steps.

## Testing

- Root `npm test` = `turbo run test --concurrency=2`: with all five suites in parallel the CMS Testing Library queries time out.
- `apps/api`: vitest + supertest against a real Postgres: `test/global-setup.ts` creates the test DB and runs migrations once;
  `test/setup.ts` truncates all tables before each test. Files run sequentially (`fileParallelism: false`).
- `apps/cms`: vitest + Testing Library in jsdom (`npm test -w @qr-menu/cms`); see "Admin CMS app → Tests".
- `apps/menu`: vitest + Testing Library in jsdom (`npm test -w @qr-menu/menu`). `test/setup.ts` stubs `IntersectionObserver`
  (drive it with `MockIntersectionObserver.instances[i].trigger(...)`), `scrollIntoView`/`scrollTo`, and clears storage;
  `mockFetch(handler)` replaces `fetch` per test and `renderMenu(route)` mounts the app in a `MemoryRouter` with a fresh QueryClient.
- Seed credentials: superadmin `admin@otvori.menu` / `admin1234`; demo owner `ana@kafeterija.rs` / `tabla1234`
  (restaurant "Kafeterija Dorćol", slug `kafeterija`), demo staff `marko@kafeterija.rs` / `tabla1234`; other demo owners use `tabla1234`.

## When adding an endpoint

1. Add the Zod request schema (and DTO if new) to `packages/shared/src/schemas` / `dto.ts`, export from `index.ts`, rebuild shared.
2. Service function takes `restaurantId` explicitly and filters by it; bump `touchRestaurant()` if menu/table content changes.
3. Controller: parse with the schema, call the service, `res.json(dto)`. Router: mount with the right role guard.
4. Add/extend a test in `apps/api/test`. Run `npm run typecheck` and `npm test`.
