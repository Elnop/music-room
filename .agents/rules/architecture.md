# Architecture rules

Read before adding an import that crosses folders, a feature, or a module in `shared/`. Every rule here is checked by `npm run check`; the error message links to its section. Rules are append-only: see [guardrails.md](guardrails.md#append-only-rules).

## layers

Dependencies point one way. Enforced by dependency-cruiser (`.dependency-cruiser.cjs` in each project).

- Backend: `routes -> controller -> services -> shared`. `src/shared/` never imports `src/features/` or `src/realtime/` (rule `shared-not-to-features`). `src/app/` is the composition root (the routes registry `app/routes.ts` and the OpenAPI document `app/openapi.ts`): it may import features and shared, and only `src/server.ts` imports it (rule `app-only-from-server`). Inside a feature, `services/` never imports a `*.controller.ts` or `*.routes.ts` file (rule `services-not-to-controller`).
- Mobile: `app -> features and domains -> shared`, the layers of [brutalway](https://brutalway.elnop.dev/), checked by the `layers` preset of `@brutalway/dependency-cruiser-config` (epic #616). `src/app/` composes the features (navigators, stacks, screens that join several features) and imports only `src/features/`; what it needs from `src/shared/` (theme, breakpoints, socket, startup) goes through the `features/shell` feature. `src/shared/` never imports `src/app/` (local rule `shared-not-to-app`), nor does a feature (`features-not-to-app`). Type-only imports (`import type`) count like any other import (dependency-cruiser-config 0.18). The rules of the preset are listed in [mobile-layers](#mobile-layers); its only exception list is `mobile/.dependency-cruiser-known-violations.json` (rules `unit-test-own-source`, see [below](#unit-test-own-source), `sub-feature-only-from-parent` and `feature-shared-private`, recorded when check-tree 0.19 and dependency-cruiser-config 0.16 landed, to shrink in later stories of epic #616), so every other violation fails `npm run check`.

Fix: move the code the lower layer needs down into it (usually `shared/`), or pass it in as a parameter.

## no-cross-feature-imports

Backend: a file in `src/features/<a>/` never imports from `src/features/<b>/` (dependency-cruiser rule `no-cross-feature-imports`). What two features share moves up into `src/shared/`. The mobile has the same rule under the name `no-cross-feature` ([mobile-layers](#mobile-layers)).

## no-circular

No import cycle, between files or folders (dependency-cruiser rule `no-circular`). Break a cycle by moving the shared piece into a third module both sides import, or by passing a callback instead of importing back.

## no-parent-imports

An import that leaves the current folder goes through the `@/` alias (`@/features/...`, `@/shared/...`), never `../` (backend: ESLint `no-restricted-imports`; mobile: oxlint `no-restricted-imports` from the brutalway preset, which also refuses `./x`). In the backend, imports inside the current folder (`./x`) stay relative and keep the `.js` extension.

## no-legacy-aliases

Mobile only: `@/` (to `src/`) and `@test-support/` (to `test/support/`, the helpers tests share) are the only aliases, in `tsconfig.json`, `tsconfig.app.json`, `tsconfig.test.json` and `babel.config.js` (`module-resolver`, which jest uses too). Production code never imports `test/support/` (dependency-cruiser `no-prod-to-tests`). The older aliases (`@api`, `@components`, `@contexts`, `@screens`, `@services`, `@store`, `@hooks`, `@utils`, `@themes`, `@constants`) were removed by #377: they resolve to nothing, so type-check and dependency-cruiser (`no-unresolvable`) refuse them. Write `@/shared/...`, not `@utils/...`.

## mobile-layers

The rules of `@brutalway/dependency-cruiser-config/layers` on the mobile (`npm run deps`, which cruises `src`, `test` and `main.ts`). Each message says what to change; the README of the package has the details.

| Rule | Rejects | Fix |
| --- | --- | --- |
| `no-cross-feature` | a feature importing another feature | move what they share into a shared feature of `src/shared/`, or pass it from `app/` as a prop |
| `shared-not-to-features` | a shared feature of `src/shared/` importing `app/` or `features/` | move the code down into the shared feature, or up into the feature |
| `no-cross-shared` | a shared feature of `src/shared/` importing another shared feature | merge the two shared features, or move the code that links them into a feature |
| `sub-feature-only-from-parent` (and `-level-2`) | `src/app/` or another feature importing a sub-feature of a feature | import the parent feature, or turn the parent into a domain (`src/domains/user/` and `src/domains/playlists/` are); the other cases are recorded as known violations during epic #616 |
| `feature-shared-private` (and `-level-2`) | something outside a feature or a shared feature importing its `shared/` | `src/app/` imports the feature itself, never its `shared/`; between two features, move the importer inside or move the shared feature up to `src/shared/features/`; recorded as known violations during epic #616 |
| `domain-shared-private` | something outside a domain importing its `shared/` | `src/app/` imports a member of the domain, never its `shared/`; expose what `app/` needs through a member (`user/domains/auth/features/session/`) |
| `app-only-to-features` | `src/app/` importing `src/shared/` | wrap what `app/` needs in a feature (`features/shell`) |
| `features-not-to-app` | a feature importing `src/app/` | `app/` composes the features, never the other way |
| `no-cross-sub-feature` | a sub-feature (`features/<y>/` inside a feature or a shared feature) importing a sibling or the root of its parent | move what they share into a shared feature of the parent `shared/` |
| `no-cross-sub-shared` | a shared feature of the `shared/` of a feature importing another shared feature, a sub-feature or the root of its parent | merge the shared features, or move the code into the root or a sub-feature |
| `feature-nesting-too-deep` | a feature or a shared feature nested more than 10 levels deep | move the deepest sub-features up |
| `presenters-are-pure` | a presenter (a component not named `XContainer`, `XLayout`, `XPage`, `XContent`, `XConfig` or `XProvider`) reaching a store, an `xClient.ts`, zustand or TanStack Query through any chain of imports | read the state in the orchestrator above and pass it through props |
| `presenters-render-presenters` | a presenter importing an `XContainer`, `XLayout` or `XPage` | render the orchestrator from the orchestrator above, or rename a presenter that only lays out its children (`AuthFormLayout`) |
| `stores-hold-no-server-data` | an `xStore.ts` importing an `xClient.ts`, an `xKeys.ts`, a hook or TanStack Query | server data goes through a query hook, a store keeps UI state |
| `stores-in-their-folder` | an `xStore.ts` outside the root or the `stores/` folder of its level | move it there |
| `analytics-in-client` | an analytics SDK imported outside an `analyticsClient.ts` | call the client |
| `no-prod-to-tests` | production code importing a test file, `test/support/` or `e2e/` | keep test helpers for tests |
| `unit-test-own-source` | a unit test of `test/unit/` importing from `src/` anything but its own source, a platform variant of it, and value kinds (`xConfig.ts`, `xTypes.ts`, `xKeys.ts`, `xError.ts`) | see [unit-test-own-source](#unit-test-own-source) |
| `value-kinds-are-leaves` | an `xConfig.ts`, `xTypes.ts`, `xKeys.ts` or `xError.ts` of `src/` importing anything but types, other value kinds and `.json` files | see [test-model](#test-model) |
| `test-support-no-src-runtime` | a file of `test/support/` (doubles included) or a runner setup file importing from `src/` anything but types, value kinds and `.json` files | see [test-model](#test-model) |
| `test-imports-src-and-test-only` | a file of `test/` importing a local file outside `src/` and `test/` | import through `@/` or `@test-support/` |
| `not-to-dev-dep` | code under `src/` importing a devDependency | move the package to `dependencies`, or the code out of `src/` |
| `no-unresolvable` | an import that resolves to no file | fix the path or the alias |
| `no-circular` | an import cycle | see [no-circular](#no-circular) |

## approutes-the-type-bridge-to-app

`src/shared/features/navigation-routes/routeTypes.ts` is the only type bridge from a feature to `src/app/`. A feature never imports `app/` (`features-not-to-app`), and no other ambient global links a feature to it.

- `src/app/navigationTypes.ts` builds the param lists from what each member declares, then augments the global `ReactNavigation.RootParamList` (`declare global`), as React Navigation 7 expects.
- A member types its `navigation` and `route` props on that global list, through `AppRoutes`.
- `AppRoutes` is a mapped type over `ReactNavigation.RootParamList`. It adds nothing but the index signature that `ParamListBase` requires (an interface does not satisfy it: TS2344).

Do not add another global or a second bridge; extend `RootParamList` in `src/app/navigationTypes.ts`.

## unit-test-own-source

A unit test of `mobile/test/unit/` sits at the path of its source and imports from `src/` that file (`.ts`, `.tsx` or `.json`), a platform variant of it, and the value kinds (`xConfig.ts`, `xTypes.ts`, `xKeys.ts`, `xError.ts`), nothing else; it also follows the layer rules of its source. A test that drives several files is not a unit test: split it, or move the setup it shares into `test/support/`. The rule is in [brutalway](https://brutalway.elnop.dev/) (`@brutalway/dependency-cruiser-config` 0.14.0).

`mobile/.dependency-cruiser-known-violations.json` lists the violations that existed when the rule arrived (#700: 314, 262 since #729 because `xKeys`, `xError` and `.json` sources are accepted, 235 since #731, 186 since #717, 170 since #716, 139 since #714, 100 since #715, 5 since #713); `npm run deps` runs with `--ignore-known`, so a new violation fails. The count is under `check-exceptions.newRules` in `mobile/package.json` (`dependency-cruiser unit-test-own-source`). The list only shrinks: regenerate it after a fix with `npx depcruise src test main.ts --config .dependency-cruiser.cjs --output-type baseline > .dependency-cruiser-known-violations.json`, then `npx prettier --write` on it ([exception-lists](guardrails.md#exception-lists)).

## test-model

Mobile tests live in `mobile/test/`, and every import of `src/` from there has one of five statuses ([brutalway upgrade guide](https://github.com/Elnop/brutalway/blob/main/docs/guides/upgrade.md#dependency-cruiser-config-0170-check-tree-0200-and-oxlint-config-testing-010-test-folders)):

1. the unit itself: `test/unit/<p>.test.ts` imports `src/<p>` ([unit-test-own-source](#unit-test-own-source));
2. a value kind: `xConfig.ts`, `xTypes.ts`, `xKeys.ts` and `xError.ts` hold values and import only types, other value kinds and `.json` files (`value-kinds-are-leaves`); a file that assembles something or runs code is not named with those suffixes;
3. a test double: the fake of `src/<p>` is `test/support/mocks/<p>`, which imports from `src/` only types, value kinds and `.json` files (`test-support-no-src-runtime`, check-tree `orphan-mock`, `not-a-double`);
4. a type: `import type` of `src/` anything, anywhere in `test/`;
5. a direct dependency of an integration test: `test/integration/<p>.test.ts` mirrors one source file and may import it and the files it imports directly (check-tree `integration-bound`).

The same rules cover `test/integration/` and `jest.setup.ts`. The oxlint side is in [guardrails](guardrails.md#oxlint-testing).

The violations present when the rules arrived (#729) are known violations, counted under `check-exceptions.newRules`: `dependency-cruiser value-kinds-are-leaves` (6) and `dependency-cruiser test-support-no-src-runtime` (13). #730 fixed both (the assembling files are now `lib/` functions: `queryDefaults`, `eventSocketRules`, `playlistSocketRules`, `defaultBackendUrl`; the pass-through helpers of `test/support/` became doubles in `test/support/mocks/` or probes reading the context value kinds): their counts are 0 and the keys are gone. `unit-test-own-source` only shrinks ([exception-lists](guardrails.md#exception-lists)).
