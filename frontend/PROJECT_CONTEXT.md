# AI Project Context — 9issemi Frontend

## 1. Project Overview

9issemi is a mobile-first learning platform frontend for second-year baccalaureate English students. It provides public course discovery, account creation and sign-in, unit lessons and practice, reading assessments, crosswords, writing feedback, a daily challenge, class collaboration, and student progress views. It is an Angular single-page application that relies on a separate backend for account sessions, AI feedback, server-managed exercises, classes, daily challenges, and durable progress.

**Business/domain purpose:** support students and teachers with a shared digital classroom. The current code is student-oriented and prioritizes Moroccan 2BAC English curriculum skills; teacher registration exists, but teacher workflows are limited and approval-gated.

**Tech stack and versions**

- Angular 22.1.x (CLI/build 22.1.7; package lock resolves Angular core 22.1.5)
- TypeScript 6.0.x (locked 6.0.3), RxJS 7.8.x
- Tailwind CSS 4.3.3 with `@tailwindcss/postcss` 4.3.3; SCSS
- Chart.js 4.6.1, canvas-confetti 1.9.4
- Node 20 Alpine in the Docker build; npm 11.19.0 declared as package manager
- Vitest 4.1.11 and jsdom 28 for unit tests
- Nginx unprivileged Alpine image for static hosting

**Repository size:** 135 files in the current repository tree after adding this context document, excluding generated `.angular/cache`, `node_modules`, `.git`, `dist`, `build`, `venv`, and `__pycache__`; that count includes static data, documentation, and binary assets. Approximately 7,591 TypeScript LOC (components, services, models, data modules, and specs), 204 SCSS LOC, 21 standalone HTML LOC, 1,701 JSON config/content LOC excluding `package-lock.json`, 13 Dockerfile LOC, 7 Nginx config LOC, 79 SVG/XML LOC, and 78 editor/ignore/other config LOC. Approximately 9,753 non-lockfile text LOC excluding generated files and handoff documents (includes the 59-line default README). Component templates are mostly inline in TypeScript, so HTML LOC understates UI markup. Counts are approximate and based on newline counts; package-lock is deliberately excluded because it is generated dependency metadata.

## 2. Architecture

```text
Browser
  ├─ Angular bootstrap (main.ts → app.config.ts)
  ├─ App root: SiteNavbar + RouterOutlet
  ├─ Public learning routes ──┬─ Course/unit lessons
  │                           ├─ Reading engine + lazy content/keys
  │                           └─ Static crossword JSON in /public
  └─ Guarded student routes ──┬─ Dashboard + Chart.js
                              ├─ Profile
                              └─ Classes + leaderboard
                    │
                    └─ HttpClient + credentials/XSRF interceptor
                         ├─ /api/auth, /api/users
                         ├─ /api/progress, /api/classes
                         ├─ /api/challenges/daily
                         ├─ /api/grammar, /api/vocabulary
                         └─ /api/function, /api/writing
                                      │
                              Backend service (separate project)

Build: Angular CLI → dist/<project>/browser → Nginx (SPA fallback, port 8080)
Dev:   ng serve :4200 → proxy.config.json → backend localhost:8080
```

**Main modules and responsibilities**

- `src/app/app.config.ts`, `app.routes.ts`, `app.ts`: bootstrap providers, router, root shell.
- `src/app/auth/`: cookie session, auth guard, CSRF setup, sign-in/up, OAuth redirect, streak updates.
- `src/app/pages/2bac/`: grade/unit navigation, skill selection, Unit 1 and Unit 2 lessons, writing activities, generic placeholders.
- `src/app/reading/`: typed exam model, lazy registry, client-side assessment, timer, saved attempts, exam/list UIs, per-unit passages and keys.
- `src/app/exercises/crossword/`: crossword types, static JSON loading, grid/clue/input/list/activity components.
- `src/app/dashboard/`, `classes/`, and `pages/leaderboard/`: daily challenge, progress and badges, class operations and standings.
- `src/app/profile/`, `src/app/shared/`, and `src/app/shell/`: profile editing, shared navigation/gates/utilities, guarded page layout.

**Data flow:** a route lazy-loads a standalone component. Components bind signals to Angular templates; user actions update local signals and may call an injected service or `HttpClient`. API calls use relative `/api` URLs. The root interceptor sets `withCredentials: true`; Angular XSRF handling adds the configured header on same-origin mutating requests. Content-heavy reading exams and answer keys are dynamically imported; crossword manifests and puzzles are fetched from the served `public/` assets. Some forms/attempts persist in browser storage. Backend responses update local signals; no global state library is used.

**External services and APIs:** the project calls a same-origin backend API (development target `http://localhost:8080`), Google OAuth at `/oauth2/authorization/google`, Google Fonts (`fonts.googleapis.com` / `fonts.gstatic.com`), and browser APIs including localStorage/sessionStorage, Canvas/image decoding, `matchMedia`, and native `<dialog>`. Chart.js and canvas-confetti are bundled libraries, not remote services. No direct AI provider integration or API key is present in the frontend.

## 3. Directory Map

| Path | Purpose | Key files |
|---|---|---|
| `.` | Angular workspace and deployment configuration | `package.json`, `package-lock.json`, `angular.json`, `Dockerfile`, `nginx.conf`, `proxy.config.json`, `.postcssrc.json` |
| `exam-platform-frontend/` | Editor and formatting metadata (nested despite root-level Angular app) | `.editorconfig`, `.gitignore`, `.prettierrc`, `.vscode/launch.json`, `.vscode/tasks.json`, `.vscode/extensions.json` |
| `public/` | Static assets copied as-is into the app | `tiny_logo.png`, `tiny_logo.svg`, `favicon.ico` |
| `public/crosswords/unit-1/` | Crossword manifest and puzzle content | `index.json`; `easy-1..7.json`, `normal-1..5.json`, `hard-1.json` |
| `src/` | Angular app entry and environment configs | `main.ts`, `index.html`, `styles.scss`, `environments/` |
| `src/app/` | Root component, providers, route graph | `app.ts`, `app.html`, `app.config.ts`, `app.routes.ts`, `app.scss`, `app.spec.ts` |
| `src/app/auth/` | Authentication, profile identity, streak service | `auth.service.ts`, `auth.guard.ts`, `auth.interceptor.ts`, `sign-in.component.ts`, `sign-up.component.ts`, `streak.service.ts` |
| `src/app/classes/` | Class API and dashboard panel | `class-api.service.ts`, `class-panel.component.ts` |
| `src/app/dashboard/` | Student dashboard and daily challenge | `dashboard.component.ts`, `daily-challenge.component.ts`, `daily-challenge.service.ts` |
| `src/app/exercises/crossword/` | Crossword display and gameplay | `crossword.model.ts`, `crossword.service.ts`, `crossword-page.component.ts`, grid/clue/input/list components |
| `src/app/home/` | Public marketing/course landing | `home.component.ts` |
| `src/app/pages/2bac/` | Grade/unit navigation and course lessons | `grade-hub.component.ts`, `unit-hub.component.ts`, `unit-data.ts`, `unit-skill-routes.ts`, `skill-lesson.component.ts`, `function-lesson.component.ts`, `writing-short-story.component.ts`, placeholders |
| `src/app/pages/2bac/unit-1/` | Unit 1 vocabulary and grammar lesson/practice | `vocabulary-lesson.component.ts`, `grammar-lesson.component.ts`, `grammar-exercises.component.ts` |
| `src/app/pages/2bac/unit-2/` | Unit 2 modal grammar API-backed flows | `grammar-lesson.component.ts`, `grammar-exercise-list.component.ts`, `grammar-exercise.component.ts` (present as untracked working-tree files at inspection) |
| `src/app/pages/leaderboard/` | Class rankings UI | `leaderboard.component.ts` |
| `src/app/profile/` | Student profile editing | `profile.component.ts` |
| `src/app/reading/` | Reading engine, scoring, exam shell | `reading.models.ts`, `reading.registry.ts`, `reading.assessment.ts`, `reading-timer.ts`, list/exam components and specs |
| `src/app/reading/unit-{1..10}/` | Per-unit passage variants and answer keys | `text-1.ts`, `text-1-sen.ts`, `keys.ts`; Unit 1 also has `text-2.ts`, `text-2-sen.ts` |
| `src/app/shared/` | Site-level shared helpers and UI | `site-navbar.component.ts`, `login-gate.service.ts`, `login-gate-modal.component.ts`, `avatar-options.ts`, `loading-messages.ts`, `easter-egg.service.ts` |
| `src/app/shell/` | Layout wrapper for protected routes | `shell.component.ts` |
| `src/environments/` | Build-replaced environment values | `environment.ts`, `environment.prod.ts` |
| `.angular/cache/` | Ignored Angular/Vite/compiler/test cache; generated | Do not edit or commit. |

## 4. Core Files Deep-Dive

| Path | What it does; key exports | Dependencies | Gotchas |
|---|---|---|---|
| `src/main.ts` | Calls `bootstrapApplication(App, appConfig)` and reports bootstrap rejection. | Angular platform browser; root config/component. | Only top-level `console.error` logging in bootstrap; no error reporting service. |
| `src/app/app.config.ts` | Exports `appConfig`; registers router with component input binding, `HttpClient`, auth interceptor, XSRF cookie/header names. | Angular router/http; `authInterceptor`; route table. | All mutating API requests depend on backend cookie/XSRF behavior. |
| `src/app/app.routes.ts` | Exports route table with lazy-loaded standalone screens, auth-guarded children, redirects and titles. | `authGuard`, `ShellComponent`; route component imports. | Route order matters; `/forgot-password` is linked but not declared; wildcard sends unknown paths to `/sign-in`. |
| `src/app/auth/auth.service.ts` | Exports `AuthUser`, `LoginPayload`, `RegisterPayload`, `AuthService`; manages `currentUser` signal, auth/profile calls, CSRF cookie bootstrap. | `HttpClient`, `DOCUMENT`, RxJS, environment-independent relative `/api`. | `ensureCsrfCookie()` deliberately ignores `/me` errors before a POST. Base paths are hard-coded relative. |
| `src/app/auth/auth.guard.ts` | Exports functional `authGuard`; allows current user or fetches `/me`, otherwise routes to sign-in. | Router, `AuthService`, RxJS. | Redirect uses navigation side effect then returns `false`; preserve authenticated return URL safety. |
| `src/app/auth/auth.interceptor.ts` | Exports interceptor that clones every request with credentials. | Angular `HttpInterceptorFn`. | Intentionally does not globally convert 401/403 into redirects; callers own failures. |
| `src/app/reading/reading.models.ts` | Reading question/exam/answer/result interfaces and question/result discriminants. | None. | Keep question IDs aligned with each unit’s key object and preserve marks summing to ten where that is the content contract. |
| `src/app/reading/reading.registry.ts` | Lazy registry, `getUnitReadingMeta`, `getNationalExamMeta`, `loadReading`, `loadReadingAnswerKeys`. | Dynamic imports and unit content/key modules. | National list is empty; unit 4/8/10 placeholders have empty keys. Adding content requires registry slug plus a key module mapping. |
| `src/app/reading/reading.assessment.ts` | `scoreReadingExam`, answer normalization, partial phrase-group scoring, typo tolerance, unanswered detection. | Reading models. | Runs in browser; keys are inspectable. Free-text scoring is keyword/phrase-based, not semantic. |
| `src/app/reading/reading-exam.component.ts` | End-to-end exam state, persistence, timers, question navigation, submit/review. | Registry, assessment, timer helpers, `StreakService`, localStorage, Angular Forms/Router. | `localStorage` access is not guarded consistently; countdown is optional and never auto-submits; answer keys are client-delivered. |
| `src/app/exercises/crossword/crossword.model.ts` | Crossword, word, manifest, direction and difficulty types. | None. | Static JSON must match model shape and ID pattern `unit-N_(easy|normal|hard)_N`. |
| `src/app/exercises/crossword/crossword.service.ts` | `CrosswordService.loadById()` validates ID and fetches puzzle JSON. | HttpClient, RxJS. | Invalid IDs throw synchronously; currently only Unit 1 dataset is populated. |
| `src/app/exercises/crossword/crossword-page.component.ts` | Puzzle state, word placement, answer checks, hints/word bank, scores and progress POST. | Crossword child components/service, HTTP, confetti, Router. | Word bank halves scoring; clue reveals first cell; anonymous score POST does not use login gate; score progress API errors are displayed after local grading. |
| `src/app/auth/streak.service.ts` | `recordActivity()` and `recordProgress()` prepare CSRF then post progress and refresh auth user. | HttpClient, `DOCUMENT`, `AuthService`, RxJS. | Errors are swallowed, so callers do not receive progress-save failures. |
| `src/app/shared/login-gate.service.ts` | Save score / require AI sign-in, stores one pending score, resolves choice and retries after login. | AuthService, HttpClient, Router, sessionStorage, Angular `effect`. | Only one pending payload is supported; pending score can be cleared after failed save. |
| `src/app/dashboard/dashboard.component.ts` | Fetches streak/points, renders badges, chart mode controls and accessible data tables. | Chart.js, HttpClient, AuthService, loading copy. | Timeline and mastery currently use mock data; only summary points/streak are API-backed. |
| `src/app/classes/class-api.service.ts` | Typed class summary/leaderboard plus read/create/join requests and CSRF bootstrap. | HttpClient, DOCUMENT, RxJS. | API types are frontend assumptions; confirm with backend when changing fields. |
| `src/app/pages/2bac/writing-short-story.component.ts` | Seven-step story lesson, local persistence, sequencing exercise, login gate and AI feedback/save. | HttpClient, AuthService, LoginGateService, course-unit data, localStorage. | Local storage contains student draft/feedback; AI feedback requires signed-in user; feedback result shape is runtime-validated. |
| `src/app/pages/2bac/unit-2/*.ts` | Unit 2 grammar lesson, exercise listing and exercise attempt/grading. | Angular forms/http/router and `/api/grammar/...`; verify exact imports and calls in current files before extending. | Current files are untracked and should be reviewed with matching adjacent backend changes. |
| `Dockerfile`, `nginx.conf` | Multi-stage production build, static hosting and SPA fallback. | Node 20, npm, Nginx unprivileged image. | Docker copies `dist/*/browser`; verify Angular output path remains compatible if builder changes. |

## 5. Data Models / Schemas

There is no database schema or Pydantic model in this frontend repository. Server-side persistence/schema changes belong to the adjacent backend project. Frontend models currently establish these contracts:

- **Identity:** `AuthUser` includes numeric `id`, `username`, optional `displayName`, `email`, string-array `roles`, comma-delimited `badges`, optional `profilePictureUrl`, `accountStatus` (`ACTIVE | PENDING_APPROVAL | REJECTED`), `currentStreak`, and `streakFreezes`. `UserRole` is `STUDENT | TEACHER`.
- **Reading:** `ReadingExam` → `ReadingSection[]` → `ReadingQuestion[]`; question types are `short`, `true-false`, `true-false-justify`, `choice`, `matching`. `ReadingQuestion.id` joins to an `AnswerKey` object key. `AssessmentResult` contains score/total and per-question result/status. Optional key fields support accepted phrases, grouped partial credit, expected answer/feedback, choice value, justification, and minor-spelling tolerance.
- **Crossword:** `Crossword` has an ID/title/difficulty/grid/words; each `CrosswordWord` has answer, clue, origin row/column, direction. Runtime `PlacedWord` adds number, length, and cell coordinates. `CrosswordManifest` describes unit and puzzle entries; manifest file references map to IDs used by the service’s validated path.
- **Progress:** `ProgressPayload` has `unitNumber`, `skill`, `score`, `maxScore`. Skill values are serialized as strings; callers use uppercase backend enum names (e.g. `VOCABULARY`, `READING`, `FUNCTION`, `WRITING`).
- **Class:** `ClassSummary` has `id`, `name`, `joinCode`, `memberCount`, `maxMembers`, `totalPoints`, and `rank`. `ClassLeaderboardEntry` has rank, points, count, and `currentClass`; response has `topClasses` and optional `myClass`.
- **Daily challenge:** `DailyChallenge` includes date/title/description/duration, question list, started/completed timestamps, score, and badge-awarded flag; submit accepts a question-ID-to-answer map.
- **AI writing feedback:** opinion feedback has `annotatedText`, `positives[]`, `negatives[]`, `score`; story feedback has positives/negatives, score, and max score (frontend expects 20).
- **Course metadata:** `CourseUnit` is numeric ID/title; the skill and route helpers constrain skills to vocabulary, grammar, reading, function, writing.

**Relationships:** a user may belong to a class; class points aggregate member points (as presented by UI). Progress records are conceptually associated with user, unit, skill, score and max score. Reading exam sections own questions; question IDs connect exam definitions to answer keys/results. Crossword manifest entries point to static puzzle files; each placed word spans grid cells and crossing words share cell positions.

## 6. Key Workflows

### A. User sign-up and sign-in

1. `app.routes.ts` lazy-loads `SignUpComponent` or `SignInComponent`.
2. The reactive form validates values; sign-up validates role, username/email/password and password match; sign-in validates identifier/password and focuses the first invalid field.
3. `AuthService.register()` / `login()` calls `ensureCsrfCookie()`; if required, it first GETs `/api/auth/me`, ignoring the expected unauthenticated error.
4. The interceptor adds credentials and Angular XSRF adds `X-XSRF-TOKEN` on same-origin POST.
5. Login stores the returned user signal; active users route to a safe `returnUrl` or `/dashboard`; teacher approval states show notices. Navbar/home later call `/me` to restore a session.
6. Google uses `GoogleButtonComponent.signIn()` to redirect to `${oauthBase}/oauth2/authorization/google`.

Exact files: `auth/sign-up.component.ts` (`submit`, validation helpers), `auth/sign-in.component.ts` (`submit`, `onSuccess`, `safeReturnUrl`), `auth/auth.service.ts` (`register`, `login`, `ensureCsrfCookie`), `auth/auth.interceptor.ts`, `auth/auth.guard.ts`, `shared/site-navbar.component.ts`.

### B. Complete and submit a reading practice task

1. `/2-bac/unit/:unitId/reading` loads `ReadingListComponent`, which calls `getUnitReadingMeta(unitNumber)`.
2. Start link opens `/2-bac/reading/:slug`; `ReadingExamComponent.loadExam()` calls `loadReading(slug)`, restores local attempt, and optionally resumes countdown.
3. User answers/navigation/marks update component signals; `setAnswer()` calls `persist()` under `reading-attempt:{slug}`.
4. Submit opens native dialog; `submitConfirmed()` loads `scoreReadingExam` and the slug’s answer keys, calculates statuses and score, saves submitted result locally, then calls `StreakService.recordProgress(unitNumber, 'READING', score, total)`.
5. Results include summary and optional question review; retry clears saved attempt.

Exact files/functions: `reading/reading-list.component.ts`, `reading/reading.registry.ts` (`getUnitReadingMeta`, `loadReading`, `loadReadingAnswerKeys`), `reading/reading-exam.component.ts` (`loadExam`, `setAnswer`, `submitConfirmed`, `persist`, `restoreAttempt`), `reading/reading.assessment.ts` (`scoreReadingExam`), `auth/streak.service.ts` (`recordProgress`).

### C. Play a crossword

1. Unit hub’s vocabulary practice path navigates to crossword list.
2. `CrosswordListComponent` fetches `/crosswords/unit-{unitId}/index.json`, groups entries by difficulty, and links selected ID into puzzle query parameter.
3. `CrosswordPageComponent` validates/loads the puzzle through `CrosswordService.loadById()`, derives placed cells and numbered words, and resets attempt state on puzzle change.
4. Selecting grid cells/clues changes current word; input panel normalizes answers to uppercase. Optional clue reveals a first letter; word bank reveals possible answers but marks use for half credit.
5. `checkAnswers()` validates shared grid letters, computes score and result copy, then POSTs `/api/progress/save` with VOCABULARY skill.

Exact files/functions: `unit-hub.component.ts` (`practicePath`), `crossword-list.component.ts`, `crossword.service.ts` (`loadById`), `crossword-page.component.ts` (`selectWord`, `confirmAnswer`, `requestClue`, `checkAnswers`), `crossword-grid.component.ts` (`selectCell`), `crossword-input-panel.component.ts` (`confirm`).

### D. Submit a short story for AI feedback

1. Generic writing lesson links to `WritingShortStoryComponent` at the unit route.
2. `ngOnInit()` restores planning, ordering, draft, and feedback from unit-specific localStorage.
3. `checkSequence()` grades the order exercise and asks `LoginGateService.requestSave()` to save the writing score; anonymous users see sign-in/save/continue choices.
4. `submitStory()` requires 20 trimmed characters and sign-in (`requireSignInForAi()`), then POSTs `/api/writing/story/feedback`.
5. Response shape is checked, feedback persisted, and `requestSave()` records score; loading and error states are rendered in template.

Exact files/functions: `skill-lesson.component.ts`, `writing-short-story.component.ts` (`ngOnInit`, `checkSequence`, `submitStory`, `persist`, `readState`), `shared/login-gate.service.ts` (`requireSignInForAi`, `requestSave`), `auth/auth.service.ts`.

### E. Load dashboard and class standings

1. Auth guard checks in-memory user or calls `/api/auth/me` before protected routes.
2. `DashboardComponent` requests `/api/progress/dashboard` and `/api/progress/points`; renders auth badges, class panel, daily challenge, and chart.
3. `ClassPanelComponent.loadClass()` calls `/api/classes/my-class`; create/join uses `ClassApiService` and CSRF bootstrap.
4. Leaderboard route calls `/api/classes/leaderboard`; response is separated into top classes and current class, including own class outside top ten.

Exact files/functions: `auth/auth.guard.ts`, `dashboard/dashboard.component.ts` constructor/chart lifecycle, `dashboard/daily-challenge.service.ts`, `classes/class-api.service.ts` (`myClass`, `leaderboard`, `create`, `join`), `classes/class-panel.component.ts` (`loadClass`, `submit`), `pages/leaderboard/leaderboard.component.ts` (`load`).

## 7. Configuration & Environment

**Environment variables:** none are read from `process.env`, `import.meta.env`, or a runtime env loader in this frontend. Environment-specific values are TypeScript constants:

- `src/environments/environment.ts`: `production: false`, `oauthBase: 'http://localhost:8080'`.
- `src/environments/environment.prod.ts`: `production: true`, `oauthBase: ''` placeholder. Configure before production if OAuth is not routed same-origin.

Other configuration locations:

- `package.json`, `package-lock.json`: scripts and dependencies.
- `angular.json`: build/serve/test targets, asset copying, output hashing, size budgets, environment replacement.
- `proxy.config.json`: `/api` → `http://localhost:8080` in development.
- `.postcssrc.json`: Tailwind PostCSS plugin.
- `tsconfig.json`, `tsconfig.app.json`, `tsconfig.spec.json`: TS and Angular compiler options.
- `src/index.html`: app title, fonts, base href, favicon, viewport.
- `Dockerfile`, `nginx.conf`, `.dockerignore`: container build/serve behavior.
- `exam-platform-frontend/.editorconfig`, `.prettierrc`, `.gitignore`, `.vscode/*`: editor/lint-format launching configuration.

**Run locally** (Node compatible with Angular 22 and npm):

```sh
npm ci
npm start
```

Open `http://localhost:4200/`. Start the backend separately on port 8080 for API-dependent flows; Angular dev server proxies `/api` using `proxy.config.json`. Public course pages and bundled reading/crossword data can be explored without every backend feature available.

**Test/build/deploy:** `npm test` runs Angular unit tests with Vitest; `npm run build` creates production browser artifacts in `dist/`; `npm run watch` runs a development watch build. Docker builds with Node 20 Alpine, installs via `npm ci`, builds production, then serves through `nginxinc/nginx-unprivileged:alpine` on port 8080. Nginx `try_files` falls back to `/index.html` for router paths. Ensure production API and OAuth paths resolve against the same host/proxy, and set `oauthBase` appropriately.

## 8. Conventions & Patterns

- **Style/naming:** two-space indentation; TypeScript single quotes; Prettier print width 100; Angular components use kebab-case filenames ending `.component.ts`; services end `.service.ts`; models/interfaces are grouped by feature. Standalone components and lazy route imports are the default.
- **Templates:** Angular built-in control flow (`@if`, `@for`, `@switch`), inline templates for most pages, Tailwind utility classes, shared global auth form primitives. Use semantic native HTML before ARIA and give interactive elements accessible names/focus states.
- **State:** Angular signals for component/service state and `computed()` for derived view values; RxJS for HTTP and async orchestration. No NgRx/store library. Auth user signal is the shared session source.
- **API:** relative `/api` paths. Inject `HttpClient`; use typed response interfaces where established. Mutating requests rely on credentials + XSRF. Reusable services handle API boundaries; some older/local components call HttpClient directly.
- **Error handling:** feature pages use `loading`/`error` signals, `finalize()` for pending-state reset, and human-readable `error`/`status` UI. Some best-effort progress/streak writes swallow errors. Avoid uncaught subscriptions; preserve retry where implemented. Reading async load currently catches and renders not-found without a detailed network message.
- **Logging:** no central logger/telemetry found. `main.ts` logs bootstrap failure; Unit 1 grammar progress logs a save error to console. Most features show errors in UI or swallow best-effort failures.
- **Tests:** colocated `*.spec.ts`; imports are resolved via Angular test setup and Vitest globals. Existing coverage centers on root component, reading assessment, and timer. Run all with `npm test`; no test command was run while writing this context.
- **Accessibility/responsiveness:** use mobile-first Tailwind breakpoints, keyboard focus rings, labels, status/alert roles, and accessible chart tables. Test dialogs/menu focus, screen reader labels, contrast, reduced-motion, and narrow viewports on changes.

## 9. Known Issues / Technical Debt

- No `TODO`, `FIXME`, `@deprecated`, or deprecation marker was found in `src` at inspection time.
- Unit 4, 8, and 10 reading tasks are placeholders and empty answer keys; national exam registry returns no metadata. Several unit lessons/exercise types are generic/coming soon.
- Dashboard timeline and mastery values are mock/static data, not API-backed history.
- Reading answer keys ship to the browser; this is practice scoring only, not secure assessment. Short-answer matching uses phrases, not semantic grading.
- `/forgot-password` is linked from sign-in but has no route.
- Function AI response `annotatedText` is inserted with `[innerHTML]`; maintain Angular sanitization and validate server response/allowed markup.
- The bonus toast says “+50 Bonus Points”, but the frontend does not call an endpoint to award those points.
- Production `oauthBase` is empty; deployment wiring must be set/confirmed. API origin is otherwise assumed same-origin behind a proxy.
- Profile language storage calls localStorage without handling storage-disabled exceptions; some other storage code already has fallbacks.
- `angular.json` references `src/assets`, but that directory is absent; static assets currently come from `public/`.
- Some current changes are untracked or modified (including Unit 2 grammar and shared navbar). Coordinate before overwriting or assuming they are committed.
- No formal accessibility audit or current build/test result is recorded in this document.

## 10. Common Tasks Cheat Sheet

### Add a frontend API call

1. Define request/response interfaces near the feature (`src/app/<feature>/*.ts`) or in a dedicated model file.
2. Add a method in the feature service (for example `src/app/classes/class-api.service.ts`) using relative `/api/...` URL and typed `HttpClient` call.
3. For POST/PUT/DELETE, rely on the global `authInterceptor` credentials and XSRF provider; if backend requires the XSRF cookie to be bootstrapped, follow `AuthService.ensureCsrfCookie()` / `ClassApiService.post()`.
4. Call the service from component, expose loading/error/success via signals, and render recovery/retry feedback.
5. If the API is new, update the separate backend project and its security/DTO/API documentation. Validate exact path, role access, status and payload against backend source.

### Add a new course route/screen

1. Implement a standalone component in `src/app/pages/2bac/` or a skill subdirectory; use typed inputs/signals and semantic template markup.
2. Add a lazy route and title to `src/app/app.routes.ts`; place specific routes before `:unitId`/`:skill` catch-all patterns.
3. If adding a skill path, update `UNIT_SKILLS` and helper functions in `unit-skill-routes.ts`; adjust unit hub links/availability in `unit-hub.component.ts`.
4. Add loading, empty, error, responsive and keyboard states. Add/update relevant spec if the task includes test work.

### Add a reading task

1. Add a typed `ReadingExam` module under `src/app/reading/unit-N/` (standard and optional SEN variant).
2. Add corresponding `AnswerKey` entries in that unit’s `keys.ts`; ensure IDs exactly match questions, marks total the intended score, and accepted phrases reflect passage wording.
3. Add a `ReadingEntry` in `src/app/reading/reading.registry.ts` with unique slug, metadata, dynamic imports, and key loader.
4. For a new unit, add a route in `app.routes.ts` and course title/number in `unit-data.ts` if needed.
5. Expand `reading.assessment.spec.ts` with scoring and edge cases, then run `npm test` when verification is requested.

### Add a crossword puzzle

1. Add JSON matching `Crossword` shape under `public/crosswords/unit-N/`, with lowercase/hyphen ID convention `unit-N_<difficulty>_<number>` and valid dimensions/placements.
2. Add a manifest entry and ensure its `file`, difficulty, ID, title, and word count agree with the puzzle.
3. `CrosswordService` currently allows IDs via regex and generates the JSON path; no component change is needed if the pattern and manifest remain consistent.
4. Add data validation/manual solve review; current scoring depends on accurate crossing coordinates and answer lengths.

### Add a database migration or server endpoint

1. Backend database migrations do **not** belong in this frontend repo. Coordinate in the adjacent backend project (`../backend/src/main/resources/db/migration/` is the observed migration location); follow that project’s `AGENTS.md`/migration conventions and never modify schema from frontend code.
2. Implement backend entity/DTO/service/controller/security and migration there, matching existing API patterns and auth/XSRF rules.
3. In this frontend, add/adjust the typed client method and UI handling under the relevant `src/app/<feature>/` directory; update `app.routes.ts` only if a new screen is needed.
4. Keep payload/response contract synchronized. Add frontend and backend tests in their respective projects and run their own build/test commands.

### Update dependencies or deployment

1. Edit dependency ranges in `package.json`, regenerate `package-lock.json` with npm, and verify Angular builder/build budgets.
2. For build inputs/asset handling, edit `angular.json`; for dev API target, edit `proxy.config.json`.
3. For container behavior, edit `Dockerfile` and `nginx.conf`; preserve the SPA fallback and unprivileged runtime.
4. Configure production OAuth/API routing through environment/deployment setup. The current frontend has no runtime env injection mechanism.

## 11. Glossary

- **2BAC / 2 Bac:** second-year baccalaureate; the target course level.
- **SEN:** adapted reading practice version with simplified/shorter material and flexible timing language.
- **Unit:** curriculum topic/course grouping, numbered 1–10.
- **Skill:** vocabulary, grammar, reading, function (language function/opinion), or writing.
- **Function:** English communicative language, especially expressing and supporting opinions in current Unit 1 content.
- **Crossword manifest:** `index.json` catalogue of available puzzles and their IDs/assets.
- **PlacedWord:** crossword answer plus derived grid coordinates, clue number and direction.
- **Answer key:** client-loaded expected/accepted answer information used by the reading scorer.
- **Review status:** reading answer state where automatic phrase scoring is uncertain; user is shown expected answer/feedback.
- **Streak freeze:** backend-provided allowance shown in dashboard to protect a learning streak.
- **CSRF / XSRF:** cross-site request forgery protection; app uses `XSRF-TOKEN` cookie and `X-XSRF-TOKEN` request header.
- **OAuth:** Google sign-in redirect via backend authorization endpoint.
- **SPA fallback:** Nginx serves `index.html` for application routes so Angular Router can resolve direct URLs.
- **Login gate:** shared flow asking anonymous users to sign in before AI feedback or saving a score.
