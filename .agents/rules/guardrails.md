# Guardrails

Read before changing a guardrail, an exception list, or when `npm run check` fails. Pattern rules (semgrep and ast-grep on the backend, oxlint on the mobile) and the secret scan are explained here; layer and import rules in [architecture.md](architecture.md), file rules in [structure.md](structure.md), logs in [logging.md](logging.md).

## what-check-runs

`npm run check` in `backend/` or `mobile/` runs every check in parallel and prints `<check> OK`, or `FAILED` with the output of the failure.

- Backend: `tools/guardrails/run-checks.mjs` runs the scripts below, unit tests included, and shows the last 30 lines of a failure. Run one check alone with `npm run check:<name>` (`type-check` and `test` are the usual scripts).
- Mobile: `brutal-check` (`@brutalway/check`) runs the scripts `format:check` (prettier with `@brutalway/prettier-config`; `npm run format` rewrites the files), `typecheck`, `lint` (oxlint), `deps`, `tree`, `duplicates`, `repo` (`@brutalway/check-repo`: every dependency of `package.json` is pinned to an exact version, `save-exact=true` in `mobile/.npmrc`), `unused` (knip, then `knip --production`, which ignores tests and so reports code that only a test uses), `docs` (see below), `secrets` and `exceptions`, each one runnable alone with `npm run <name>`. The mobile has no ESLint, semgrep or ast-grep: every rule comes from a brutalway package. The unit tests are not part of the mobile check: `npm test` and the CI job `test` run them.

| Check | Tool | Config | What fails |
| --- | --- | --- | --- |
| type-check | tsc | `tsconfig.json` (mobile: `tsconfig.app.json` then `tsconfig.test.json`) | a type error |
| lint | ESLint (backend, `eslint . --quiet`) | `eslint.config.*` | an ESLint error (warnings do not fail) |
| oxlint | oxlint (mobile) | `oxlint.config.ts`, `oxlint-suppressions.json` | a violation of the brutalway oxlint presets beyond the suppressions ([oxlint](#oxlint)) |
| dead-code | knip | `knip.json` | an unused file, export, type or dependency |
| deps | dependency-cruiser | `.dependency-cruiser.cjs` (mobile: preset `@brutalway/dependency-cruiser-config/layers`), backend: `.dependency-cruiser-known-violations.json` | a layer violation, a cross-feature import or a cycle ([architecture.md](architecture.md), mobile: [mobile-layers](architecture.md#mobile-layers)) |
| tree | check-tree (mobile) | | a folder outside the layout, an empty folder, a kind folder with a single child ([structure.md](structure.md#check-tree)) |
| duplication | jscpd | `.jscpd.json` | a clone of 5 lines and 50 tokens or more in `src/` (tests live in `test/`) |
| semgrep | semgrep (backend, Docker) | `tools/semgrep/rules.yml` | a pattern rule below |
| ast-grep | ast-grep (backend) | `sgconfig.yml`, `ast-grep/rules/` | a pattern rule below |
| secrets | gitleaks: Docker image (backend), `@brutalway/check-secrets` (mobile) | `.gitleaks.toml` (backend), `mobile/.gitleaksignore` | a secret in a file git would commit ([no-secrets](#no-secrets)) |
| test | Vitest (backend only, see above) | | a failing unit test |
| exceptions | `tools/guardrails/check-exceptions.mjs` (backend), `@brutalway/check-exceptions` (mobile) | | an exception list that grew ([exception-lists](#exception-lists)) |

Mobile documentation checks (`docs` script, `@brutalway/check-doc-length`, `check-doc-sources` and `check-doc-links`, as in the `react-native` template): they run from `mobile/`, which is the package root, so they cover `mobile/README.md` only. `doc/`, `.agents/rules/` and the root `AGENTS.md` are outside the package and are not checked; a doc there that cites a mobile file is not verified by these tools. `check-doc-links` also checks inline-code paths starting with `src/` or `scripts/`; a path to the repository root is written `../` in `mobile/README.md` and is then not checked. `check-doc-length` fails above 300 lines per Markdown file, `check-doc-sources` only warns.

Mobile TypeScript projects (as in the brutalway `react-native` template): `tsconfig.app.json` extends `@brutalway/tsconfig/base.json` (`strict`, `noUnusedLocals`, `noUnusedParameters`, `noImplicitReturns`, `noImplicitOverride`, `noPropertyAccessFromIndexSignature`, `exactOptionalPropertyTypes`, `erasableSyntaxOnly`, `verbatimModuleSyntax`) and checks `src/` and `main.ts` with `jsx: react-jsx` (no `React` import for JSX); `tsconfig.test.json` extends it and adds `test/`, `@test-support/` and `oxlint.config.ts`; the root `tsconfig.json` only extends `expo/tsconfig.base` and carries the aliases for Expo and Metro. An optional prop that callers fill with a possibly `undefined` value is typed `prop?: T | undefined`; an index signature is read with brackets (`process.env['EXPO_PUBLIC_X']`, which Babel inlines like the dotted form).

Claude Code hook: `.claude/settings.json` runs `@brutalway/agent-hook` (`--root mobile`) after each `Edit` or `Write` the agent makes under `mobile/`: type-aware oxlint on the edited `.ts`/`.tsx` file, plus `check-repo`, `check-tree` and `check-doc-links --local` when a file is created. Violations go back to the agent, which fixes them before going on; a backend edit triggers nothing, and the hook stays silent while `mobile/node_modules` is not installed.

Every tool is a devDependency installed by `make install`, except the backend's semgrep and gitleaks, which run from Docker images pinned by digest in `tools/guardrails/docker-scan.mjs`: Docker must be running for the backend check (it already is for `make dev-docker`). The mobile check needs no Docker: `check-secrets` downloads the gitleaks binary on its first run and checks it against a pinned checksum. semgrep lists its files with git, so in a git worktree the script also mounts the main checkout's `.git`; a scan that reaches no file fails instead of passing. The CI job `check` runs the same command for both projects on every PR.

## exception-lists

The rules block from day one; the violations that existed when a rule arrived are recorded in versioned exception lists, so `check` stays green while later stories clean them. A list that reaches zero is deleted with its tooling, and `check:exceptions` fails if it comes back: the ESLint lists of both projects and the dependency-cruiser and check-tree lists of the mobile are gone (#655), so a violation of those tools fails outright. The lists left:

| Tool | Exception list | Entry |
| --- | --- | --- |
| dependency-cruiser | `backend/.dependency-cruiser-known-violations.json`, `mobile/.dependency-cruiser-known-violations.json` (`unit-test-own-source`, `value-kinds-are-leaves`, `test-support-no-src-runtime`) | a violation |
| oxlint | `mobile/oxlint-suppressions.json`, written by oxlint | a (file, rule) pair, with its count |
| jscpd | the `ignore` globs of `<project>/.jscpd.json` | a glob (the first globs, tests and generated files, are permanent) |
| semgrep | the `exclude` lists of `tools/semgrep/rules.yml` (backend) | a path (the test globs are permanent; a rule's `metadata.allowed-paths` globs are its definition, not exceptions) |
| gitleaks | the `[[allowlists]]` of `.gitleaks.toml` (backend), the fingerprints of `mobile/.gitleaksignore` | an allowed value or path, public by design |

An exception list only shrinks. `check:exceptions` counts the entries of each list per rule and fails when a count is higher than at the fork point from `origin/develop` (the backend script also compares with `HEAD`). A story that cleans files then shrinks the list:

- dependency-cruiser: `npx depcruise src --config .dependency-cruiser.cjs --output-type baseline --output-to .dependency-cruiser-known-violations.json` from `backend/`.
- oxlint: `npm run lint -- --prune-suppressions` from `mobile/` (`lint` fails while a suppression allows more than what is left).
- jscpd, semgrep, gitleaks: delete the entries by hand.

For jscpd `ignore`, semgrep `exclude` and every string of the `.gitleaks.toml` allowlist and `[extend]` sections, the comparison is by value: every entry must already exist on `develop`, so an entry can be neither added nor widened (such as `**/src/store/authStore.ts` turned into `**/src/**`).

A semgrep rule whose scope is a naming convention can declare it in `metadata.allowed-paths` and repeat each glob in `paths.exclude`: `check:exceptions` then does not count that exclude entry, and a new glob fails unless it is recorded for the rule under `allowedPaths` in `tools/guardrails/new-rule-baselines.json`. No rule uses it today.

The next two paragraphs describe the backend script, `tools/guardrails/check-exceptions.mjs`, which also watches `tools/semgrep/rules.yml` and `.gitleaks.toml`. The mobile runs `@brutalway/check-exceptions --base origin/develop`: it reads `oxlint-suppressions.json`, `knip.json`, `.jscpd.json`, `.gitleaksignore` and the inline escapes of `mobile/` (`oxlint-disable`, `eslint-disable`, `@ts-expect-error`, `@ts-ignore`, `@ts-nocheck`, `jscpd:ignore-start`, `gitleaks:allow`), and counts per rule over the whole project, so a moved file changes nothing. A rule absent at the fork point starts at 0; the ticket that adds it writes its count under `check-exceptions.newRules` in `mobile/package.json`, and the next ticket deletes that entry.

Two changes are not growth. A file moved with git (a rename) keeps its entries and inline escapes under its new path: update the path in the list, nothing else. A new rule lands with exceptions only through the versioned allowlist `tools/guardrails/new-rule-baselines.json` (`{ "<project>": { "<rule id>": <max entries> } }`): a rule listed there, with no entry in the reference list, may record up to that many entries (dependency-cruiser: violations), and `check:exceptions` prints `new rule, baseline accepted`. Adding the rule to the allowlist, with today's count, is part of the ticket that creates the rule. A baseline only counts while it is absent from `develop`'s copy of the allowlist: once on `develop`, the rule only shrinks like any other, even after its last entry is gone, and `check:exceptions` fails until the next ticket removes the stale baseline. A rule not in the allowlist (a renamed one included) starts at 0. The rename logic is in `tools/guardrails/renames.mjs`; the tests of `tools/guardrails/` (`*.test.mjs`) run in the mobile's `npm test`.

Inline escapes count too: the backend's `check:exceptions` counts `eslint-disable`, `oxlint-disable`, `nosemgrep`, `ast-grep-ignore` and `jscpd:ignore-start` per file under the project's `src/`, and fails when a file has more than on `develop` (a new file starts at 0).

Never add an entry or an inline escape to make new code pass: fix the code. A jscpd `ignore` entry hides the whole file, so code copied from an ignored file is not caught; that gap closes as the list empties. Every list must be empty (permanent entries aside) at the end of epic #362.

## oxlint

Mobile only. `npm run lint` runs oxlint with `oxlint.config.ts`, which extends three presets of [brutalway](https://brutalway.elnop.dev/): `@brutalway/oxlint-config-react-native` (itself built on `@brutalway/oxlint-config-react`, `-typescript` and `-zustand`), `@brutalway/oxlint-config-tanstack-query` and `@brutalway/oxlint-config-react-hook-form`. `@brutalway/oxlint-config-testing` (`testingConfig`) adds the [test doubles](#oxlint-testing) rules. Two opt-in presets of the React Native package complete them: `designSystemPrimitives` ([ui-primitives](structure.md#ui-primitives)) and `colorFiles` ([theme-tokens](structure.md#theme-tokens)). It lints `src/`, `test/` and `main.ts`. Each rule, what it rejects and how to fix it is described in the README of its preset, in `node_modules/@brutalway/oxlint-config-*/README.md`; the main ones:

- styles: no colour literal outside `*ThemeConfig.ts`, no literal size, spacing, font, `fontWeight` or shadow in `StyleSheet.create`, no object written in a `style` prop, no unused style, no raw text outside `<Text>` (`theme-colors`, `theme-styles`, `react-native/*`);
- design system and storage: `Pressable`, `TouchableOpacity`, `Text` and `TextInput` of `react-native` only under `src/shared/features/theme/`, AsyncStorage only in `*Storage.ts` (`design-system`, `storage-placement`);
- stores: a store hook always takes a selector (`store-selector`, [state.md](state.md#zustand-selectors));
- code shape: no comment, function declarations, small functions, types where they belong, exports at the end, no relative import (`no-comments`, `func-style`, `function-size`, `type-definitions`, `export-placement`, `no-restricted-imports`);
- components: roles by name, no orchestrator in `shared/`, a hook named `use*` (`component-roles`, `hook-naming`);
- TanStack Query: keys from a key factory, complete `queryKey` dependencies (`query-conventions`, `tanstack-query/*`);
- tests: `it` inside `describe`, `toStrictEqual`, `toHaveBeenCalledWith` (`jest/*`).

oxlint reads `oxlint-suppressions.json` itself: the file recorded the 5205 violations left when oxlint arrived (#629) and holds 399 today, 395 of them `line-width/max-len` (brutalway's rule as is since #735: 100 columns, a tab counted as 4 until brutalway#194 settles the width, import lines exempt; recorded as known violations with #698, to shrink in later PRs). A count above its suppression fails and prints the violations; a suppression that allows more than what is left fails too, until `npm run lint -- --prune-suppressions` lowers it. The list only shrinks ([exception-lists](#exception-lists)); `--suppress-all` rewrites it from scratch and is for the ticket that adds a rule, with its `newRules` entry.

### oxlint-testing

`testingConfig` of `@brutalway/oxlint-config-testing` applies to `test/**` and `jest.setup.ts` ([upgrade guide](https://github.com/Elnop/brutalway/blob/main/docs/guides/upgrade.md#dependency-cruiser-config-0170-check-tree-0200-and-oxlint-config-testing-010-test-folders)). A mock of a `src/` module returns the double of `test/support/mocks/<same path>` and nothing else; the statuses of an import of `src/` from `test/` are in [architecture.md](architecture.md#test-model).

| Rule | What it rejects | Fix |
| --- | --- | --- |
| `testing/mocked-source-uses-double` | `jest.mock('@/x')` of a `src/` module with no factory or an inline factory, or an `importOriginal` toward `src/` | `jest.mock('@/x', () => require('@test-support/mocks/x'))` |
| `testing/no-partial-mock` | `jest.requireActual`, `jest.requireMock`, `jest.createMockFromModule` with a `src/` path or a non-literal argument | a complete double, or the real module; an npm package as argument stays allowed |
| `testing/double-types-its-source` | a double of `test/support/mocks/` that does not `import type * as Real` from its source and type each export against it | `jest.fn<typeof Real.x>(impl)`, or `x satisfies typeof Real.x` |

Known violations since #729: `oxlint-suppressions testing/mocked-source-uses-double` (318) and `testing/no-partial-mock` (85), under `check-exceptions.newRules`; they only shrink. The typed double format (`jest.fn<typeof Real.x>(impl)`) follows brutalway#195: `oxlint-config-testing` 0.2.0 already checks each export of a double against its source, and `oxlint-config-typescript` 0.13.0 lets `export-placement` accept an exported typed `jest.fn` with an implementation; `jest.fn<typeof Real.x>()` without an implementation is only in the unreleased `oxlint-config-testing` 0.3.0 and `oxlint-config-typescript` 0.14.0. `oxlint-config-react-native` 0.4.4 peers `oxlint-config-typescript` `^0.11.1 || ^0.12.0`, so the typescript preset stays at 0.12.5 until a react-native release accepts a newer one.

## pre-commit

`make install` runs `npm install` in `backend/`, whose `prepare` script runs husky: git then uses `.husky/` as its hooks folder. `.husky/pre-commit` runs `npm run check` in each project the staged files touch: the backend for `backend/`, `tools/` and `.gitleaks.toml`, the mobile for `mobile/`. A failing check blocks the commit. Fix the failure; do not bypass the hook with `--no-verify`.

## append-only-rules

- Every rule has a section in `.agents/rules/<topic>.md`, and its error message ends with `See .agents/rules/<topic>.md#<section>`.
- A rule is never disabled, downgraded to a warning, narrowed or given a new exception to let code through. Change the code instead. The one exception is the alignment of `mobile/` with the latest brutalway releases (epic #616): a new brutalway rule may land with its existing violations recorded as known violations (`check-exceptions.newRules`, `--write-known-violations`, `--suppress-all`), which later PRs shrink.
- A rule may be added. It lands with its section here and either matches no code or records today's violations in an exception list.
- Changing or removing a rule takes a dedicated ticket explaining why.

## no-eval

No `eval()` and no `new Function()` (backend: semgrep; mobile: oxlint `no-eval`, `no-new-func` and `typescript/no-implied-eval`, which also refuses a string given to `setTimeout`). They run arbitrary strings as code. Parse data with `JSON.parse` or a Zod schema instead.

## no-async-useeffect

Mobile, oxlint `react-hooks/exhaustive-deps` (brutalway preset): a `useEffect` callback is never `async`. React expects it to return nothing or a cleanup function, not a Promise. Declare an async function inside the effect and call it.

## no-fetch-outside-api-client

Mobile, oxlint `fetch-placement` (brutalway preset): `fetch(` appears only in a file named `<thing>Client.ts`, and never in an effect. The backend has one client, `src/shared/features/backend/lib/apiClient.ts`, which adds the `X-Platform`, `X-Device-Model` and `X-App-Version` headers the backend logs (subject IV.6) and a default timeout. Call the backend through `apiRequest` (`src/shared/features/backend/lib/apiRequest.ts`), which adds the session token on top of it; never write a second client for the backend.

## no-asyncstorage-outside-storage

Mobile, oxlint `storage-placement/no-restricted-syntax` (brutalway preset): `@react-native-async-storage/async-storage` is imported only by storage modules and tests. A storage module is named `<thing>Storage.ts` (`src/shared/features/playback/lastTrackStorage.ts`, `src/domains/user/domains/auth/shared/features/sign-in/lib/sessionStorage.ts`). Other code calls a storage module, so keys and formats live in one place. A test may seed or clear the AsyncStorage mock.

## no-non-null-assertion-on-env

ast-grep, backend: no `process.env.X!` outside `src/shared/config/env.ts` (tests excepted). `env.ts` validates every variable at startup; read the value from it instead of asserting it exists.

## no-ts-ignore

Mobile, oxlint `typescript/ban-ts-comment` (brutalway preset): no `@ts-ignore` or `@ts-nocheck` comment. Fix the type, or, when the error is expected, use `@ts-expect-error` with a reason; it fails once the error is gone.

## no-secrets

gitleaks (default rules, `.gitleaks.toml`) scans the files git would commit: tracked files and untracked files that are not ignored, so local `.env` files are skipped. On a finding, remove the secret, move it to `backend/.env` or `mobile/.env` with a placeholder in `.env.example`, and rotate it if it was ever pushed. Only a value public by design goes in an allowlist of `.gitleaks.toml`, with a comment saying why. The mobile runs the same gitleaks through `@brutalway/check-secrets`: a value public by design there (the Facebook client token in `mobile/app.config.js` and `mobile/.env.example`) is listed by its fingerprint in `mobile/.gitleaksignore`, which the failure message prints.
