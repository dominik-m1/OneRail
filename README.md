# OneRail product catalog

A small React 19 + TypeScript product manager built for the OneRail take-home
assignment. It uses DummyJSON, Tailwind CSS, React Router lazy routes, and
TanStack Query. The interface and source code are in English.

## Run locally

Use **Node.js 26.13.1** and **npm 11.20.0**
Node is enforced through `engines`, `.npmrc`, and `.nvmrc`. For example,
with nvm installed:

```sh
nvm install
nvm use
npm install --global npm@11.20.0
npm ci
npm run dev
```

Open the local URL printed by Vite, normally <http://localhost:5173>.
No API key, environment variables, or backend setup are required.

Demo credentials: **emilys / emilyspass**. The login page can fill these public
demo credentials for you. Authentication calls `POST /auth/login`.

```sh
npm run lint          # ESLint, TypeScript, React Hooks, accessibility rules
npm run format:check  # Prettier verification
npm run typecheck     # Strict TypeScript
npm run test:run      # Integration and unit tests, once
npm test              # Watch mode
npm run test:coverage # Coverage report
npm run build         # Typecheck and production build in dist/
npm run preview       # Preview the production build
npm run check         # Lint, formatting, types, tests and build

npx playwright install chromium # First browser-test run only
npm run test:e2e                 # Desktop + mobile Chromium tests
```

`package-lock.json` is included as a deliverable; use `npm ci` for a reproducible
installation. The app requires a modern browser with `AbortSignal.any` and native
`<dialog>` support. A production SPA host must rewrite unknown application paths
to `index.html`, so direct links such as `/products/1/edit` work.

## Routes and behavior

| Route                | Behavior                                                  |
| -------------------- | --------------------------------------------------------- |
| `/login`             | Validated login, demo credentials, expired-session notice |
| `/`                  | Title/category/price filters, sorting, pagination, CRUD   |
| `/products/new`      | Validated create form with API-loaded categories          |
| `/products/:id/edit` | Edit a remote or locally created product                  |
| `/products/:id`      | Product details and image gallery                         |
| Other paths          | Friendly 404 page                                         |

Catalog state is stored in `q`, `category`, `minPrice`, `maxPrice`, `sortBy`,
`order`, `page`, and `pageSize` URL parameters. Example:

```text
/?q=phone&category=smartphones&minPrice=100&maxPrice=1000&sortBy=price&order=asc&page=1&pageSize=10
```

The URL survives refresh, browser back/forward navigation and visits to product
forms/details, including the global Products and home links. Changes to filters,
ordering or page size reset the page. A page
that becomes empty after an edit or deletion is clamped to the last available
page, with the corrected page reflected in the URL. Invalid numeric URL values
fall back to defaults. Minimum price above maximum price produces a clear
validation message and no matching results. Reset filters also restores the
default ordering and pagination.

Search is a **case-insensitive substring match on the title only**, debounced by
300 ms. Price bounds use the same delay so fractional input is preserved while
typing; Reset cancels pending filter drafts. Sorting supports title and price in both directions. Price bounds are
inclusive. Invalid native numeric input keeps the last committed bound and shows
a field-associated error until corrected, cleared with the keyboard, or reset.
Clearing a price bound removes only that bound and retains the other filters
and ordering. Pagination offers 10, 20 or 50 rows. Prices use USD for this demo.
Product links and action names remain accessible on mobile. Forms have explicit
labels, field-associated errors, keyboard focus rings, and pending states. The
native delete dialog traps focus, initially focuses Cancel, and supports Escape.
Loading, empty, initial-error, stale-data/error and success/error notifications
are handled explicitly. Broken images have a fallback.

## Architecture

```text
src/
  app/
    providers/                AppProviders/, SessionBoundary/, SessionProviders/
    query/                    Query client policy and its tests
    routing/                  Lazy routes, RouteLayout/ and RouteError/
  components/
    atoms/                    Button/, Input/, ProductImage/
    molecules/                FormField/, SearchField/, Pagination/, etc.
    organisms/                CatalogFilters/, ProductList/, etc.
    templates/AppShell/       Authenticated application shell
  features/
    auth/
      api/login/              Authentication requests
      components/             AuthProvider/ (with context), RequireAuth/
      hooks/                  useAuth/, useAuthenticatedSession/
      model/                  session/, login-redirect/
      tests/integration/      Authentication flows
      index.ts                Public authentication API
    products/
      api/products/           Documented DummyJSON requests
      model/                  catalog/, product/, product-form/
      hooks/                  useCatalog/, useCatalogView/, etc.
      components/             ProductForm/, CatalogChangesProvider/
      tests/integration/      Catalog flows
      index.ts                Public product data API
      ui.ts                   Public lazy form UI API
  pages/                      One folder per independently lazy-loaded page
  hooks/useDebouncedInput/    Shared debounced editing state
  config/                     Runtime constants
  lib/                        http/ (with API errors), format/
  styles/                     Shared Tailwind foundations and conventions
  test/                       fixtures/, mocks/, rendering/, setup/
  main.tsx                    Application entry point
e2e/catalog/                  Desktop and mobile catalog browser tests
```

Grouping directories such as `atoms`, `pages`, `hooks` and `model` contain named
modules rather than unrelated implementation files. Every component and page
owns a folder, including small components that currently need only one file:

```text
components/atoms/
  Button/
    index.ts
    Button.tsx
    button-styles.ts
  Input/
    index.ts
    Input.tsx
  ProductImage/
    index.ts
    ProductImage.tsx
    ProductImage.test.tsx
pages/
  ProductsPage/
    index.ts
    ProductsPage.tsx
```

Tests, contexts, types, styles and helpers that belong to one component stay in
its folder. Component consumers import the folder's explicit `index.ts` public
entry, for example `@/components/atoms/Button`; that entry also exposes shared
button styles. Inside a module, import concrete files rather than its own entry
to avoid circular dependencies. Do not add aggregate barrels for entire atomic
levels or all pages. Each lazy route imports its own page folder.

Every custom hook has its own named folder, including context accessors. Pages
export their named implementations as `Component` through the local entry for
React Router lazy loading. Small helpers such as `EditForm` and `Toast` also own
component folders and entries. Pure models, API clients and library utilities
use responsibility folders, for example `model/catalog/` groups URL parsing and
catalog selection, while `lib/http/` groups transport, API errors and transport
tests. Unit tests live beside their implementation; feature-wide integration
suites live in the feature's `tests/integration/` folder. Add further subfolders
when a module gains distinct responsibilities. Application/bootstrap files,
feature public entries, shared styling foundations and tool configuration stay
at their owning level.

Pure functions own catalog merging and selection. HTTP functions know nothing
about React. Hooks connect requests, the query cache, and session-local changes.
Pages compose reusable UI instead of implementing transport or filtering rules.
One pure catalog request descriptor supplies both the remote URL and query key,
so client-only filters cannot accidentally change the cached candidate query.
React Hook Form and Zod share product validation and parsing, while response
schemas validate the external API boundary. There is no custom generic repository
layer, state machine, or extra global state dependency.

## Data fetching, caching and the complete result set

All product and category calls use authenticated `/auth/products…` endpoints and
include `Authorization: Bearer <accessToken>`, including reads, creates, updates,
and deletes of server products. The HTTP client handles JSON, response validation,
a 15-second deadline, cancellation and useful errors. Credentials are omitted;
the app sends the explicit bearer header instead of relying on cross-site cookies.

The server is used for supported candidate selection and ordering:

- Title query: `/auth/products/search?q=…&limit=0&skip=0&sortBy=…&order=…`.
- Category without a title: `/auth/products/category/:slug?limit=0&skip=0&sortBy=…&order=…`.
- Otherwise: `/auth/products?limit=0&skip=0&sortBy=…&order=…`.
- Categories: `/auth/products/categories`; details: `/auth/products/:id`.
- Writes: `POST /auth/products/add`, `PUT /auth/products/:id`, `DELETE /auth/products/:id`.

DummyJSON search can match descriptions, cannot be combined directly with its
category endpoint, and has no documented price-range filter. After fetching all
candidates, the app merges local changes, verifies title-only matching, applies
category and price bounds, re-sorts, then paginates. Local upserts are included even
when their original server version was excluded by a new query. Deleted IDs are
removed before filtering and counting.

**Trade-off:** the documented `limit=0` and `skip=0` parameters deliberately
retrieve the complete candidate set. Page slicing happens locally; sending a
nonzero server page limit and filtering only that page would produce incomplete
results, wrong counts, and incorrect ordering. For this small demo catalog this
is simple and correct. A large catalog needs backend support for combined filters
and persisted writes before switching to true server pagination. Remote sorting
is requested, then repeated after local merging to place edited/created products
correctly, with IDs breaking ties deterministically.

TanStack Query policies:

- Product lists and details are fresh for **10 seconds** for the same query.
- Inactive queries remain cached for **5 minutes**, independently of freshness.
- Stale data refetches on mount, window focus and reconnection. There is no polling
  timer: becoming stale does not itself send a request.
- Manual Refresh explicitly refetches, even if fresh. Successful writes invalidate
  product lists; these actions intentionally override the freshness window.
- Categories are fresh for 5 minutes because they change much less often.
- List keys describe the server candidate query and sort. Client-only price bounds
  and page changes reuse the same data. Category changes also reuse candidates
  while a title search is active; category matching is then local.
- Failed network/server reads retry once. Other 4xx responses and writes do not
  retry. Query signals cancel abandoned reads; failed refetches keep usable data.
- A 401 expires its originating login session and redirects to login. A late
  response from an earlier login cannot expire a newer session, even if its token
  string is identical. HTTP status is preserved for non-JSON error responses. Each authenticated session
  gets a separate query client and change provider; logout discards both.

## Simulated writes and session-local changes

**DummyJSON does not persist product writes.** This limitation is shown in the
interface. Created, edited, and deleted products remain consistent during the
current in-memory app session, across routes and refetches. Refreshing the page
or logging out resets these changes. Authentication can survive a refresh.

The local overlay has two collections, separate from the query cache:

1. `upserts`: the latest complete product by ID, including successful creates and edits.
2. `deleted`: IDs hidden for this session.

A successful, schema-validated request updates this overlay using the submitted
fields, a stable session ID and the first image as thumbnail. Errors leave the
previous product untouched. No optimistic updates are used, so rollback logic is unnecessary.
A refetch replaces the server snapshot while the overlay is reapplied. The
merged result is always filtered before page counts and slicing.

DummyJSON can return the same ID for multiple simulated creates. New products get
unique `local-<uuid>` IDs; the create HTTP response is still validated. They can
be viewed, edited and deleted locally. **Subsequent edits/deletes of these created
products are intentionally local-only**: the remote product does not exist, so a
PUT/DELETE for its simulated ID would fail. Existing server products always use
the documented write endpoints. This is the unavoidable consequence of simulated
creates and is covered by browser tests. Opening a local-product URL after a full
refresh shows an unavailable-product message because session changes were reset.

## Authentication storage

The access token and minimal user identity are kept in React state and
`sessionStorage`. Session storage is scoped to the current tab and preserves login
on refresh. If storage is blocked, the in-memory session still works. Logout
clears storage; malformed stored values are ignored.

**Trade-off:** session storage is readable by JavaScript, so XSS could expose the
token. It is chosen for this standalone demo to balance simplicity and refresh
usability. A production application should use a backend-issued, Secure, HttpOnly,
SameSite cookie and appropriate CSRF protection. No password or refresh token is
stored; refresh-token support is outside the required scope. An expired token
requires another login.

## Tests and verification

The required integration scenario is in
[catalog.integration.test.tsx](src/features/products/tests/integration/catalog.integration.test.tsx):
with category/price filters active, edit a product above the maximum price, verify
it disappears, explicitly refetch the unchanged server data, and verify it stays
hidden with the correct result count. MSW simulates real HTTP boundaries; the test
uses the actual router, pages, forms, providers, queries and mutations.

Additional tests cover title-only matching, combined filters, moving a product to
a different category/query, failed-save preservation, confirmed deletion and
refetch, bearer headers, complete-set sorting/pagination, page correction, login,
logout, expired sessions, 404, form validation, and the 10-second freshness window.
Playwright runs the core filtered-edit/refetch scenario, multiple simulated
creates with duplicate server IDs, local edit/delete, native dialog keyboard
behavior, URL restoration, form keyboard interaction and overflow checks in both
desktop and mobile Chromium. Browser tests always build and start their own production preview on port 4173,
independently of a running dev server. An occupied preview port fails the run
instead of silently testing an earlier build. They mock DummyJSON so they are deterministic
and do not depend on network availability.

Matching session changes remain visible while a new candidate query loads or
fails; a notice explains that the displayed list is incomplete. An existing
product can keep its known category when the category list is unavailable;
creating a product still requires category options. Finishing a save after
leaving the form updates the originating session without redirecting the user
away from a later form or login.

Background detail/category refetch failures retain usable data. A failed detail
refresh keeps the edit form mounted, including unsaved field changes. Notifications
expire independently; unavailable local products do not offer a remote retry.

## Assumptions and next improvement

- English interface, USD display, inclusive price bounds, title substring matching.
- All five product fields are required; images are HTTP(S) URLs, one per line.
  Titles allow up to 200 characters, descriptions up to 5,000; price must be finite
  and nonnegative. Image availability is handled separately from URL validation.
- Changes are isolated to one app tab/session, and reset on refresh or logout.
- No refresh tokens, image uploads, or persistence backend are required.
- This delivery is local, as requested. No public repository is created.

The first improvement I would prioritize is a persistent backend with combined
filtering and authoritative pagination. It would remove the full-candidate fetch
and local-created-product workaround while supporting larger catalogs.

API references: [products](https://dummyjson.com/docs/products),
[authentication](https://dummyjson.com/docs/auth),
[authenticated resources](https://dummyjson.com/docs).
