# Quality and continuous integration

Subject IV.8: an agile process, tests on each layer, and continuous integration. This page explains, for a human, what checks the code and when. The exact rules, with the reason for each, are in `.agents/rules/` (each error message links to its section).

## How work flows

- Epics, stories and bugs are GitHub Issues, on the "Music Room – Validation" board (Todo → In Progress → Review → Done).
- One branch per issue, `<issue-number>-<slug>`, from `develop`; one pull request into `develop`, with `Closes #<n>` in its body. `main` is the deploy branch and only receives releases.
- An epic can be built on a feature branch, `<epic-number>-<slug>` from `develop`, named in its decisions (first one: #474, `474-web-client`). Its stories branch from it and open their PR into it, so `develop` only receives the finished epic, through one final PR. `.github/workflows/issue-status.yml` handles these PRs like the ones into `develop`: opening one moves its issues to `review`, merging it closes them.
- A merged branch is deleted on GitHub (repo setting). While `develop` is ahead of `main`, `.github/workflows/release-pr.yml` keeps one release PR `develop` → `main` open and refreshes its list of merged PRs; the rest of its body is written by hand, and merging it, which deploys, stays a human decision.
- Commits follow Conventional Commits.

## `npm run check`

One command per project (`backend/`, `mobile/`) runs every guardrail in parallel. The names below are the backend's; the mobile runs only brutalway packages through `brutal-check`, without ESLint, semgrep or ast-grep, under the names `format:check` (prettier), `typecheck`, `lint`, `unused`, `deps`, `tree`, `duplicates`, `secrets` and `exceptions`, without the unit tests:

| Check | Tool | Catches |
|---|---|---|
| `type-check` | `tsc --noEmit` (mobile: `tsc -p tsconfig.app.json` then `tsc -p tsconfig.test.json`) | type errors (strict mode, no `any`) |
| `lint` | ESLint 9 (backend), oxlint with the brutalway presets (mobile) | `@/` imports, no `console.*`; on mobile also component roles, UI primitives, theme tokens, Zustand selectors, `fetch` and AsyncStorage placement, `@ts-ignore`… |
| `check:dead-code` | knip | unused files, exports, types and dependencies |
| `check:deps` | dependency-cruiser (mobile: `@brutalway/dependency-cruiser-config`) | layer violations, imports between features or between shared features of `shared/`, impure presenters, cycles |
| `check:tree` | check-tree (mobile only) | folders outside the layout, empty folders, kind folders with a single child |
| `check:duplication` | jscpd | copied code |
| `check:semgrep`, `check:ast-grep` | semgrep (Docker image), ast-grep (backend only) | patterns lint misses: `eval`, `process.env.X!`, comment rules… |
| `check:secrets` | gitleaks (Docker image; `@brutalway/check-secrets` on mobile) | committed keys and tokens |
| `test` | Vitest (backend), jest-expo (mobile) | unit tests |
| `check:exceptions` | `tools/guardrails/check-exceptions.mjs` (backend), `@brutalway/check-exceptions` (mobile) | an exception list that grew compared with `develop` |

The backend's semgrep and gitleaks run from Docker images, so Docker must be running for the backend check; the mobile check needs none. Details: [guardrails.md](../../.agents/rules/guardrails.md#what-check-runs).

**Rules only get stricter.** No rule is disabled, weakened or switched to a warning to let code through, and the exception lists (`mobile/oxlint-suppressions.json`, `backend/.dependency-cruiser-known-violations.json`, …) can only shrink, and one that reaches zero is deleted: fix the code instead. A new rule comes with its section in `.agents/rules/`.

## When it runs

- **Pre-commit** (husky, `.husky/pre-commit`): `npm run check` in each project the commit touches; a failure blocks the commit.
- **CI** (`.github/workflows/ci.yml`), on every pull request, whatever its base (`develop`, a feature branch, the release PR into `main`), and on every push to `develop`:
  - `lint`, `type-check`, `test` and `check` for both projects;
  - `test-int`: the integration tests, on a full VM that starts the local Supabase stack and Redis (`scripts/test-db.sh`). Docker images are cached between runs (#327).
- **Release** (`.github/workflows/release-apk.yml`): on every push to `main`, builds the release APK and publishes a GitHub Release.
- **Pages** (`.github/workflows/pages.yml`): on a push to `main` touching `mobile/`, publishes the web build of `mobile/` at `https://elnop.github.io/music-room/`, with the static pages of `mobile/site/` (`privacy.html`, `404.html`) at the same root; the job fails when a file is in both.

## Tests

- **Backend**: Vitest + Supertest. Unit tests mock Supabase, Redis and Socket.io; integration tests (`*.int.test.ts`) run against the local Supabase stack, a real Redis and a real Socket.io server. Concurrency, security protections and real-time access are tested this way.
- **Mobile**: jest-expo and @testing-library/react-native for stores, hooks and components; `npm test` also runs the tests of `tools/guardrails/` with `node:test`.
- `make test` runs both sides and fails on any failure. Coverage floors were measured before the refactor (#364) and must not drop.

Strategy, mocks and single-test commands: [testing.md](testing.md). Security tests by hand: [security-testing.md](../security/security-testing.md).

## Load tests

`make perf-test` runs Artillery HTTP scenarios and a Socket.io scenario against a running backend and writes a summary; see [backend/tests/performance/README.md](../../backend/tests/performance/README.md). The reference machine and the capacity report (subject IV.7) are tracked in #103 and #106.
