# Backend architecture and API

## 1. Overview

This Spring Boot backend serves authentication, teacher approval, classes and leaderboards, daily challenges, grammar and vocabulary content, saved progress, profile updates, and AI-assisted writing feedback. Its Java packages are organized by domain under `com.examplatform` (see the file tree below); persistence is split between Spring Data JPA entities/repositories and direct SQL through `JdbcTemplate` for grammar and vocabulary content. The project uses Spring Boot **4.1.1**, Java **21**, Maven, PostgreSQL/Flyway, Spring Security OAuth2 client and JWT resource-server support, and H2 for the test profile. Dependency versions are inherited from the Spring Boot parent; the POM does not pin individual dependency versions. See [`pom.xml`](pom.xml).

## 2. How to run locally

The default profile is `dev`, set in [`application.yaml`](src/main/resources/application.yaml). From `backend/`, run:

```sh
./mvnw spring-boot:run
```

The dev profile expects PostgreSQL at `jdbc:postgresql://localhost:5432/examplatform`. `DB_USER` and `DB_PASSWORD` default to `postgres`; create the database and have its schema ready for Flyway before starting. The dev YAML also references `OPENROUTER_API_KEY`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET` without fallback values. `JWT_SECRET` is optional in the base config and defaults to a development-only value; `JwtService` requires it to be at least 32 bytes. The dev profile sets `app.frontend-url` to `http://localhost:4200`.

For production, set `DB_URL`, `DB_USER`, `DB_PASSWORD`, and `JWT_SECRET`; there is no default for these in [`application-prod.yaml`](src/main/resources/application-prod.yaml). The production YAML does not define the Google client registration or OpenRouter properties that appear in dev, so those integrations need configuration before they can be used there. See the property-name caveat under [Known gaps](#10-known-gaps--placeholders).

### Deploying the database on Neon

Create a Neon PostgreSQL project and use its connection details as deployment secrets. Set `SPRING_PROFILES_ACTIVE=prod`, `DB_USER`, `DB_PASSWORD`, and `JWT_SECRET` in the backend service environment. Set `DB_URL` to the Neon host and database in JDBC form, for example `jdbc:postgresql://<host>/<database>?sslmode=require`; copy the host, database, role, and password from Neon rather than committing them to this repository. If Neon supplies a pooled endpoint, it can be used for the application connection as well.

On the first application startup, Spring Boot runs all Flyway migrations in `src/main/resources/db/migration` and Hibernate validates the resulting schema. This expects a new, empty database/schema: `baseline-on-migrate` is disabled, so an existing non-empty schema without Flyway history will stop startup rather than be adopted automatically. Keep the Neon credentials in the hosting provider's secret/environment settings, not in chat, source control, or a checked-in `.env` file. After deployment, check the service logs for Flyway's completed migration and the health endpoint for database connectivity.

The repository also has `application-local-h2.yaml`, but it does not disable the common Flyway configuration. Its compatibility with the PostgreSQL-specific migration SQL is therefore **needs confirmation**. Automated tests use the separate test configuration described under [Testing](#9-testing).

## 3. Configuration

The table covers meaningful settings in `application*.yaml` and test-only `src/test/resources/application-test.yaml`. Placeholders are shown as written in YAML. “Unset” means no value is supplied by that file.

| Property | Default / configured value | Profile | Purpose |
|---|---|---|---|
| `spring.application.name` | `examplatform` | all | Spring application name. |
| `spring.profiles.active` | `dev` | base | Default active profile; external profile selection can override it. |
| `spring.jpa.open-in-view` | `false` | base | Disables Open EntityManager in View. |
| `spring.flyway.enabled` | `true` | base | Enables Flyway. |
| `spring.flyway.locations` | `classpath:db/migration` | base | Migration directory. |
| `spring.flyway.baseline-on-migrate` | `false` | base | Does not automatically baseline a non-empty schema. |
| `management.endpoints.web.exposure.include` | `health, info` | base | Exposes Actuator health and info endpoints over HTTP. |
| `management.endpoint.health.show-details` | `when-authorized` | base | Health detail visibility in base config. |
| `app.jwt.secret` | `${JWT_SECRET:dev-only-insecure-secret-change-me-32bytesmin}` | base | HS256 signing and verification secret; at least 32 bytes required by `JwtService`. |
| `app.jwt.access-token-ttl` | `15m` | base | Access token lifetime. |
| `app.jwt.refresh-token-sliding-ttl` | `4h` | base | Refresh-token sliding lifetime. |
| `app.jwt.refresh-token-absolute-ttl` | `12h` | base | Refresh-token family maximum lifetime. |
| `app.jwt.cookie-secure` | `false` | base | Present in YAML, but does not match the `secureCookies` record property (`app.jwt.secure-cookies`). |
| `app.jwt.secure-cookies` | Unset; primitive boolean falls back to `false` | all | Property name expected by `JwtProperties`; controls Secure on auth cookies. |
| `spring.app.jwt.secure-cookies` | `false` | dev (as nested in YAML) | This is the path written in dev YAML; it does not bind to the `app.jwt` record prefix. |
| `spring.servlet.multipart.max-file-size` | `2MB` | dev, prod | Per-file upload cap. |
| `spring.servlet.multipart.max-request-size` | `2MB` | dev, prod | Multipart request cap. |
| `spring.ai.api-key` | `${OPENROUTER_API_KEY}` (required placeholder) | dev | Set in dev YAML; no Spring AI dependency or consumer was found in this backend. |
| `spring.ai.url` | `https://openrouter.ai/api/v1/chat/completions` | dev | URL property; the feedback services construct this URL directly. |
| `spring.ai.model` | `meta-llama/llama-3.1-8b-instuct:free` | dev | Model property; not used by the feedback services. |
| `spring.security.oauth2.client.registration.google.client-id` | `${GOOGLE_CLIENT_ID}` | dev | Google OAuth2 client id. |
| `spring.security.oauth2.client.registration.google.client-secret` | `${GOOGLE_CLIENT_SECRET}` | dev | Google OAuth2 client secret. |
| `spring.security.oauth2.client.registration.google.scope` | `email`, `profile`, `openid` | dev | Requested Google scopes. |
| `spring.security.oauth2.client.registration.google.redirect-uri` | `{baseUrl}/login/oauth2/code/google` | dev | OAuth callback path. |
| `spring.datasource.url` | `jdbc:postgresql://localhost:5432/examplatform` | dev | Local PostgreSQL JDBC URL. |
| `spring.datasource.username` | `${DB_USER:postgres}` | dev | Database username. |
| `spring.datasource.password` | `${DB_PASSWORD:postgres}` | dev | Database password. |
| `spring.datasource.driver-class-name` | `org.postgresql.Driver` | dev, prod | PostgreSQL JDBC driver. |
| `spring.jpa.hibernate.ddl-auto` | `validate` | dev, prod | Hibernate validates the schema; it does not create/update it. |
| `spring.jpa.show-sql` | `true` | dev; `false` prod | SQL logging. |
| `spring.jpa.properties.hibernate.format_sql` | `true` | dev | Formats Hibernate SQL output. |
| `spring.h2.console.enabled` | `false` | dev, prod | H2 console disabled. |
| `openrouter.api-key` | `${OPENROUTER_API_KEY:}` | dev | API key consumed by `FeedbackService` and `WritingFeedbackService`; blank disables these endpoints with 503. |
| `openrouter.model` | `${OPENROUTER_MODEL:meta-llama/llama-3.1-8b-instruct}` | dev | Model consumed by both feedback services. |
| `logging.level.com.examplatform` | `DEBUG` | dev; `INFO` prod | Application package log level. |
| `logging.level.root` | `INFO` | prod; otherwise framework default | Root log level. |
| `management.endpoint.health.show-details` | `always` | dev; `never` prod | Profile-specific health detail visibility. |
| `management.endpoints.web.exposure.include` | `health` | prod | Restricts Actuator HTTP exposure in prod. |
| `app.frontend-url` | `http://localhost:4200` | dev | OAuth success/failure redirect origin. No prod value is supplied here. |
| `server.tomcat.max-http-form-post-size` | `2MB` | dev, prod | Tomcat form POST size limit. |
| `server.port` | Unset (Spring Boot default `8080`) | all | No custom server port is defined in these files. |
| `spring.datasource.url` | `jdbc:h2:mem:examplatform;MODE=PostgreSQL;DB_CLOSE_DELAY=-1` | local-h2 | In-memory H2 database. |
| `spring.datasource.username` / `password` | `sa` / empty | local-h2 | H2 credentials. |
| `spring.datasource.driver-class-name` | `org.h2.Driver` | local-h2 | H2 driver. |
| `spring.jpa.hibernate.ddl-auto` | `create-drop` | local-h2 | Creates and drops JPA-mapped schema at lifecycle boundaries. |
| `spring.jpa.show-sql` | `true` | local-h2 | SQL logging. |
| `spring.h2.console.enabled` / `path` | `true` / `/h2-console` | local-h2 | Enables H2 console. |
| `spring.datasource.url` | `jdbc:h2:mem:testdb;MODE=PostgreSQL;DB_CLOSE_DELAY=-1` | test | In-memory H2 test database. |
| `spring.datasource.username` / `password` | `sa` / empty | test | H2 test credentials. |
| `spring.datasource.driver-class-name` | `org.h2.Driver` | test | H2 driver. |
| `spring.jpa.hibernate.ddl-auto` | `create-drop` | test | Creates and drops JPA-mapped test schema. |
| `spring.jpa.show-sql` | `false` | test | SQL logging disabled. |
| `spring.flyway.enabled` | `false` | test | Flyway disabled; the test profile does not apply migrations. |
| `spring.security.oauth2.client.registration.google.*` | test client id/secret, same three scopes and callback | test | Dummy registration values for Spring test context. |
| `logging.level.root` / `com.examplatform` | `WARN` / `INFO` | test | Test logging levels. |
| `app.frontend-url` | `http://localhost:4200` | test | OAuth redirect handler property. |

`app.jwt` is the only `@ConfigurationProperties` prefix (`JwtProperties`). The feedback services also inject `openrouter.api-key` and `openrouter.model` individually with `@Value`.

## 4. Data model

Six Java classes are annotated `@Entity`. Grammar and vocabulary tables are accessed with SQL, not JPA entities.

### `User` — `users`

Mapped in [`User.java`](src/main/java/com/examplatform/user/User.java). Columns include `id`, `email`, `username`, `display_name`, `badges`, `current_streak`, `last_activity_date`, `streak_freezes`, `profile_picture_url`, `password_hash`, `oauth_provider`, `oauth_subject`, `enabled`, `role`, `account_status`, `created_at`, and `updated_at`. `role` and `account_status` are Java enums stored as strings (`UserRole`: `STUDENT`, `TEACHER`, `ADMIN`; `AccountStatus`: `ACTIVE`, `PENDING_APPROVAL`, `REJECTED`); there are no JPA relationships declared on `User`. Created in V1; role/status in V2 (converted from PostgreSQL enum types to varchar/check constraints in V5); username and nullable password hash in V6; OAuth identity/display name in V7; badges in V8; profile picture in V9; streak fields in V11. See the [migration list](#5-database-migrations).

### `RefreshToken` — `refresh_tokens`

[`RefreshToken.java`](src/main/java/com/examplatform/auth/RefreshToken.java): `id`, `user_id`, `token_hash`, `token_family_id`, `expires_at`, `absolute_expires_at`, `revoked`, `created_at`. Required lazy `@ManyToOne` to `User`. V3 creates the table; V4 adds family id and absolute expiry for refresh-token rotation.

### `UserProgress` — `user_progress`

[`UserProgress.java`](src/main/java/com/examplatform/progress/UserProgress.java): `id`, `user_id`, `unit_number`, `skill`, `score`, `max_score`, and `created_at` (Java property `recordedAt`). Required lazy `@ManyToOne` to `User`. V10 creates the table; V14 repeats a `CREATE TABLE IF NOT EXISTS` for the same table and adds an idempotent user index. The Java mapping uses `skill` as a string rather than an enum.

### `DailyChallengeAttempt` — `user_daily_challenge_attempts`

[`DailyChallengeAttempt.java`](src/main/java/com/examplatform/daily/DailyChallengeAttempt.java): `id`, `user_id`, `challenge_date`, `started_at`, `completed_at`, `score`, `badge_awarded`; unique constraint on `(user_id, challenge_date)`. Required lazy `@ManyToOne` to `User`. Created in V12.

### `SchoolClass` — `classes`

[`SchoolClass.java`](src/main/java/com/examplatform/classes/SchoolClass.java): `id`, `name`, `join_code`, `owner_id`, `created_at`. Required lazy `@ManyToOne` owner relationship to `User`; join code is unique. Created in V13.

### `ClassMember` — `class_members`

[`ClassMember.java`](src/main/java/com/examplatform/classes/ClassMember.java): composite `@EmbeddedId` (`ClassMemberId`, columns `class_id` and `user_id`), `joined_at`, and required lazy `@ManyToOne` relationships to `SchoolClass` and `User` mapped via `@MapsId`. V13 creates the join table with a unique `user_id`, so a user can belong to one class.

No entity declares `@OneToMany`. Tables created by migrations but not mapped to an entity are `vocabulary_words`, `user_vocabulary_progress`, `grammar_lessons`, `grammar_exercises`, `grammar_exercise_attempts`, and `grammar_questions`; they are not all necessarily orphaned, since grammar and vocabulary controllers/services query them with `JdbcTemplate`.

### Repositories

- [`UserRepository.java`](src/main/java/com/examplatform/user/UserRepository.java) → `User`/`Long`; lookup by email, OAuth provider+subject, case-insensitive username, role+account status, and existence checks.
- [`RefreshTokenRepository.java`](src/main/java/com/examplatform/auth/RefreshTokenRepository.java) → `RefreshToken`/`Long`; find by token hash and token family id.
- [`SchoolClassRepository.java`](src/main/java/com/examplatform/classes/SchoolClassRepository.java) → `SchoolClass`/`Long`; case-insensitive pessimistic lock lookup by join code and join-code existence check.
- [`ClassMemberRepository.java`](src/main/java/com/examplatform/classes/ClassMemberRepository.java) → `ClassMember`/`ClassMemberId`; lookup by user and class, count class members, and membership existence.
- [`DailyChallengeAttemptRepository.java`](src/main/java/com/examplatform/daily/DailyChallengeAttemptRepository.java) → `DailyChallengeAttempt`/`Long`; lookup by user id and challenge date.
- [`UserProgressRepository.java`](src/main/java/com/examplatform/progress/UserProgressRepository.java) → `UserProgress`/`Long`; sum scores by user and list progress by user ordered by recorded time. The latter method is duplicated in the current file (see Known gaps).
- No Spring Data repository is used for vocabulary or grammar bank tables; the controllers query them using `JdbcTemplate`.

## 5. Database migrations

Flyway reads `classpath:db/migration`; the highest source migration is **V43**. A database fully migrated from this history is expected to have successful Flyway history through V43. The actual database state was not inspected. V10 and V14 both define `user_progress`; V14 uses `IF NOT EXISTS`, making its table creation redundant on a database that has already applied V10.

1. `V1__initial_schema.sql` — creates `users` with email/password, enabled and timestamps, plus email index.
2. `V2__add_roles_and_account_status_to_users.sql` — adds role and account status enums/columns and a status index.
3. `V3__create_refresh_tokens_table.sql` — creates refresh token rows tied to users.
4. `V4__add_refresh_token_rotation_tracking.sql` — adds token-family and absolute-expiry tracking.
5. `V5__convert_enum_columns_to_varchar.sql` — converts user role/status to varchar with check constraints and removes enum types.
6. `V6__add_username_to_users.sql` — backfills usernames, makes them required/case-insensitively unique, and allows null password hashes.
7. `V7__add_oauth_provider_to_users.sql` — adds OAuth provider/subject and display name, with a partial unique OAuth identity index.
8. `V8__add_badges_to_users.sql` — adds the badges string column.
9. `V9__add_profile_picture_to_users.sql` — adds the profile picture URL/text column.
10. `V10__create_user_progress_table.sql` — creates saved user exercise progress and its user index.
11. `V11__add_streak_columns.sql` — adds current streak, last activity date, and streak freezes to users.
12. `V12__add_daily_challenge_attempts.sql` — creates per-user/per-date daily challenge attempts.
13. `V13__create_classes_tables.sql` — creates classes and class membership tables.
14. `V14__create_user_progress_table.sql` — repeats user progress creation idempotently and ensures its user index exists.
15. `V15__create_vocabulary_words.sql` — creates vocabulary word and user vocabulary progress tables and indexes.
16. `V16__seed_unit_2_humour_vocabulary.sql` — seeds unit 2 humour vocabulary words.
17. `V17__create_unit_2_modal_grammar_lesson.sql` — creates `grammar_lessons` and inserts the unit 2 modal lesson JSON.
18. `V18__clarify_do_support_for_semi_modals.sql` — updates the modal lesson JSON to clarify do-support for semi-modals.
19. `V19__seed_unit_2_modal_grammar_exercises.sql` — creates grammar exercise and attempt tables, indexes attempts, and seeds unit 2 modal practice.
20. `V20__complete_unit_2_modal_coverage.sql` — updates the modal lesson content to expand unit 2 coverage.
21. `V21__teach_unit_2_modal_inability.sql` — updates the modal lesson content to teach inability.
22. `V22__create_grammar_question_bank.sql` — creates the grammar question bank and seeds initial Present Simple questions.
23. `V23__add_exercise_id_and_seed_ps_aff_fi.sql` — adds exercise grouping to grammar questions, groups legacy rows, and seeds Present Simple affirmative fill-in questions.
24. `V24__seed_ps_neg_fi.sql` — seeds Present Simple negative fill-in questions.
25. `V25__seed_ps_all_fi.sql` — seeds Present Simple all-forms fill-in questions.
26. `V26__replace_ps_all_fi_whole_question_answers.sql` — replaces Present Simple all-forms fill-in rows with whole-question answers.
27. `V27__seed_ps_aff_mc.sql` — seeds Present Simple affirmative multiple-choice questions.
28. `V28__seed_ps_neg_mc.sql` — seeds Present Simple negative multiple-choice questions.
29. `V29__align_ps_all_fi_question_prompts.sql` — updates Present Simple all-forms prompts for answer alignment.
30. `V30__seed_ps_all_mc.sql` — seeds Present Simple all-forms multiple-choice questions.
31. `V31__seed_past_simple_fill_in_sets.sql` — seeds Past Simple fill-in exercise sets.
32. `V32__seed_past_simple_multiple_choice_sets.sql` — seeds Past Simple multiple-choice exercise sets.
33. `V33__seed_present_perfect_fill_in_sets.sql` — seeds Present Perfect fill-in exercise sets.
34. `V34__seed_present_perfect_multiple_choice_sets.sql` — seeds Present Perfect multiple-choice exercise sets.
35. `V35__seed_past_perfect_fill_in_sets.sql` — seeds Past Perfect fill-in exercise sets.
36. `V36__seed_past_perfect_multiple_choice_sets.sql` — seeds Past Perfect multiple-choice exercise sets.
37. `V37__restore_fill_in_verb_hints.sql` — restores verb hints in selected fill-in prompts.
38. `V38__seed_future_perfect_fill_in_sets.sql` — seeds Future Perfect fill-in exercise sets.
39. `V39__seed_future_perfect_multiple_choice_sets.sql` — seeds Future Perfect multiple-choice exercise sets.
40. `V40__seed_future_simple_vs_future_perfect_exercises.sql` — seeds mixed Future Simple/Future Perfect fill-in sets for both topic slugs.
41. `V41__seed_present_continuous_multiple_choice_and_mixed_sets.sql` — seeds Present Continuous multiple-choice and mixed Present Continuous/Present Simple sets.
42. `V42__seed_present_continuous_fill_in_sets.sql` — seeds Present Continuous fill-in and mixed Present Continuous/Present Simple sets.
43. `V43__seed_future_simple_fill_in_sets.sql` — seeds Future Simple fill-in and mixed Future Simple/Future Perfect sets.

## 6. REST API

Unless stated otherwise, request and response bodies are JSON. Authentication below describes `SecurityConfig` request matchers; service-level conditional behavior is noted where relevant.

### `AuthController` — `/api/auth`

| Endpoint | Request → response | Auth | Behavior |
|---|---|---|---|
| `POST /api/auth/register` | `{username, email, password, role}` → `AuthResponse` (201) | Public | Registers student/teacher; username 3–30 chars, password at least 8 chars; admin self-registration is rejected. Calls `AuthService.register`. |
| `POST /api/auth/login` | `{identifier, password}` → `AuthResponse` plus access/refresh cookies (200) | Public | Authenticates by email or username; calls `AuthService.login` and `AuthCookieWriter`. |
| `POST /api/auth/refresh` | `refresh_token` cookie → `AuthResponse` plus rotated cookies (200) | Public matcher; refresh cookie required | Rotates refresh token and issues access token. Calls `AuthService.refresh`. |
| `POST /api/auth/logout` | Optional `refresh_token` cookie → empty (204) | Authenticated (valid access token) | Revokes presented refresh token if present and clears cookies. Calls `AuthService.logout`. |
| `GET /api/auth/me` | No body → `AuthResponse` | Authenticated | Returns current database user. Calls `CurrentUserService`. |

### `AdminController` — `/api/admin/teachers`

All endpoints require `ROLE_ADMIN`.

| Endpoint | Request → response | Behavior |
|---|---|---|
| `GET /api/admin/teachers/pending` | No body → list of `PendingTeacherResponse` | Lists pending teachers via `AdminService`. |
| `POST /api/admin/teachers/{id}/approve` | Path `id` → empty (204) | Approves pending teacher via `AdminService`. |
| `POST /api/admin/teachers/{id}/reject` | Path `id` → empty (204) | Rejects pending teacher via `AdminService`. |

### `ClassController` — `/api/classes`

All endpoints require an authenticated user and call `ClassService` with the current user.

| Endpoint | Request → response | Behavior |
|---|---|---|
| `POST /api/classes` | `{name}` (max 100 chars) → `ClassSummaryResponse` (201) | Creates a class and enrolls its owner. |
| `POST /api/classes/join` | `{joinCode}` (max 10 chars) → `ClassSummaryResponse` | Joins by class code. |
| `GET /api/classes/leaderboard` | No body → `LeaderboardResponse` | Lists class standings and the user's class standing. |
| `GET /api/classes/my-class` | No body → `ClassSummaryResponse` (200) or empty (204) | Returns the current user's class, if any. |

### `DailyChallengeController` — `/api/challenges/daily`

All endpoints require authentication and call `DailyChallengeService` for the current user.

| Endpoint | Request → response | Behavior |
|---|---|---|
| `GET /api/challenges/daily` | No body → `DailyChallengeResponse` | Gets today's challenge and attempt state. |
| `POST /api/challenges/daily/start` | No body → `DailyChallengeResponse` | Starts today's attempt. |
| `POST /api/challenges/daily/submit` | `{answers: {questionId: answer}}` → `DailyChallengeResponse` | Grades today's attempt, saves progress and possibly awards a badge. |

### `FeedbackController` — `/api/function/opinion`

| Endpoint | Request → response | Auth | Behavior |
|---|---|---|---|
| `POST /api/function/opinion/feedback` | `FeedbackRequest` (`text`, max 4,000 chars) → `FeedbackResponse` | Authenticated | Requests opinion-writing feedback from OpenRouter via `FeedbackService`. |

### `GrammarLessonController` — `/api/grammar`

| Endpoint | Request → response | Auth | Behavior |
|---|---|---|---|
| `GET /api/grammar/unit/{unitNumber}` | Path unit → lesson JSON map | Public | Reads `grammar_lessons` using `JdbcTemplate`; 400 for nonpositive unit, 404 if missing. |

### `GrammarExercisesController` — `/api/grammar`

The question-bank methods query PostgreSQL JSONB columns directly. `Map<String,Object>` responses have the fields described below; they are not dedicated response records.

| Endpoint | Request → response | Auth | Behavior |
|---|---|---|---|
| `GET /api/grammar/tense-practice/{slug}?count=10` | Path slug, optional `count` (1–50) → `{tenseSlug, questions}` | Authenticated | Lists up to `count` questions by topic; answer keys are omitted. |
| `POST /api/grammar/tense-practice/{slug}/grade` | `{answers: {questionId: answer}}` → `{tenseSlug, score, maxScore, feedback}` | Authenticated | Grades submitted bank questions; saves `TENSES` progress for signed-in user. |
| `GET /api/grammar/practice/{topicSlug}/exercises` | Path topic slug → `{topicSlug, exercises}` | Public | Lists active exercise ids, labels and counts. |
| `GET /api/grammar/practice/exercises/{exerciseId}` | Path exercise id → `{exerciseId, topicSlug, questions}` | Public | Reads active exercise questions without answer keys. |
| `POST /api/grammar/practice/check` | `{exerciseId, questionId, answer}` → `{questionId, correct, canonicalAnswer, explanation}` | Public | Checks one answer. |
| `POST /api/grammar/practice/exercises/{exerciseId}/submit` | `{answers: {questionId: answer}}` → `{exerciseId, score, maxScore, feedback}` | Public | Requires one answer per question; saves progress only when an authenticated user is present. |
| `GET /api/grammar/unit/{unitNumber}/exercises` | Path unit → list of exercise metadata and optional `bestScore` | Public; best score may reflect the signed-in user | Lists legacy unit exercises. |
| `GET /api/grammar/unit/{unitNumber}/exercises/{exerciseId}` | Path unit and exercise id → exercise metadata, function choices, word bank and sanitized questions | Public | Reads legacy exercise detail; checks the exercise belongs to the unit. |
| `POST /api/grammar/exercises/{exerciseId}/grade` | `{answers, finalize?, hideWordBank?}` → grading map including score, feedback, retry cap and badge result | Public matcher; saves attempt only for authenticated users | Grades legacy `grammar_exercises`; `finalize:false` returns a check response, otherwise records attempt for signed-in user. |

The method also handles the legacy exercise types `identify_function`, `mixed`, and a generic answer branch for the other types, including `paragraph` data seeded in V19.

These grammar controllers call `JdbcTemplate` directly rather than a grammar service. Final grading also calls `ProgressService` and `BadgeService` where applicable.

### `ProgressController` — `/api/progress`

All endpoints require authentication and use the current user, except that no controller-level request body is supplied for `/activity`.

| Endpoint | Request → response | Behavior |
|---|---|---|
| `GET /api/progress/dashboard` | No body → `StreakDashboardResponse` | Builds the response from the current `User`'s streak fields. |
| `GET /api/progress/analytics?unitNumber=&range=all` | Optional unit 1–10; range `week`, `month`, or `all` → `ProgressAnalyticsResponse` | `ProgressService` aggregates saved skill mastery and score timeline. Invalid unit/range returns `ResponseStatusException` (see exception note). |
| `GET /api/progress/points` | No body → `PointsResponse` | `PointsService` returns individual/class points. |
| `GET /api/progress/history` | No body → list of `ProgressRecordResponse` | `ProgressService` returns saved records ordered by time. |
| `POST /api/progress/activity` | No body → `AuthResponse` | `StreakService` records activity. |
| `POST /api/progress/save` | `{unitNumber, skill, score, maxScore}` → `ProgressSaveResponse` (201) | `ProgressService` validates and persists a progress record. |

### `UserProfileController` — `/api/users`

Both endpoints require authentication, consume JSON, and return `AuthResponse`.

| Endpoint | Request → response | Behavior |
|---|---|---|
| `PUT /api/users/profile-picture` | `{imageBase64}` → `AuthResponse` | Validates PNG/JPEG/GIF data URI and image dimensions before saving. |
| `PUT /api/users/display-name` | `{displayName}` (max 80 chars) → `AuthResponse` | Updates display name. |

### `VocabularyController` — `/api/vocabulary`

| Endpoint | Request → response | Auth | Behavior |
|---|---|---|---|
| `GET /api/vocabulary/unit/{unitNumber}` | Path unit → `VocabularyLessonResponse` | Public | Reads vocabulary words via `JdbcTemplate`, then builds groups, collocations, word pairs, context and common mistakes. Returns 400/404 for invalid/missing unit. |

### `WritingFeedbackController` — `/api/writing/story`

| Endpoint | Request → response | Auth | Behavior |
|---|---|---|---|
| `POST /api/writing/story/feedback` | `WritingFeedbackRequest` (`text` max 10,000 chars, `unitNumber` 1–10) → `WritingFeedbackResponse` | Authenticated | Requests unit-topic story feedback from OpenRouter via `WritingFeedbackService`. |

**Additional framework routes:** OAuth2 login/callback routes (`/oauth2/**`, `/login/oauth2/**`) are handled by Spring Security and OAuth client auto-configuration, not a `@RestController`. `/actuator/health` is permitted; `/actuator/info` is exposed by base config but is not explicitly permitted by `SecurityConfig`, so it falls under authenticated access. No explicit CORS configuration or CORS bean was found.

`GlobalExceptionHandler` in [`GlobalExceptionHandler.java`](src/main/java/com/examplatform/common/GlobalExceptionHandler.java) maps username/duplicate-resource conflicts to 409, not-found to 404, invalid credentials/refresh tokens to 401, inactive account/access denied to 403, validation and `IllegalArgumentException` to 400, and other exceptions to a generic 500 `ErrorResponse`.

## 7. Security

[`SecurityConfig.java`](src/main/java/com/examplatform/auth/SecurityConfig.java) enables method security, but no method-level role annotations were found. The stateless filter chain enables CSRF using `CookieCsrfTokenRepository` and requires authentication for any request not matched as public. The app both configures OAuth2 login and acts as a JWT resource server. There is no issuer or audience property/validation: `JwtService` creates HS256 JWTs with `sub`, `email`, `roles`, `iat`, and `exp`; `SecurityConfig` validates signatures with the configured shared HMAC secret. It does not set or check `iss`/`aud`.

`CookieBearerTokenResolver` reads only the `access_token` cookie; it does not read the standard `Authorization: Bearer` header. `JwtAuthenticationConverter` maps the custom `roles` claim to `ROLE_*` authorities. The only explicit route role check is `/api/admin/**` → `ROLE_ADMIN`. Open routes are registration, login, refresh, vocabulary unit GET, all grammar unit GET paths, GET grammar practice paths, POST grammar practice check/submit, legacy exercise grading, health, and OAuth2 initiation/callback. All remaining endpoints require a valid access token. Auth cookies are HttpOnly, SameSite Strict, and use `JwtProperties.secureCookies()` for Secure. Logout's route is not public in the filter chain, although its controller accepts an absent refresh cookie.

OAuth2 client registration in dev is Google. Its configured scopes are `email`, `profile`, and `openid`; the success handler links/creates a user, sets auth cookies, and redirects to `app.frontend-url/`. No external JWT issuer/audience is expected by this implementation.

## 8. Domain / business flows

- **Authentication and accounts:** `AuthService` validates registration, BCrypt-hashes passwords, logs in by email or username, and issues access/refresh tokens. `RefreshTokenService` hashes refresh tokens at rest, rotates them in a token family, applies sliding and absolute expiration, and revokes the family on reuse. `OAuthUserService` links Google identity by subject or email and generates a unique username. See `auth/`.
- **Teacher approval:** registrations with role `TEACHER` start `PENDING_APPROVAL`; admin endpoints move teacher accounts to `ACTIVE` or `REJECTED`. `CurrentUserService.requireActiveUser()` exists, but the inspected controllers do not call it.
- **Classes:** `ClassService` creates a class and owner membership, generates six-character join codes, locks a matching class row while joining, enforces one class per user and a 20-member cap, then computes standings with SQL. Leaderboard sort is by total saved score, creation time, then id; only the first ten classes are returned plus the user's standing.
- **Daily challenge:** `DailyChallengeService` chooses three consecutive items from a fixed nine-item CVC spelling bank by UTC date, records start/completion once per day, scores answers, records progress, and awards `DAILY_CHALLENGE` for a perfect score within five minutes.
- **Grammar:** `GrammarLessonController` and `GrammarExercisesController` use `JdbcTemplate` against `grammar_lessons`, `grammar_exercises`, and `grammar_questions`. Question-bank grading normalizes Unicode and whitespace, checks accepted/canonical answers, and saves `TENSES` progress for signed-in users on submit. Legacy exercise grading can persist attempts, applies a later-attempt score cap, optional hidden-word-bank multiplier, and badge check.
- **Progress and points:** `ProgressService` validates and writes score records, records streak activity, and aggregates skill mastery/timeline buckets. `PointsService` combines saved progress and class membership for point summaries. `StreakService` updates user streak and freeze state. `BadgeService` adds badge codes idempotently to the user's comma-separated `badges` value.
- **Vocabulary:** `VocabularyController` reads vocabulary rows directly and assembles a lesson response; the response's context paragraph and common mistakes are constants in the controller, not database content.
- **Feedback:** `FeedbackService` and `WritingFeedbackService` send prompts to OpenRouter using Java `HttpClient`, parse the provider's JSON response, validate its shape, and return 503 when the API key is blank. Function feedback additionally sanitizes allowed highlight spans and ensures the text content matches the original submission.
- **Profiles:** `UserProfileService` validates a base64 raster data URI, 2 MB byte cap, and 4-megapixel limit before saving it in the user row; display names are trimmed and saved.

Transactions are explicitly applied to services including auth, refresh-token operations, class create/join/reads, daily challenge operations, progress save/reads, streak, badges, profile updates, admin approval, and Google user linking. No scheduled jobs or `@Async` configuration were found.

## 9. Testing

Run tests with `./mvnw test` from `backend/`. The POM includes Spring Boot test starters for JPA, validation and MVC, plus Spring Security test. There are nine test source files:

- Integration tests (`@SpringBootTest` and, where applicable, `@AutoConfigureMockMvc`) cover auth flows and teacher approval, class system/leaderboard behavior, daily challenge flow, streak/progress integration, and application context startup.
- Unit tests cover class capacity, streak rules, and badge awarding.
- Integration test classes for auth, classes, daily challenge, and streak use `@ActiveProfiles("test")`. [`application-test.yaml`](src/test/resources/application-test.yaml) uses H2 in PostgreSQL mode, `ddl-auto: create-drop`, and disables Flyway. No Testcontainers or real PostgreSQL integration setup was found.
- `DemoApplicationTests` does not declare the test profile; given the default `dev` profile, it appears to need dev database and environment configuration. This is **needs confirmation**.
- No tests were found for grammar question-bank endpoints, vocabulary, profile endpoints, AI feedback endpoints, or progress analytics.

Tests were not run while creating this documentation.

## 10. Known gaps / placeholders

1. [`UserProgressRepository.java`](src/main/java/com/examplatform/progress/UserProgressRepository.java) declares `findByUser_IdOrderByRecordedAtAsc(Long)` twice with the same signature. This is a Java compile error in the current source tree.
2. The base [`application.yaml`](src/main/resources/application.yaml) and [`application-prod.yaml`](src/main/resources/application-prod.yaml) use `app.jwt.cookie-secure`; dev [`application-dev.yaml`](src/main/resources/application-dev.yaml) nests `secure-cookies` under `spring.app.jwt`. None matches the `app.jwt.secure-cookies` name implied by `JwtProperties.secureCookies`, so the primitive boolean falls back to `false` and auth cookies may remain non-Secure. **Needs confirmation** against deployed configuration.
3. [`application-local-h2.yaml`](src/main/resources/application-local-h2.yaml) inherits Flyway enabled from the base YAML, while the migrations contain PostgreSQL-specific SQL/JSONB. Local H2 startup compatibility is **needs confirmation**; tests avoid this by disabling Flyway.
4. [`DemoApplicationTests.java`](src/test/java/com/examplatform/DemoApplicationTests.java) uses `@SpringBootTest` without `@ActiveProfiles("test")`; the default profile is dev, so its required Postgres and dev placeholders are **needs confirmation** in a clean test environment.
5. `spring.ai.*` appears in dev config, but this POM has no Spring AI dependency and the feedback services use `openrouter.*` and a hard-coded OpenRouter URL. The `spring.ai.api-key` placeholder still requires `OPENROUTER_API_KEY` during dev config resolution.
6. The generic `@ExceptionHandler(Exception.class)` in [`GlobalExceptionHandler.java`](src/main/java/com/examplatform/common/GlobalExceptionHandler.java) emits HTTP 500 for otherwise unhandled exceptions. Controller methods use `ResponseStatusException` for 400/404/503 cases; whether those intended statuses reach the client in the presence of the generic handler is **needs confirmation**.
7. V14 repeats the V10 `user_progress` table creation, and V14's constraints differ from V10 (notably V10 limits unit numbers to 1–10 while V14 only requires positive). Because `IF NOT EXISTS` does not alter an existing V10 table, the effective schema depends on the history that was applied; actual database state was not inspected.
8. `currentUserService.requireActiveUser()` exists but is not called from controllers. Pending/rejected teachers can authenticate; the code comment describes the method as intended for future teacher-privileged business endpoints.
9. OAuth2 client registration is configured only in dev and test YAML; prod does not supply Google registration properties or `app.frontend-url` in the inspected files. Production OAuth behavior is **needs confirmation**.
10. Grammar and vocabulary tables are not represented by JPA entities; they are accessed through JDBC. `user_vocabulary_progress` is created in V15, but no Java references to that table were found in the inspected source tree.
11. No explicit CORS configuration was found. No scheduled jobs, async methods, or external JWT issuer/audience checks were found.

## 11. File tree

Collapsed tree of `src/main/java/com/examplatform/**`. Class names are listed within each package with their role:

```text
com/examplatform/
├── DemoApplication.java — Spring Boot entry point
├── admin/
│   ├── AdminController — admin teacher routes
│   ├── AdminService — pending teacher lookup and approval/rejection
│   └── dto/PendingTeacherResponse — admin teacher list projection
├── auth/
│   ├── AuthController — register/login/refresh/logout/me routes
│   ├── AuthService — credential registration, login, refresh, logout
│   ├── AuthCookieWriter, AuthCookies — auth cookie construction and names
│   ├── CurrentUserService — resolves JWT subject to DB user; active-account guard
│   ├── CookieBearerTokenResolver — reads access token from cookie
│   ├── JwtProperties, JwtService — app.jwt binding and HS256 access-token issuance
│   ├── RefreshToken, RefreshTokenRepository, RefreshTokenService — token persistence, rotation and revocation
│   ├── SecurityConfig — password, JWT decoder/converter and filter chain
│   ├── InvalidCredentialsException, InvalidRefreshTokenException, UsernameAlreadyExistsException — auth domain errors
│   ├── dto/AuthResponse, LoginRequest, RegisterRequest — auth transport records
│   └── oauth/OAuth2FailureHandler, OAuth2SuccessHandler, OAuthUserService — Google OAuth redirects and account linking
├── classes/
│   ├── ClassController, ClassService — class creation/join and standings routes/logic
│   ├── SchoolClass, ClassMember, ClassMemberId — class and composite-key membership entities
│   ├── SchoolClassRepository, ClassMemberRepository — class and membership persistence
│   └── ClassLeaderboardEntry, ClassSummaryResponse, CreateClassRequest, JoinClassRequest, LeaderboardResponse — class API records
├── common/
│   ├── ErrorResponse, GlobalExceptionHandler — error payload and REST exception mapping
│   └── exception/AccountNotActiveException, DuplicateResourceException, ResourceNotFoundException — shared domain errors
├── daily/
│   ├── DailyChallengeController, DailyChallengeService — daily challenge routes and fixed-bank scoring
│   ├── DailyChallengeAttempt, DailyChallengeAttemptRepository — persisted attempt and lookup
│   └── DailyChallengeQuestion, DailyChallengeResponse, DailyChallengeSubmission — challenge API records
├── function/
│   ├── FeedbackController, FeedbackService — opinion feedback route and OpenRouter call
│   └── FeedbackRequest, FeedbackResponse — feedback API records
├── grammar/
│   ├── GrammarLessonController — JDBC lesson retrieval
│   └── GrammarExercisesController — JDBC question-bank and legacy exercise retrieval/grading
├── progress/
│   ├── ProgressController, ProgressService — progress routes, save/history/analytics
│   ├── UserProgress, UserProgressRepository — saved exercise progress entity and repository
│   ├── PointsService, StreakService — score aggregation and streak updates
│   ├── ProgressAnalyticsResponse, ProgressRecordResponse, ProgressSaveRequest, ProgressSaveResponse — progress API records
│   └── PointsResponse, StreakDashboardResponse, ProgressSkill — points/dashboard records and skill validation enum
├── user/
│   ├── User, UserRole, AccountStatus, UserRepository — user entity, enums and persistence
│   ├── UserProfileController, UserProfileService — profile routes and validation/save logic
│   ├── DisplayNameRequest, ProfilePictureRequest — profile request records
│   └── BadgeService — idempotent badge assignment
├── vocabulary/
│   ├── VocabularyController — JDBC word retrieval and response assembly
│   └── VocabularyLessonResponse, VocabularyWordResponse — lesson/word API records
└── writing/
    ├── WritingFeedbackController, WritingFeedbackService — story feedback route and OpenRouter call
    └── WritingFeedbackRequest, WritingFeedbackResponse — writing feedback API records
```

The full source file inventory is available with `find src/main/java/com/examplatform -type f -name '*.java' | sort`; all controllers and entities are linked in the sections above.

## Flyway Maven plugin

The Maven Flyway plugin does not inherit Spring Boot datasource properties. For the local `dev` PostgreSQL defaults from `src/main/resources/application-dev.yaml`, run this from `backend/`:

```sh
./mvnw -q -DskipTests -Dflyway.url=jdbc:postgresql://localhost:5432/examplatform -Dflyway.user=postgres -Dflyway.password=postgres flyway:info
```

If your local dev credentials differ, replace the `flyway.user` and `flyway.password` values with your `DB_USER` and `DB_PASSWORD` values, or supply them as Maven `-D` overrides. Keep passwords out of committed files.
