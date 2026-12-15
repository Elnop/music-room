## music-room (Zumik)

42 project "Music Room": Express/TypeScript API on Supabase, Redis and Socket.io in `backend/`, Expo React Native app in `mobile/`. Requirements come from `doc/subject/en.subject.pdf` (v5.3), which overrides every other document. Epics, stories and bugs are GitHub Issues. Human documentation: `doc/README.md` (index), `backend/README.md`, `mobile/README.md`.

## Policy

- `main` is the deploy branch: never commit, push or open a PR to `main`. Branch from `develop`.
- One branch per GitHub issue, named `<issue-number>-<slug>`, PR into `develop`. Commits follow Conventional Commits.
- An epic whose decisions name a feature branch (`<epic-number>-<slug>`, created from `develop`) is built there: each of its stories branches from the feature branch and opens its PR into it (`--base <feature branch>`); one final PR brings the feature branch into `develop`. CI and status automation run on every PR, whatever its base.
- Before starting an issue, assign yourself on it; never work an issue assigned to someone else. When work starts, label it `in-progress` and move its card on the "Music Room – Validation" board to `In Progress` (set its `Area` field). The rest is automatic once the PR body carries `Closes #<n>` (`.github/workflows/issue-status.yml` parses it, since GitHub links issues only for PRs into `main`): opening it switches the label to `review` and, when the `PROJECT_TOKEN` secret is set, the card to `Review`; merging it (into `develop` or a feature branch) closes the issue, drops the label and moves the card to `Done`.
- The repository's default branch is `main`: always pass `--base develop` (or the epic's feature branch) to `gh pr create`.
- Never implement Music Track Vote (IV.2.1); the project delivers Playlist Editor and Music Control Delegation.
- Never commit credentials or API keys; they go in `backend/.env` and `mobile/.env`, with placeholders in `.env.example`.
- Never commit installed dependencies; everything installs from manifests via `make install`. `backend/` and `mobile/` lockfiles are committed: mobile versions are pinned exact (`save-exact=true`); change dependencies with `npm install <pkg>` and commit the lockfile with it. Write lockfiles with npm 10 (the CI's, bundled with Node 22): a lockfile from npm 11 makes `npm ci` fail there; run `npx -y npm@10 install --package-lock-only` after the change.
- An SDK must not do the core work the subject asks for; implement it in project code.
- Never hand-edit `backend/src/shared/types/supabase.generated.ts`; run `make generate-types`.

## Where things are

- API routers are mounted in `backend/src/app/routes.ts` and the OpenAPI document is assembled in `backend/src/app/openapi.ts` (`src/app/` is the composition root: only `server.ts` imports it, and `shared/` never imports a feature); each feature documents its endpoints in `features/<name>/<name>.openapi.ts` (Swagger UI: http://localhost:3000/api-docs), which registers its routes with `@asteasolutions/zod-to-openapi`: request and response schemas are Zod schemas from `<name>*.validators.ts` (e.g. `playlist.validators.ts`, `playlist-responses.validators.ts`), never hand-written OpenAPI. A new endpoint without its OpenAPI entry is unfinished.
- Socket.io events: server in `backend/src/realtime/` (`socket-server.ts` bootstrap, one handler per domain in `handlers/`, what features emit in `emitters/`), client in `mobile/src/shared/features/backend/socketStore.ts` and the features' `hooks/` and `lib/*SocketRules.ts` (a query is kept in sync through `mobile/src/shared/features/backend/lib/socketCache.ts`). Read event names there; never assume them.
- Migrations: `backend/migrations/NNN_*.sql`, created with `cd backend && make migrate-create name=<name>`. `make supabase-up` applies the new ones to the local dev stack (default `SUPABASE_MODE=local`); on the hosted project they are applied by hand in the Supabase dashboard.
- Email sending: `backend/src/features/mail/services/mail.service.ts` (templates in `mail/utils/mail-templates.ts`). In local mode emails go to the dev stack's Mailpit (http://localhost:54424), not Gmail.

## Running and verifying

- The root `make` is the entry point: `make dev-docker` by default, `make dev-local` for the Android Studio emulator, `make dev-tunnel` when the phone is on another network.
- `npm run check` in `backend/` or `mobile/` runs every guardrail in parallel (type-check, lint, knip, dependency-cruiser, jscpd, gitleaks, exception lists; on the backend also semgrep, ast-grep and the unit tests; on mobile also prettier and check-tree) and must pass before a commit: the husky pre-commit hook runs it on the touched projects, and the CI job `check` on every PR. The mobile check is `brutal-check` (`@brutalway/check`) alone: its rules all come from brutalway packages, and it leaves the unit tests to `npm test` and the CI job `test`. The backend's semgrep and gitleaks run from Docker images, so Docker must be running for the backend check. Details in `.agents/rules/guardrails.md`.
- `make test` runs the backend (Vitest) and mobile (jest-expo) unit tests and exits non-zero on any failure; `npm test` runs one side. Strategy, mocks and single-test commands are in `doc/development/testing.md`. Also verify with `npm run type-check` and `npm run lint` in both `backend/` and `mobile/`, plus a call through Swagger UI for endpoints. The CI (`.github/workflows/ci.yml`) runs lint, type-check, `npm test` and the integration tests on every PR; keep it green.
- Node 22 everywhere: `.nvmrc`, `backend/Dockerfile`, `mobile/Dockerfile`, `mobile/Dockerfile.android-build` and the CI. Change them together, with a ticket.
- The app runs only as a native debug build (`cd mobile && npx expo run:android --app-id com.zumik.app.dev`), never in Expo Go: it crashes there for lack of its native modules (Google/Facebook sign-in, image colors).

## Rules

Each rule `check` enforces has a section in `.agents/rules/`, and its error message links to it. Read the file before the matching work:

| When | Read |
| --- | --- |
| Adding an import across folders, a feature, or a module in `shared/` | `.agents/rules/architecture.md` |
| Creating a file or a folder | `.agents/rules/structure.md` |
| Logging anything | `.agents/rules/logging.md` |
| Writing or editing a comment | `.agents/rules/comments.md` |
| Mobile: fetching server data, or adding or reading a Zustand store | `.agents/rules/state.md` |
| Authoring or editing mobile components, orchestrators, presenters, or hooks | `.agents/rules/components.md` |
| `npm run check` fails, or touching a guardrail or an exception list | `.agents/rules/guardrails.md` |

Rules are append-only: never disable, weaken or switch a rule to `warn`, and never add an entry to an exception list (`mobile/oxlint-suppressions.json`, `backend/.dependency-cruiser-known-violations.json`, `.jscpd.json` `ignore`, semgrep `exclude`, `.gitleaks.toml` allowlists) to let code through; fix the code. Exception lists only shrink (`check:exceptions` compares them with `develop`). The one exception is the alignment of `mobile/` with the latest brutalway releases (epic #616): a bump may bring new rules whose existing violations are recorded as known violations (the counts under `check-exceptions.newRules` in `mobile/package.json` and the lists rewritten with `--write-known-violations` or `--suppress-all`, as brutalway's upgrade guide does), and later PRs shrink them; outside that case the rule above stands. A new rule lands with its `.agents/rules` section.

## Conventions that differ from defaults

- Never add a file named `index.ts` under `src/`, in backend or mobile (no barrels); import the source file. Imports leaving the current folder use `@/`, never `../` (mobile: plus `@test-support/` for the test helpers in `mobile/test/support/`, no other alias). No direct `console.*`.
- Backend imports go through `@/features/...`, `@/shared/...` or `@/realtime/...` (Socket.io server), always with a `.js` extension.
- Backend: protect routes with `authMiddleware` from `@/features/auth/auth.middleware.js`; rate-limit sensitive routes with `shared/security/http-rate-limit.ts`; every anti-abuse limiter lives in `shared/security/` and reaches Redis only through `shared/security/counter.ts` (no in-memory fallback).
- Backend feature layout: `features/<name>/` holds `<name>.types.ts`, `<name>.validators.ts` (Zod), `<name>.controller.ts`, `<name>.routes.ts`, `<name>.openapi.ts`, logic in `services/`, authorization in `permissions/`, helpers in `utils/`. Services are function modules imported as namespaces, handlers have no `try/catch`, files stay under 150 lines: see `.agents/rules/structure.md#backend-feature` (reference: `features/auth/`).
- Validate every request input with a Zod schema; no `any`.
- `tracks.track_uri` stores the SoundCloud permalink URL. Stream URLs are fetched on demand and expire after 30 minutes; never persist them.
- A change to a backend response shape must be mirrored in the feature's `types.ts` (`mobile/src/domains/user/domains/auth/shared/features/auth-client/types/authTypes.ts`), or in the shared feature that holds the type (`mobile/src/shared/features/tracks/types/trackTypes.ts`, `mobile/src/shared/features/backend/types/sessionTypes.ts`…).
- Mobile layout: `src/shared/features/` (leaf shared features: the design system and UI primitives in `shared/features/theme/`, the API client, session and socket in `shared/features/backend/`, a track and what a feature can do with it in `shared/features/tracks/`, the genres in `shared/features/genres/` (the queue, transfer and last-track types live in `domains/playback/shared/features/player/`), `shared/features/list-reorder/`, `shared/features/subscription/`…), test helpers in `test/support/`, `src/app/` (the navigation composing the features; it imports only `src/features/`, and the app's frame, providers and startup live in `features/shell/`), `src/features/<feature>/` and `src/domains/<domain>/`, one per area of the subject (the `user` domain for IV.1, holding the nested domains `auth` (itself holding `sign-in` and `password-reset`), `friends` and `profile` and the member `settings`; the `playlists` domain, holding the nested domains `browse` and `editor`; the `playback` domain, holding the nested domain `control-delegation`; `domains/playlists/domains/editor` for IV.2.3, `domains/playback/domains/control-delegation` for IV.2.2). A domain holds no code, only `features/` (its members, imported by `src/app/` directly), `shared/features/` (private to the domain) and `domains/`; a feature holds kind folders, sub-features in `features/` and the shared features they share in `shared/features/<x>/` (a shared feature always lives in a `shared/features/` folder, at every level); see `.agents/rules/structure.md#placement`. Touchables are `Pressable`/`Button` and texts `Text`/`TextInput` from `@/shared/features/theme/components/` (brand font Pixelify Sans, Silkscreen for numbers, Jersey 10 for titles, buttons and avatar initials through `displayText` from `shared/features/theme/lib/pixelFrame.ts`, one family per weight, never `fontWeight`), colours come from the theme, and a Zustand hook always takes a selector.
- Mobile HTTP calls go through `apiRequest` (`mobile/src/shared/features/backend/lib/apiRequest.ts`), whose `apiClient.ts` sends `X-Platform`, `X-Device-Model` and `X-App-Version`; the backend logs them (subject IV.6), so never call `fetch` around it.
- CORS origins come from `ALLOWED_ORIGINS` in `backend/.env`; add a client's origin there instead of loosening CORS in code.
