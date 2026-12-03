# 9issemi Frontend — AI Handoff

## Purpose and scope

9issemi is a responsive Angular web application for Moroccan second-year baccalaureate English learning. It combines a public course experience with student accounts, skill lessons and exercises, reading assessments, class collaboration, and progress/reward views. The frontend is a client-side single-page application; user accounts, scoring services, class data, and most progress data depend on a separately deployed backend.

This document describes the repository as inspected on 2026-11-16. It is a frontend repository rooted at this directory. A backend source tree is adjacent to it in the workspace, but backend code is outside this document’s project inventory. The current working tree also contains modified and untracked files (including Unit 2 grammar work); those files are present in the handoff below. Do not assume they are committed.

## Repository tree

The maintained/configuration tree is shown below. The requested generated/vendor exclusions are applied (`node_modules`, `.git`, `dist`, `build`, `venv`, and `__pycache__`). `.angular/cache` is Angular-generated, ignored cache data and is summarized separately rather than expanded as application source. Binary image/icon assets are listed but are not rendered inline.

```text
.
├── .dockerignore
├── .postcssrc.json
├── Dockerfile
├── README.md
├── angular.json
├── exam-platform-frontend/
│   ├── .editorconfig
│   ├── .gitignore
│   ├── .prettierrc
│   └── .vscode/
│       ├── extensions.json
│       ├── launch.json
│       └── tasks.json
├── nginx.conf
├── package-lock.json
├── package.json
├── proxy.config.json
├── public/
│   ├── crosswords/unit-1/
│   │   ├── easy-1.json
│   │   ├── easy-2.json
│   │   ├── easy-3.json
│   │   ├── easy-4.json
│   │   ├── easy-5.json
│   │   ├── easy-6.json
│   │   ├── easy-7.json
│   │   ├── hard-1.json
│   │   ├── index.json
│   │   ├── normal-1.json
│   │   ├── normal-2.json
│   │   ├── normal-3.json
│   │   ├── normal-4.json
│   │   └── normal-5.json
│   ├── favicon.ico
│   ├── tiny_logo.png
│   └── tiny_logo.svg
├── src/
│   ├── app/
│   │   ├── app.config.ts
│   │   ├── app.html
│   │   ├── app.routes.ts
│   │   ├── app.scss
│   │   ├── app.spec.ts
│   │   ├── app.ts
│   │   ├── auth/
│   │   │   ├── auth-shell.component.ts
│   │   │   ├── auth.guard.ts
│   │   │   ├── auth.interceptor.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── google-button.component.ts
│   │   │   ├── sign-in.component.ts
│   │   │   ├── sign-up.component.ts
│   │   │   └── streak.service.ts
│   │   ├── classes/
│   │   │   ├── class-api.service.ts
│   │   │   └── class-panel.component.ts
│   │   ├── dashboard/
│   │   │   ├── daily-challenge.component.ts
│   │   │   ├── daily-challenge.service.ts
│   │   │   └── dashboard.component.ts
│   │   ├── exercises/crossword/
│   │   │   ├── crossword-clues.component.ts
│   │   │   ├── crossword-grid.component.ts
│   │   │   ├── crossword-input-panel.component.ts
│   │   │   ├── crossword-list.component.ts
│   │   │   ├── crossword-page.component.ts
│   │   │   ├── crossword.model.ts
│   │   │   └── crossword.service.ts
│   │   ├── home/home.component.ts
│   │   ├── pages/
│   │   │   ├── 2bac/
│   │   │   │   ├── exercise-type-chooser.component.ts
│   │   │   │   ├── exercise-type-page.component.ts
│   │   │   │   ├── function-lesson.component.ts
│   │   │   │   ├── grade-hub.component.ts
│   │   │   │   ├── national-exam.component.ts
│   │   │   │   ├── skill-lesson.component.ts
│   │   │   │   ├── unit-data.ts
│   │   │   │   ├── unit-hub.component.ts
│   │   │   │   ├── unit-placeholder.component.ts
│   │   │   │   ├── unit-skill-routes.ts
│   │   │   │   ├── writing-short-story.component.ts
│   │   │   │   ├── unit-1/
│   │   │   │   │   ├── grammar-exercises.component.ts
│   │   │   │   │   ├── grammar-lesson.component.ts
│   │   │   │   ├── vocabulary-lesson.component.ts
│   │   │   │   └── unit-2/
│   │   │   │       ├── grammar-exercise-list.component.ts
│   │   │   │       ├── grammar-exercise.component.ts
│   │   │   │       └── grammar-lesson.component.ts
│   │   │   └── leaderboard/leaderboard.component.ts
│   │   ├── profile/profile.component.ts
│   │   ├── reading/
│   │   │   ├── reading-exam.component.ts
│   │   │   ├── reading-list.component.ts
│   │   │   ├── reading-timer.spec.ts
│   │   │   ├── reading-timer.ts
│   │   │   ├── reading.assessment.spec.ts
│   │   │   ├── reading.assessment.ts
│   │   │   ├── reading.models.ts
│   │   │   ├── reading.registry.ts
│   │   │   ├── unit-1/
│   │   │   │   ├── keys.ts
│   │   │   │   ├── text-1.ts
│   │   │   │   ├── text-1-sen.ts
│   │   │   │   ├── text-2.ts
│   │   │   │   └── text-2-sen.ts
│   │   │   ├── unit-2/
│   │   │   │   ├── keys.ts
│   │   │   │   ├── text-1.ts
│   │   │   │   └── text-1-sen.ts
│   │   │   ├── unit-3/
│   │   │   │   ├── keys.ts
│   │   │   │   ├── text-1.ts
│   │   │   │   └── text-1-sen.ts
│   │   │   ├── unit-4/
│   │   │   │   ├── keys.ts
│   │   │   │   ├── text-1.ts
│   │   │   │   └── text-1-sen.ts
│   │   │   ├── unit-5/
│   │   │   │   ├── keys.ts
│   │   │   │   ├── text-1.ts
│   │   │   │   └── text-1-sen.ts
│   │   │   ├── unit-6/
│   │   │   │   ├── keys.ts
│   │   │   │   ├── text-1.ts
│   │   │   │   └── text-1-sen.ts
│   │   │   ├── unit-7/
│   │   │   │   ├── keys.ts
│   │   │   │   ├── text-1.ts
│   │   │   │   └── text-1-sen.ts
│   │   │   ├── unit-8/
│   │   │   │   ├── keys.ts
│   │   │   │   ├── text-1.ts
│   │   │   │   └── text-1-sen.ts
│   │   │   ├── unit-9/
│   │   │   │   ├── keys.ts
│   │   │   │   ├── text-1.ts
│   │   │   │   └── text-1-sen.ts
│   │   │   └── unit-10/
│   │   │       ├── keys.ts
│   │   │       ├── text-1.ts
│   │   │       └── text-1-sen.ts
│   ├── environments/environment.ts
│   ├── environments/environment.prod.ts
│   ├── index.html
│   ├── main.ts
│   └── styles.scss
├── tsconfig.app.json
├── tsconfig.json
└── tsconfig.spec.json
```

`git ls-files` contains 126 tracked paths at inspection time; the current working tree includes additional untracked Unit 2 grammar files and a navbar file, along with other modified files. The ignored `.angular/cache` directory contained 36 generated cache files (about 7.8 MB), including Angular/Vite bundles, source maps, compiler cache/database files, and a Vitest result cache; it is not application source and should not be edited or committed.

## Configuration and toolchain

- **Framework:** Angular 22 standalone application, Angular CLI 22.1.7. Main bootstrap is `src/main.ts`, with providers in `src/app/app.config.ts`.
- **Language:** TypeScript 6 (`~6.0.2`), strict-ish compiler checks configured in `tsconfig.json`, with separate app and spec configs.
- **UI:** Angular template syntax and component SCSS; Tailwind CSS 4 via `@tailwindcss/postcss` in `.postcssrc.json`; global styles in `src/styles.scss` and auth primitives in `src/app/app.scss`. Fonts are Inter and Montserrat loaded from Google Fonts in `src/index.html`.
- **Other dependencies:** RxJS 7.8, Chart.js 4.6, canvas-confetti 1.9.4. Unit tests use Vitest 4 and jsdom.
- **Lockfile:** npm lockfile v3, 539 package entries. Direct locked versions include Angular core 22.1.5, CLI 22.1.7, TypeScript 6.0.3, Vitest 4.1.11, Tailwind 4.3.3, Chart.js 4.6.1, and canvas-confetti 1.9.4.
- **CLI scripts:** `npm start` (`ng serve`), `npm run build` (`ng build`), `npm run watch` (development watch build), and `npm test` (`ng test`). Production is the default build configuration; build budgets warn at 500 kB initial JS and error at 1 MB, and component styles warn at 4 kB/error at 8 kB.
- **Dev API proxy:** `proxy.config.json` forwards `/api` to `http://localhost:8080`, with TLS disabled and `changeOrigin: false`.
- **Container deployment:** `Dockerfile` uses Node 20 Alpine to run `npm ci` and production build, then copies the browser output into `nginxinc/nginx-unprivileged:alpine`. Nginx listens on port 8080 and falls back to `index.html` for SPA routes. `environment.prod.ts` sets `oauthBase` to an empty string with a deployment configuration comment; set the correct OAuth origin/path for the target deployment if OAuth is not same-origin.
- **Repo metadata:** the `.editorconfig`, `.gitignore`, `.prettierrc`, and VS Code launch/tasks/extensions settings live under `exam-platform-frontend/`, while the Angular project itself is at the repository root. `.dockerignore` excludes `node_modules`, `dist`, `.angular`, Markdown files, and `.git`; this means the README and this handoff file are not copied into the Docker build context image.

`README.md` is still the default Angular CLI README and does not explain the product features or backend contract. This file is intended to fill that handoff gap.

## Application architecture

- `App` is the root standalone component. It renders the shared navbar and root router outlet.
- `app.routes.ts` defines lazy-loaded standalone route components. Most public/course pages are accessible without authentication. Dashboard, profile, leaderboard, and future signed-in routes are children of `ShellComponent` guarded by `authGuard`.
- `AuthService` owns the current-user signal and auth/profile API calls. `authInterceptor` adds `withCredentials: true` globally so cookie sessions and XSRF cookies reach the backend. It deliberately does not redirect globally on failures.
- Services use Angular `HttpClient`, RxJS, and signals. Course lessons are largely inline/component-driven; reading content and answer keys are dynamically imported by the registry; crossword JSON is static under `public/` and loaded over HTTP.
- Shared user-facing primitives include navbar, auth shell, account/login gate, avatar options, loading copy, streak helpers, class panel, and typed course route helpers.

### Route map

| Route family | Purpose / implementation |
|---|---|
| `/` | Public landing page; checks `/api/auth/me` to show dashboard link for signed-in users. |
| `/sign-in`, `/sign-up` | Cookie-session auth forms and Google OAuth entry point. Sign-in supports a validated local `returnUrl`. |
| `/2-bac` | Grade/course overview: ten units and national exam preparation entry. |
| `/2-bac/unit/:unitId` | Unit skill hub (vocabulary, grammar, reading, function, writing). |
| `/2-bac/unit/:unitId/vocabulary` | Vocabulary lesson component; currently intended for Unit 1 data/API. |
| `/2-bac/unit/:unitId/vocabulary/exercises/crosswords` | Crossword catalogue grouped by easy/normal/hard, using the unit manifest. |
| `/2-bac/unit/:unitId/vocabulary/exercises/crosswords/puzzle?id=…` | Crossword activity; default ID is `unit-{id}_normal_1`. |
| `/2-bac/unit/1/grammar`, `/2-bac/unit/1/grammar/exercises` | Unit 1 infinitive/gerund lesson and local grammar exercise sets. |
| `/2-bac/unit/2/grammar`, `/2-bac/unit/2/grammar/exercises`, `/2-bac/unit/2/grammar/exercises/:exerciseId` | Unit 2 modal grammar lesson, exercise catalogue, and per-exercise practice backed by `/api/grammar/...`. These files are present as untracked current work at inspection. |
| `/2-bac/unit/1/function` | Opinion language lesson with AI feedback exercise. |
| `/2-bac/unit/:unitId/:skill/lesson` | Generic strategy/lesson page; writing links to the short-story lesson. |
| `/2-bac/unit/:unitId/:skill/exercises` | Exercise type chooser. |
| `/2-bac/unit/:unitId/:skill/exercises/:type` | Generic “being prepared” activity page for non-specialized exercise types. |
| `/2-bac/unit/:unitId/writing/lesson/short-story` | Seven-step story planning, sequencing, and AI feedback lesson. |
| `/2-bac/unit/{1..10}/reading` | Reading task listing per unit, standard and adapted where registered. |
| `/2-bac/reading`, `/2-bac/reading/:slug` | National reading list/exam routes. Registry currently returns no national exam metadata, so list has no registered entries. |
| `/2-bac/national-exam`, `/2-bac/unit/1/exam` | National prep landing and Unit 1 exam placeholder. |
| `/2-bac/exercices/unit-1/vocabulary/crosswords` and `/.../crossword` | Legacy French-spelled crossword route aliases. |
| `/dashboard`, `/profile`, `/leaderboard` | Auth guarded student area. |

There is a generic wildcard redirect to `/sign-in`. Explicit route order is important: specific vocabulary/crossword/reading/grammar routes appear before parameterized skill and unit routes.

## Feature and domain notes

### Accounts and profile

Registration supports STUDENT and TEACHER roles. Teacher accounts can be `PENDING_APPROVAL` or `REJECTED`; sign-up and sign-in show distinct status messaging. The form uses required/format/length validation, password confirmation, password visibility controls, loading state, and server error feedback. Google sign-in redirects to `${environment.oauthBase}/oauth2/authorization/google`.

Auth endpoints called by the client include `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, and `/api/auth/me`; profile calls include `/api/users/profile-picture` and `/api/users/display-name`. Before mutating calls, auth and several feature services attempt a `/api/auth/me` request if `XSRF-TOKEN` is missing, because the backend issues the cookie on first request. Angular XSRF uses cookie `XSRF-TOKEN` and header `X-XSRF-TOKEN`.

Profile supports an 80-character display name, image upload restricted to PNG/JPEG/GIF up to 10 MB (resized client-side to a max 512-pixel edge, JPEG 0.8), and six emoji avatars. Emoji selections are session-only; uploaded photos are account-backed. English/French/Arabic language preference is stored in localStorage on this device; interface translation is not implemented. Navbar account controls expose profile/dashboard, language selection, and sign out; navbar visibility hides while scrolling down and returns while scrolling up or when it contains focus.

### Courses and practice

The ten course units and titles are maintained in `unit-data.ts`: The Gifts of Youth, Humour, Education, Sustainable Development, Women and Power, Cultural Values, Citizenship, International Organisations, Science and Technology, and Brain Drain. The unit hub currently marks all five skills available, while several generic lesson/activity pages remain strategy copy or “coming soon”. Availability labels therefore do not always mean a complete distinct lesson/exercise is implemented for each unit.

- **Unit 1 vocabulary:** loads `/api/vocabulary/unit/:unitId`; includes word cards, definitions, parts of speech, known-word toggles, contextual reading, collocations, word families, and common mistakes. Crossword datasets are local public JSON.
- **Unit 1 grammar:** full/bare infinitives and gerunds after verbs/prepositions, spelling rules, interactive examples, and local self-check quizzes. Exercise sets cover full infinitive, bare infinitive, gerunds, and mixed forms; completed grades post to `/api/progress/save`.
- **Unit 2 grammar:** lesson and exercise endpoints load modals and exercise content from the backend. The current working tree includes `unit-2/grammar-lesson.component.ts`, `grammar-exercise-list.component.ts`, and `grammar-exercise.component.ts`; check git status and related backend migrations before changing this feature.
- **Function:** explains opinion starters, agreement/disagreement, reasons/connectors, and verb forms; sends writing to `/api/function/opinion/feedback`, validates response shape, shows positives/negatives/annotated feedback, and records a FUNCTION score/streak.
- **Writing:** generic writing guidance plus a seven-step short-story sequence (story stages, roller-coaster outline, model, planning, tenses, ordering, own draft). State is persisted per unit to localStorage. The sequencing score is saved through the login gate; AI feedback calls `/api/writing/story/feedback` and requires sign-in.
- **Crosswords:** 13 puzzles for Unit 1: seven easy (10 words each), five normal (15 words each), and one hard (25 words); grids range from 10×10 through 17×17. A word bank halves point value, the clue action reveals the first letter, and checking compares all intersecting letters. Scores post as VOCABULARY progress. The implementation currently posts directly to `/api/progress/save`; it does not route anonymous crossword scores through the shared login gate.
- **Daily challenge:** loads/starts/submits `/api/challenges/daily`; preserves in-progress answers in localStorage by user ID and challenge date, and shows a timer/progress/result state.

### Reading assessment system

`reading.models.ts` defines exam/section/question, answer key, answer, and assessment types. `reading.registry.ts` maps slugs to lazy-loaded exams and answer keys. `reading.assessment.ts` performs deterministic client-side scoring: exact choice matching; normalization for short answers; optional accepted phrases; phrase groups for partial marks; half credit for the choice or justification portion of true/false justification items; and a `review` status where free text cannot be safely judged. SEN keys may permit one minor spelling edit. `reading-timer.ts` contains pure countdown helpers, tested by `reading-timer.spec.ts`.

The exam UI supports question navigation, answered progress, review flags, passage collapse/focus mode, font scaling, an optional non-auto-submitting countdown, submit/discard confirmation dialogs, local attempt restoration, results, and answer review. Attempts (answers, result, deadline) are stored under `reading-attempt:{slug}`. Scores are passed to `StreakService` as READING progress.

| Unit | Registered reading content | Status |
|---|---|---|
| 1 | “Be the Best Version of Yourself” (standard/SEN) and “Small Actions, Big Changes” (standard/SEN) | Four full tasks with keys. |
| 2 | Humour / “Why Is Humour Important?” | Standard and SEN tasks with keys. |
| 3 | Education / “Three Ways of Learning” | Standard and SEN tasks with keys. |
| 4 | Sustainable Development | Placeholder text and empty keys. |
| 5 | Women and Power / equal opportunities | Standard and SEN tasks with keys. |
| 6 | Cultural values / respecting different cultures | Standard and SEN tasks with keys. |
| 7 | Responsible citizenship / “A Good Citizen” | Standard and SEN tasks with keys. |
| 8 | International Organisations | Placeholder text and empty keys. |
| 9 | Science and technology | Standard and SEN tasks with keys. |
| 10 | Brain Drain | Placeholder text and empty keys. |

There are currently 17 full reading tasks across Units 1, 2, 3, 5, 6, 7, and 9 (Unit 1 has two passages per version); Units 4, 8, and 10 have six placeholder tasks. Because the answer keys are bundled in the browser, they are suitable for practice only and are not secure for high-stakes/proctored assessment. Short-answer phrase matching is intentionally limited and can miss semantically correct alternatives.

### Progress, classes, and rewards

`StreakService` posts activities to `/api/progress/activity`, progress to `/api/progress/save`, and refreshes `/api/auth/me`. The dashboard reads `/api/progress/dashboard` and `/api/progress/points`, shows streak/freezes, individual/class points, earned badges, daily challenge, class panel, and Chart.js charts. The score timeline and skill mastery data are currently hard-coded sample values (`mockExerciseHistory` and static timeline series), even though streak and points are API-backed. Make this distinction clear in product-facing explanations until a real history endpoint is integrated.

Class APIs are `/api/classes/my-class`, `/api/classes/leaderboard`, `/api/classes` (create), and `/api/classes/join`. A class can have up to 20 students (as described in UI). The leaderboard shows podium, top classes, and the signed-in user’s class even if it is outside the displayed top ten.

The login gate (`LoginGateService` plus `LoginGateModalComponent`) supports save-score and AI-feedback gates. A pending score can survive an auth redirect in `sessionStorage` under `9issemi.pending-progress`; successful login triggers a post through an Angular effect. `EasterEggService` triggers a reduced-motion-aware confetti effect and “+50 Bonus Points” toast after five logo clicks; the frontend code itself only sets the UI state and does not visibly post a bonus-points API call.

### Backend integration inventory

All requests use relative `/api` paths (proxied to port 8080 in development; deployment must route the same origin or configure infrastructure accordingly). API shapes inferred from frontend TypeScript:

| Endpoint(s) | Frontend owner | Use |
|---|---|---|
| `/api/auth/{register,login,logout,me}` | `AuthService`, navbar, guards | Cookie auth, session restoration, CSRF bootstrap. |
| `/api/users/{profile-picture,display-name}` | `AuthService`, profile | Profile updates. |
| `/api/vocabulary/unit/:unitId` | Unit 1 vocabulary lesson | Vocabulary payload (word groups, context paragraph, collocations, pairs, mistakes). |
| `/api/grammar/unit/:unitId`, `/api/grammar/unit/:unitId/exercises`, `/api/grammar/unit/2/exercises/:id`, `/api/grammar/exercises/:id/grade` | Unit 2 grammar components | Lesson, exercise list/detail, grading. |
| `/api/function/opinion/feedback` | Function lesson | Opinion text feedback (annotated text, positives/negatives, score). |
| `/api/writing/story/feedback` | Short story lesson | AI writing feedback (positives/negatives, score/maxScore). |
| `/api/progress/{activity,save,dashboard,points}` | Streak, lesson, dashboard, crossword | Activity/streak, score persistence and summaries. |
| `/api/classes/{my-class,leaderboard,join}` and `/api/classes` | Class API/panel/leaderboard | Class details, create/join, standings. |
| `/api/challenges/daily[/{start,submit}]` | Daily challenge service | Retrieve, start, and submit the daily task. |

The backend contract is not represented by a generated OpenAPI document in this frontend. Coordinate schema changes with the adjacent backend project. Verify any status codes and role/security rules against backend code rather than relying only on UI assumptions.

## State and persistence

| Data | Location | Lifetime / behavior |
|---|---|---|
| Auth session | HttpOnly/backend cookies; in-memory `AuthService.currentUser` signal | Restored with `/api/auth/me` at navbar/home/guard as needed. |
| Pending gated progress | `sessionStorage['9issemi.pending-progress']` | Survives page navigation/auth redirect within the tab; validated before use. |
| Reading attempt | `localStorage['reading-attempt:{slug}']` | Per browser/device and slug; includes answers, submitted result and optional timer deadline. |
| Story lesson | `localStorage['9issemi.short-story.unit-{unitId}']` | Per browser/device and unit; includes plan, ordering, draft and feedback. |
| Daily challenge answers | User/date-keyed localStorage | Reused for the active user and challenge date; cleared after successful submission. |
| Preferred language | `localStorage['preferredLanguage']` | Device-only preference; no translation effect yet. |
| Avatar choice | Current user signal only | Emoji choice is session-only; uploaded image is sent to backend. |
| Known vocabulary words / chart mastery | Component state/static data | Not a durable server-backed progress record in the current implementation. |

## Accessibility and responsive behavior

The UI generally uses semantic headings, labels, fieldsets, live status/error messages, button labels, `aria-expanded`/`aria-pressed`, reduced-motion handling for the logo confetti, and visible focus styles. Tailwind breakpoints make layouts single-column first, then multi-column on tablet/desktop. Reading has font-size controls, passage focus mode, and non-color-only result labels; charts also offer data tables.

For follow-up UI work, keep keyboard operation and visible focus, ensure dialogs return focus and have complete keyboard handling, preserve touch target sizes, verify color contrast on status colors, and check every breakpoint. Existing modal/menus should be manually checked for focus trapping and focus restoration; the login gate is a custom dialog-like overlay while class and reading confirmation dialogs use the native `<dialog>` element. No formal WCAG audit is recorded here.

## Tests and verification status

Existing specs are `src/app/app.spec.ts`, `src/app/reading/reading-timer.spec.ts`, and `src/app/reading/reading.assessment.spec.ts`. The reading assessment spec exercises 10-mark standard/SEN scoring, partial justification credit, review status for uncertain free text, Small Actions versions, and minor typo tolerance. The timer spec checks countdown formatting and bounds. The app spec checks component creation and router outlet rendering.

Tests/build were **not run** while preparing this handoff. The codebase was read and inspected for structure/configuration, and static data file shapes and puzzle counts were enumerated. Use `npm ci`, then `npm start`, `npm test`, or `npm run build` as appropriate when implementation verification is requested.

## Known gaps and handoff cautions

1. Unit 4, Unit 8, and Unit 10 reading lessons are placeholders (both versions) and their answer-key modules are empty. The reading list currently displays these as tasks, so users can enter an empty assessment.
2. `getNationalExamMeta()` returns `[]`; the national reading route has no registry entries. The national exam page and Unit 1 exam route are placeholders.
3. Several generic unit skill pages route to generic strategy content or “practice being prepared” pages. Unit 1 vocabulary and grammar are the clearest fully developed local experiences; Unit 2 grammar has backend-dependent, untracked current work.
4. Dashboard score history and mastery chart values are hard-coded examples, not actual `/api` history data.
5. Reading answer keys ship client-side. Never use this scorer for secure exams without moving evaluation to the server.
6. Production `oauthBase` is empty by default and must match deployment OAuth routing. Runtime backend API origin is expected to be same-origin or supplied by infrastructure.
7. Function feedback renders `annotatedText` through Angular `[innerHTML]`. Confirm server-side sanitization and only return trusted/sanitized markup; do not bypass Angular sanitization.
8. The frontend’s `EasterEggService` says it awards bonus points, but the visible implementation only displays confetti/toast and does not call a progress endpoint for the bonus.
9. Sign-in links to `/forgot-password`, but no forgot-password route is defined in `app.routes.ts`; it currently falls through the wildcard redirect.
10. Profile language persistence accesses localStorage directly in a few places without a try/catch, unlike some other storage helpers. Consider graceful fallback in restricted browser contexts.
11. Angular `src/assets` is referenced by the build config but no `src/assets` directory appears in the repository tree; current public assets are copied from `public/`.

## Source map by responsibility

- **Bootstrap, shell, navigation:** `src/main.ts`; `src/app/app.{ts,html,scss}`; `src/app/app.config.ts`; `src/app/app.routes.ts`; `src/app/shell/shell.component.ts`; `src/app/shared/site-navbar.component.ts`.
- **Auth/profile:** all `src/app/auth/*.ts`; `src/app/profile/profile.component.ts`; `src/app/shared/avatar-options.ts`.
- **Course structure and Unit 1/2 learning:** `src/app/pages/2bac/*.ts`; `src/app/pages/2bac/unit-1/*.ts`; `src/app/pages/2bac/unit-2/*.ts`.
- **Reading engine/content:** `src/app/reading/*.ts`; `src/app/reading/unit-{1..10}/*.ts`.
- **Vocabulary crosswords:** `src/app/exercises/crossword/*.ts`; `public/crosswords/unit-1/*.json`.
- **Dashboard/class/rewards:** `src/app/dashboard/*.ts`; `src/app/classes/*.ts`; `src/app/pages/leaderboard/leaderboard.component.ts`; `src/app/shared/{easter-egg.service.ts,loading-messages.ts,login-gate-modal.component.ts,login-gate.service.ts}`.
- **Static/global UI:** `src/styles.scss`, `src/index.html`, `public/tiny_logo.{png,svg}`, `public/favicon.ico`.
- **Build/deployment/editor config:** `package.json`, `package-lock.json`, `angular.json`, `.postcssrc.json`, `proxy.config.json`, `tsconfig*.json`, `Dockerfile`, `nginx.conf`, `.dockerignore`, and `exam-platform-frontend/` metadata.

