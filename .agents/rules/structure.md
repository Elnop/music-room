# Structure rules

Read before creating a file or a folder. Every rule here is checked by `npm run check`; the error message links to its section. Rules are append-only: see [guardrails.md](guardrails.md#append-only-rules).

## placement

Where a file goes is set by the target layout in `doc/architecture/code-layout.md` and summarized in `AGENTS.md`:

- Backend: `src/features/<name>/` holds `<name>.routes.ts`, `<name>.controller.ts`, `<name>.validators.ts`, `<name>.types.ts`, `<name>.openapi.ts`, logic in `services/`, authorization in `permissions/`, helpers in `utils/`. Cross-cutting code (config, middleware, security, types) goes in `src/shared/`; the Socket.io server in `src/realtime/` (`socket-server.ts`, `handlers/`, `emitters/`); the composition root (routes registry, OpenAPI document) in `src/app/`.
- Mobile: four layers, `src/app/`, `src/features/`, `src/domains/` and `src/shared/` ([mobile-layers](architecture.md#mobile-layers)). `src/app/` composes the features and the members of the domains into the navigation and imports only those; `src/app/App.tsx`, registered by `main.ts`, mounts `AppProvidersContainer` from `features/shell` and `RootNavigator`. A feature is an area of the subject (`events`, `subscription`, `search`, `legal`, `shell`), except `user` (IV.1), `playlists` (IV.2.3 with its `editor`) and `playback` (with its `control-delegation` for IV.2.2), which are the domains `src/domains/user/`, `src/domains/playlists/` and `src/domains/playback/`. It holds kind folders for its own files, its sub-features in `features/` and the shared features they share in `shared/features/`, and the same shape repeats one level down. A component's role is read from its name ([components.md](components.md#roles-by-name)), and tests sit next to their file:

  ```
  features/<feature>/
  ├── components/ hooks/ lib/ …   (the feature's own files; orchestrators/ and presenters/ inside components/ once there are two of a role)
  ├── features/<sub-feature>/      (a screen or a part of the domain, same shape)
  └── shared/features/<shared-feature>/     (what several sub-features use; a shared feature imports no other shared feature and its files import each other)
  ```

  A domain holds no code of its own: `features/` for its members (each a full feature that `src/app/` imports and that imports no other member), `shared/features/` for what its members share (private to the domain, nested domains included) and `domains/` for nested domains. `src/domains/user/` holds the nested domains `auth`, `friends` and `profile` (their members are the screens `src/app/` imports) and the member `settings`, `src/domains/playlists/` the nested domains `browse` (members `home`, `library`) and `editor` (members `detail`, `playlist-form`, `search-tracks`, `sharing`, `track-actions`, `card-menu`), and `src/domains/playback/` the nested domain `control-delegation` (members `device-picker`, `my-devices`, `friend-listening`, `remote-device`) and the members `audio-engine` (with the sub-feature `media-session`), `mini-player`, `player-bar`, `player-modal`, `now-playing-panel`, `queue-modal`, `queue-sync`, `player-shortcuts` and `playlist-playback`; a feature whose parts `src/app/` needs becomes a domain.

  Navigation is composed in `src/app/navigationTypes.ts`: each member declares the params of its own screens in its `xTypes.ts` (`PlaylistDetailParams`, `EventFormParams`…), `src/app/` builds the `XStackParamList` types from them and declares React Navigation's global `RootParamList`. A member types its `navigation` and `route` props with `AppRoutes` from `shared/features/navigation-routes/routeTypes.ts` (the global list as a plain object type), never with a list from a domain's `shared/`.

  A sub-feature never imports a sibling, nor the root files of its feature: what two sub-features share goes in the feature's `shared/features/`, and what they pass each other goes through `app/` as props (render-prop containers such as `PlanContainer`, `FriendListeningContainer`, `PlaylistCardMenuContainer`, `PlaylistPlaybackContainer`, and components such as `TrackActionsSheet`).

  A kind folder (`hooks/`, `stores/`, `lib/`…) exists once it holds two files: a single hook, store or lib file sits at the root of its feature or shared feature ([check-tree](#check-tree)).

  `src/shared/features/` holds what several features use, one folder per shared feature named after its concept, with its own kind folders (`components/`, `hooks/`, `lib/`) once it holds two files of a kind. A shared feature holds one coherent concept and is a leaf: it imports no other shared feature (dependency-cruiser `no-cross-shared`, [mobile-layers](architecture.md#mobile-layers); type-only imports count too), and its files import each other (check-tree). A shared feature file that a single feature uses lives in that feature. The root shared features:
  - `theme/`: the design system: tokens, fonts, `pixelFrame`, the primitives ([ui-primitives](#ui-primitives)) `Pressable`, `Button`, `Text`, `TextInput`, `Input`, `SearchBar`, `ThemedSwitch`, the skeletons, `PixelIcon`, `Avatar`, `Artwork`, `LoadingSpinner`, dialogs, menus, breakpoints, the generic `TagChip`;
  - `backend/`: the connection to the server: `apiRequest.ts` and its `apiClient.ts`, `backendUrl.ts`, the session (`authSession.ts`), the device identity, `socketStore.ts`, `socketCache.ts`, and `onBackendError`, through which `features/shell/lib/startApp.ts` logs what goes wrong in there;
  - `query-keys/`: the TanStack Query key factory ([state.md](state.md)); `query-cache/`: the `STALE` freshness profiles;
  - `genres/`: the music genres (`MusicGenre`, `MUSIC_GENRES`, labels, icons and colours in `GENRE_INFO`), which a feature composes with the generic `TagChip` of `theme/`;
  - `user-summary/`: `UserSummary` (`{id, username, displayName?, avatarUrl?}`), the one type of a user shown in a list or a row (owner, member, friend, organizer, search result), matching `userSummarySchema` of the backend;
  - `tracks/`: the track and what a feature can do with it (`PlaybackActions`, `TrackActionsSheetComponent`, the track types); `subscription/`: the plan types;
  - `navigation-routes/`: `AppRoutes`, the global param list as a plain object type, which members use to type `navigation` and `route` ([architecture.md](architecture.md#approutes-the-type-bridge-to-app));
  - `control-error/`: the types and messages of a playback control error; `list-reorder/`: the index maths of a drag and drop; `refresh-control/`: `ThemedRefreshControl`;
  - `logging/`, `formatting/`, `debounce/`, `platform/`, `alerts/`, `content-column/`, `image-colors/`, `image-picker/`, `square-image/`, `external-links/`, `project-links/`, `share-links/`, `keyboard-shortcuts/`, `screen-title/`: one small utility concept each, named by its folder.

  A dependency between two shared concepts is expressed by nesting, never by merging unrelated concepts nor by duplicating a type: the dependent concept lives in a deeper scope, the `shared/features/` of a nested domain, which may import the shared features of its parent domain and the root ones (`user/domains/auth/shared/features/` imports the root `backend/` and `theme/`). Infrastructure shared features (`theme/`, `backend/`) never depend on business types: a generic piece stays in the infrastructure (`TagChip` in `theme/`) and the business concept is a leaf beside it (`genres/`).

  Auth is laid out that way: `user/domains/auth/shared/features/` holds `auth-client` (the auth API calls, store, types and hooks), `code-input`, `countdown` and `field-binding`, used by the members `welcome`, `session` and `linked-accounts` and by the nested domains `sign-in` (`login`, `register`, `email-verification`) and `password-reset` (`forgot-password`, `reset-password`), which may import them.

  Test helpers live in `mobile/test/support/`, outside `src/`, imported through `@test-support/`; production code never imports them (dependency-cruiser `no-prod-to-tests`).
- Mobile unit tests sit in `mobile/test/unit/`, mirroring `src/`: the test of `src/shared/features/list-reorder/afterIndexForDrop.ts` is `test/unit/shared/features/list-reorder/afterIndexForDrop.test.ts`, named after its source. check-tree reports a test under `src/` (`test-in-source`), a test with no source at its mirrored path (`orphan-test`), a folder of `test/unit/` that `src/` does not have, a file that is not a test and a folder of `test/` other than `unit/`, `integration/`, `e2e/` and `support/`; `npx check-tree src --fix` makes the moves. Backend tests sit next to the file they test.

- Mobile integration tests sit in `mobile/test/integration/`, mirroring `src/` like unit tests; doubles sit in `mobile/test/support/mocks/` at the path of their source (check-tree `orphan-mock`, `not-a-double`, `orphan-package-mock`, `nested-package-mock`, `empty-scope-folder`; a double of an npm package is `test/support/mocks/node-packages/<package>.ts`). An integration test imports at runtime only its entry and the files its entry imports directly (`integration-bound`, which needs `parser: 'swc'` in `.dependency-cruiser.cjs`). See [test-model](architecture.md#test-model).

## no-index-files

No file named `index.ts` (or `index.tsx`) under `src/` (backend: ESLint `no-restricted-syntax`; mobile: oxlint `check-file/no-index` from the brutalway preset). An index file is either a barrel that re-exports, which hides where code lives and creates cycles, or a module with a name that says nothing. Name the file after what it holds and import that file directly.

The app entry points outside `src/` (`mobile/main.ts`, the Expo entry) are not concerned.

## backend-feature

The shape of a backend feature once migrated (epic #362; `src/features/auth/` is the reference, #368–#373 follow it). Review enforces it; `check` catches part of it (dependency-cruiser layers, jscpd, knip).

- **Services are modules of exported functions** in `services/`, never a class instantiated once or a class of static methods. Module state (a client, a limiter) is a module constant. No `<name>.service.ts` at the feature root.
- **Call sites use a namespace import**: `import * as sessionService from '@/features/auth/services/session.service.js'`, then `sessionService.verifyToken(token)`. Tests mock the module: `vi.mock('…/session.service.js', () => ({ verifyToken }))`. A function another test must replace lives in its own module, since `vi.spyOn` cannot reach a call inside the same module.
- **Controllers are exported handler functions without `try/catch`**: Express 5 forwards a rejected promise to `errorHandler`, and a Zod `parse` throws a `ZodError` that becomes a 400 `VALIDATION_ERROR`. A handler catches only to act on a failure (record a failed login, then rethrow). Answer with `sendSuccess(res, data, status?)` from `@/shared/utils/send-success.js`. A large controller splits by subject into `<name>-<subject>.controller.ts` at the feature root, matching the `<name>-<subject>.openapi.ts` files.
- **Routes pass the handlers directly**, `router.post('/login', loginRateLimiter, checkAccountLockout, session.login)`, with the controller imported as a namespace. No arrow wrapper and no `@route` JSDoc: the OpenAPI files document the endpoints.
- **Files stay at 150 lines or less** (tests excepted): split a service by use case rather than grow it.
- **Request input types come from the validators** (`export type LoginInput = z.infer<typeof loginSchema>` in `<name>.validators.ts`); `<name>.types.ts` keeps response and domain types, inferred from the response schemas when one exists. No DTO interface that repeats a schema.

## ui-primitives

Mobile: every touchable element is a `Pressable` or a `Button` from `src/shared/features/theme/components/` (oxlint `design-system/no-restricted-syntax`, set in `oxlint.config.ts` by `designSystemPrimitives` from `@brutalway/oxlint-config-react-native`). `TouchableOpacity` and `Pressable` from `react-native` are imported only under `src/shared/features/theme/`, tests included; a type-only import passes.

- `Pressable` fixes the press opacity (`PRESSED_OPACITY`), sets the `button` role unless told otherwise, fires an optional haptic (`haptic="tap" | "selection" | "success"`, through `@/shared/features/theme/lib/haptics`) and requires an `accessibilityLabel` in its type, so no control is silent for a screen reader.
- `Button` is built on it; its label (`title` or the text children) is its accessibility label unless one is given.
- Gestures (swipe, drag and drop, the mini-player) stay on `react-native-gesture-handler`.
- Text goes through the `Text` and `TextInput` primitives ([text-primitives](#text-primitives)).

## theme-tokens

Mobile: no colour literal outside a `*ThemeConfig.ts` file (`src/features/shell/configs/originalThemeConfig.ts`, `tokensThemeConfig.ts`) (oxlint `theme-colors/no-restricted-syntax`, brutalway preset): no hex string (`'#FFF'`), no `rgb(`/`rgba(`/`hsl(` string, and no named colour (`'white'`) as a colour prop or style key. A template literal with expressions (`` `rgba(${r}, ${g}, ${b}, ${a})` ``) computes a colour and passes. Read the colour from the theme: `const { theme } = useTheme()`, then `theme.colors.primary`. A colour every theme lacks is added to `ThemeColors` (`src/shared/features/theme/types/themeTypes.ts`) and to the theme. `src/shared/features/image-colors/`, which computes colours from an image, is listed with `colorFiles` in `oxlint.config.ts`. Tests are covered too.


## text-primitives

Mobile: `Text` and `TextInput` come from `src/shared/features/theme/components/` (oxlint `design-system/no-restricted-syntax`, the same rule as [ui-primitives](#ui-primitives)), never from `react-native`; only files under `src/shared/features/theme/` import the native ones. The primitives set the regular Pixelify Sans family, so a text without a style is in the brand font too; a nested `Text` keeps its parent's family. Type imports (`import type { TextInput } from 'react-native'`) stay allowed.

## font-families

Mobile: no `fontWeight` and no font name (`fontFamily: 'Arial'`) in a `StyleSheet.create` outside the `*ThemeConfig.ts` files (oxlint `theme-styles/no-restricted-syntax`, brutalway preset). Each weight of Pixelify Sans is its own family: Android picks a weight by family, not by `fontWeight`, and the browser fakes a bolder weight when a `fontWeight` is set on top of the family. Set `fontFamily: theme.typography.families.semibold` (or `FONT_FAMILIES.semibold` from `@/shared/features/theme/configs/fontsConfig` where no theme is at hand). A new weight is added to `FONT_FAMILIES` and `FONT_ASSETS` in `src/shared/features/theme/configs/fontsConfig.ts`, which `features/shell/hooks/useAppFontsReady.ts` loads before the first render. Titles, button labels and avatar initials use the `display` family (Jersey 10, a single weight): spread `displayText(theme, size, role)` from `src/shared/features/theme/lib/pixelFrame.ts`, which scales the size by `typography.displayScale`, since Jersey 10 looks smaller than Pixelify Sans at the same size.

## check-tree

Mobile: the folders of `src/` follow the layout of [brutalway](https://brutalway.elnop.dev/) (epic #616), checked by `@brutalway/check-tree` (`npm run tree`). It reports, one line per folder:

- an empty folder (tests are in `test/unit/`, outside the checked folder);
- a kind folder (`components`, `orchestrators`, `presenters`, `hooks`, `stores`, `services`, `lib`…) holding a single child: move the child up one level and delete the folder;
- two files of one kind outside their kind folder (`holds 2 lib files`): move them into it;
- a folder the layout does not name: `src/` holds `app/`, `features/` and `shared/`, `shared/` holds `features/` only (one folder per shared feature named after its concept, `src/shared/features/<x>/`; a `src/shared/<x>/` is reported as `not-a-layer`), and a feature or a shared feature holds kind folders, `features/` and `shared/features/`;
- a file of a shared feature that a single feature uses (move it into that feature), and a shared feature whose files form groups that never import each other (split it);
- a file of the `shared/` of a feature that only the root of that feature uses, none of its sub-features: move it into the kind folders of the feature.

A test never counts as a consumer for check-tree, but dependency-cruiser checks its imports like any other file: a test that exercises a sub-feature together with the root of its feature sits at the root, in `test/unit/` at the path of the root file it drives.

`mobile/.check-tree-known-violations.json` no longer exists: every violation present when check-tree 0.18.2 arrived (#699) was fixed (#719). A new violation is fixed in the code, never listed ([exception-lists](guardrails.md#exception-lists)).

Since #622 the role of a component comes from its name, so `components/orchestrators/` and `components/presenters/` follow the grouping rule like any kind folder: a single orchestrator or presenter sits in `components/`, and a role folder exists once it holds two of them.
