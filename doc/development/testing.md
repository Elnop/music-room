# Testing Strategy

How the backend and the mobile app are tested. Every epic follows this document; change it through a PR, not per feature.

Subject requirement: IV.8 (tests for each layer). Goal (CAP-3): `make test` runs backend and mobile tests covering the critical paths of each layer, and exits non-zero when one fails. No coverage threshold is enforced, but coverage must not drop below the floor measured before epic #362 (see [Coverage](#coverage)).

## Frameworks

| Layer | Framework | Why |
| --- | --- | --- |
| Backend (services, permissions, utils, routes) | [Vitest](https://vitest.dev) + Node's `fetch` | The backend is ESM (`"type": "module"`, `.js` imports, `@/` aliases); Vitest runs it without Babel or experimental Node flags. Route tests start the Express app on port 0 of `127.0.0.1` and call it with `fetch`, so no HTTP test library is needed. |
| Mobile (stores, utils, components) | [jest-expo](https://docs.expo.dev/develop/unit-testing/) + [@testing-library/react-native](https://callstack.github.io/react-native-testing-library/) | Expo's official preset, with the native modules already mocked. Zustand stores are tested directly, without rendering. |

## Two kinds of backend tests

| | Unit | Integration |
| --- | --- | --- |
| File name | `*.test.ts` | `*.int.test.ts` |
| Location | Next to the file under test | Next to the file under test |
| External services | None: every client is mocked | Local Supabase stack, Redis, real Socket.io server |
| Secrets | None | None: only local-stack keys |
| Command | `npm test` | `npm run test:int` |
| Runs in | `make test`, CI job `test` | `make test-int`, CI job `test-int` |

Unit tests are the default. Write an integration test only for behavior that lives in the database or the wire protocol: RLS policies, constraints, concurrent playlist edits (IV.2.3), socket authentication and rooms.

### Environment for tests

`src/shared/config/env.ts` validates `process.env` at import and calls `process.exit(1)` when a variable is missing, so importing almost any module needs a valid environment.

- Unit tests: a Vitest setup file (`backend/src/test/setup-env.ts`) sets placeholder values for every required variable before any import. No real URL or key is ever used.
- Integration tests: `backend/.env.test` (git-ignored) is written by `scripts/test-db.sh up` with the local stack's URL and keys, which are local-only demo keys. `src/test/setup-int-env.ts` loads it before any import and refuses to run without it.

## External dependencies

| Dependency | Unit tests | Integration tests |
| --- | --- | --- |
| Supabase (Postgres, PostgREST, Auth) via `@/shared/config/supabase.js` | `vi.mock` the module; the test sets what `supabaseAdmin.from(...)` returns. Pure functions such as `canViewPlaylist` need no mock. | Local Supabase stack (see below), with `backend/migrations` applied. The real `supabase-js` client talks to it unchanged. |
| Redis via `@/shared/config/redis.js` | `vi.mock` the module. The client is created with `lazyConnect`, so importing it does not connect, but nothing may call it unmocked. | Real Redis: `scripts/test-db.sh up` starts a `redis:7-alpine` container (`music-room-test-redis`, pulled from ECR Public: Docker Hub rate-limits anonymous pulls on CI runners) on a free port and writes `REDIS_HOST`/`REDIS_PORT` to `.env.test`; `down` removes it. A test that needs Redis calls `connectRedis()` in `beforeAll` and `disconnectRedis()` in `afterAll`. The logout denylist and rate limiting have no in-memory fallback and the shared counter (`shared/security/counter.ts`) relies on Lua scripts, so Redis is never simulated. |
| Socket.io (`src/realtime/`) | Mock the emitter (`io.to(...).emit`) and assert the event name and payload. Read event names from the source; never retype them. | Start the HTTP + Socket.io server on port `0` (random) and connect with `socket.io-client`. |
| SoundCloud (`soundcloud.ts`) | Always mocked. Tests never call SoundCloud: it is rate-limited and its stream URLs expire. | Mocked as well. |
| Mail (`features/mail/services/mail.service.ts`) | Mock the service and assert the call (recipient, template). | Mocked as well; no email is ever sent. |
| Google / Facebook sign-in | Mock the token verification (`google-auth-library`, Graph API call). | Mocked as well. |

Mobile tests never reach the network. `mobile/src/shared/features/backend/lib/apiRequest.ts`, the socket store and Expo modules are mocked; the jest-expo preset covers the native ones. The helpers several tests share (fixtures, fake `fetch` responses, `renderWithQuery`) live in `mobile/test/support/` and are imported through `@test-support/`; production code never imports them.

## Integration database: local Supabase stack

The backend uses `supabase-js`, which goes through PostgREST and Supabase Auth, and the migrations rely on `auth.uid()` and `auth.users`. A plain Postgres cannot run them, so integration tests run against the local Supabase stack from the Supabase CLI, already a backend dev dependency (`supabase`).

- `make test-db-up` (`backend/scripts/test-db.sh up`) starts the stack in Docker with only Postgres, PostgREST, Auth, Storage and Kong, resets the database, applies `backend/migrations/*.sql` in file order, starts the test Redis container and writes `backend/.env.test`. It takes about 20 s once the images are pulled. A test stack started before Storage was added (#351) has no `storage-api`: run `make test-db-down` then `make test-db-up` once. For the dev stack, run `make supabase-down` then `make supabase-up` once; on the hosted project, Storage must be enabled before applying migration 027.
- `make test-int` runs `make test-db-up`, then `npm run test:int`. Every run starts from a fresh database.
- `make test-db-down` stops the stack, drops its data and removes the Redis container.
- The stack is named `music-room-test` and listens on ports 554xx (API `http://127.0.0.1:55421`, Postgres `127.0.0.1:55422`), set in `backend/supabase/config.toml`, so it runs next to another local Supabase project on the default 543xx ports.
- In CI: the `test-int` job of `.github/workflows/ci.yml` runs the same script.
- Integration test files run one after another (they share the database). Tests create their own users and rows, delete them afterwards, and never depend on data left by another test.

The migrations must build the schema from an empty database: a column added by hand in the dashboard and not committed breaks `make test-int`. The cloud Supabase project is never used by tests.

The cloud Supabase project is never used by tests.

## Running tests

From the repository root:

```bash
make test        # backend unit tests + mobile tests (no services needed)
make test-int    # backend integration tests (local Supabase stack)
```

From a package:

```bash
# backend/
npm test                                              # all unit tests
npm run test:int                                      # all integration tests
npx vitest run src/features/playlists/permissions     # one folder
npx vitest run -t "canViewPlaylist"                   # tests whose name matches

# mobile/
npm test                                              # all tests
npx jest test/unit/shared/features/formatting/formatDuration.test.ts           # one file
npx jest -t "formatDuration"                          # tests whose name matches
```

Mobile tests run with a 15 s timeout (`testTimeout` in `mobile/package.json`) instead of Jest's 5 s. On a cold transform cache (fresh clone, CI, `npx jest --clearCache`), the first test of a suite pays for Babel transforming the modules its first render loads on demand (react-native's lazy getters, UI primitives): about 2.4 s for `PlaylistSharingContainer.test.tsx` alone, against 0.8 s once they are transformed and 0.05 s for the next tests. Under `npm run check`, which runs Jest alongside tsc and ESLint, that first test went past 5 s (#389). The cost cannot be removed, only moved; preloading all of react-native in a setup file would slow every suite.

Jest uses half the cores (`maxWorkers: "50%"` in `mobile/package.json`) instead of all but one: each worker holds about 0.5 GB, and with every core busy `npm run check` went past 4 GB and froze a 16 GB WSL2 machine. With half the cores the check peaks at 2.9 GB and runs faster, as it no longer swaps.

`npm run check` in `backend/` runs the unit tests together with every other guardrail; in `mobile/` it runs the guardrails only, and the unit tests stay in `npm test` and the CI job `test`. The guardrails are type-check, lint, knip, dependency-cruiser, jscpd, gitleaks and the exception lists, plus semgrep and ast-grep on the backend, and prettier and check-tree on mobile; the pre-commit hook runs the check on the projects a commit touches. What each check does and how to fix a failure: `.agents/rules/guardrails.md`.

## Coverage

`npm run test:coverage` (backend: `vitest run --coverage`, v8; mobile: `jest --coverage`) measures every source file of `src/`, tests and generated types excluded, and writes `coverage/` (git-ignored). Floor measured at the start of epic #362 (2026-10-22), which no story may go below:

| | Lines | Branches | Functions | Statements |
| --- | --- | --- | --- | --- |
| Backend | 36.29% | 32.08% | 38.38% | 36.32% |
| Mobile | 69.06% | 65.04% | 68.02% | 69.38% |


## Load tests (HTTP and real time)

Subject IV.7 asks how many users the API supports. `make perf-test` creates or refreshes load test users in the Supabase project of `backend/.env` (`backend/src/test/perf-fixtures.ts`), then runs the Artillery scenarios of `backend/tests/performance/scenarios/` (Docker image `artilleryio/artillery:2.0.34`) against `PERF_TARGET` (default `http://localhost:3000`), then the Socket.io scenario `backend/src/test/perf-socket.ts` (clients join `perf-shared`, edit it over HTTP and send control commands to `perf_0`'s device; connections and event latencies), and writes `backend/tests/performance/results/<timestamp>/summary.md` (req/s, latencies, status codes, run conditions).

| Variable | Default | Effect |
| --- | --- | --- |
| `PERF_TARGET` | `http://localhost:3000` | Backend under test; it must answer `/health` |
| `PERF_USERS` | `20` | Fixture users (`perf-<i>@zumik.test`), reused across runs |
| `PERF_SOCKET_CLIENTS` | fixture user count | Socket.io clients of the real-time scenario, users reused round-robin |
| `PERF_SOCKET_DURATION` | `30` | Seconds of real-time load |

The backend's global auth limiter (20 `/api/auth` requests per 15 minutes per IP) throttles a second login run within 15 minutes unless `RATE_LIMIT_ENABLED=false` or the client IP is in `RATE_LIMIT_WHITELIST_IPS`; Supabase Auth caps password sign-ins per IP; Artillery uses host networking (Linux). Details: `backend/tests/performance/README.md`. Load tests are not part of `make test` or the CI.


## Mobile test model

Mobile tests live in `mobile/test/` in three kinds, plus shared helpers:

| Folder | What it is | Rule |
| --- | --- | --- |
| `test/unit/` | one source file, at its mirrored path; the rest of `src/` is replaced by doubles | imports its own source, a platform variant, value kinds (`xConfig`, `xTypes`, `xKeys`, `xError`) and `.json` |
| `test/integration/` | one entry file driven with its real direct dependencies (a hook with its real store) | imports the entry and the files the entry imports directly |
| `test/e2e/` | the app driven from outside | not used yet |
| `test/support/` | fixtures and probes tests share | imports from `src/` only types, value kinds and `.json` |
| `test/support/mocks/` | doubles: the fake of `src/<p>` is `test/support/mocks/<p>` | imports from `src/` only types, value kinds and `.json` |

A test mocks a `src/` module only through its double: `jest.mock('@/x', () => require('@test-support/mocks/x'))`, never an automock, an inline factory or a partial double (`jest.requireActual` of a `src/` path). For a thin adapter, mock what it wraps (`expo-haptics`, `fetch`, `console`) rather than the adapter. A double starts with `import type * as Real from '@/x'` and types each export against the real one, so a changed signature breaks `tsc`; the format is `export const x = jest.fn<typeof Real.x>()`, driven by each test with `jest.mocked(x)` imported from `@test-support/mocks/<p>` (brutalway#195); `clearMocks: true` empties the calls before each test and keeps the implementations, so a value set by one test stays for the next and a test configures the mocks it uses in `beforeEach` or in the test, and `jest.setup.ts` restores the React Native mocks (native component registry, `AccessibilityInfo`, `AppState`) that the preset builds with an implementation. `jest` runs two projects over `test/unit/` and `test/integration/`: `native`, and `web` for the `*.web.test.*` files, which maps each `@/` import to its `.web` file first (the babel alias is off under `NODE_ENV=test` so that the mapper applies), and knip treats `test/support/mocks/**` as entries.

The rules are `unit-test-own-source`, `value-kinds-are-leaves`, `test-support-no-src-runtime` and `test-imports-src-and-test-only` (dependency-cruiser), `testing/*` (oxlint) and the check-tree rules on `test/`. Tests that predate them are known violations, counted under `check-exceptions.newRules` and shrunk by later stories: see [architecture.md](../../.agents/rules/architecture.md#test-model) and [guardrails.md](../../.agents/rules/guardrails.md#oxlint-testing).

## Writing a test

- Test behavior through the public function, route or store action, not private helpers.
- One file per module under test, named after it: `playlist.permissions.ts` → `playlist.permissions.test.ts`. On the mobile, the test sits in `mobile/test/unit/` at the path of its source (`src/shared/features/list-reorder/afterIndexForDrop.ts` → `test/unit/shared/features/list-reorder/afterIndexForDrop.test.ts`): `npx check-tree src` reports a test that has no source at its mirrored path, and `npx check-tree src --fix` makes the moves.
- Route tests mount the router on an Express app listening on port 0 of `127.0.0.1` (closed in `afterAll`) and call it with `fetch`, as a user that a mocked `authMiddleware` sets (unit) or a user created in the local stack (integration).
- A bug fix comes with the test that would have caught it.
- No test may depend on another test's order or state; reset mocks in `beforeEach`.

## Continuous integration

`.github/workflows/ci.yml` runs on every pull request to `develop` and every push to it, with the Node version from `.nvmrc` and `npm ci` (lockfiles are committed):

| Job | Runs | Packages |
| --- | --- | --- |
| `lint` | `npm run lint` | backend, mobile |
| `type-check` | `npm run type-check` | backend, mobile |
| `test` | `npm test` | backend, mobile |
| `check` | `npm run check`: every guardrail, including lint and type-check again, and the unit tests on the backend (`.agents/rules/guardrails.md`). Runs on `ubuntu-24.04` because the backend's semgrep and gitleaks are Docker images, and checks out the full history so the exception lists can be compared with `origin/develop`. | backend, mobile |
| `test-int` | `scripts/test-db.sh up` (Supabase stack + Redis), then `npm run test:int`. The stack's Docker images are cached between runs (`actions/cache`, keyed on the Supabase CLI and Postgres versions and the Redis image): ECR Public's anonymous quota is shared by every runner. A PR reuses the cache saved on `develop` (GitHub scopes caches by branch), so a new image set reaches other PRs once it is on `develop`. | backend |

A failing job marks the pull request red. Lint warnings do not fail it; errors do.

`lint` and `type-check` run on `ubuntu-slim` (1 vCPU container, 15-minute cap, no Docker), except the mobile `lint`, which is oxlint and needs a full VM: it cannot reserve the memory of its JS plugins in the slim container; `test-int` and `check` need Docker and run on `ubuntu-24.04`, and so does `test`, whose mobile suite took 450–570 s on a single vCPU, at the edge of its 10-minute cap (#419). Actions are pinned to commit SHAs and bumped by Dependabot (`.github/dependabot.yml`).
