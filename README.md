# GovConnect – Government Job Portal

GovConnect helps Indian job aspirants find government jobs, check basic eligibility against each posting, save jobs with deadline reminders, apply to recruiter-managed vacancies, download previous-year papers and practise with timed mock tests. Recruiters get a separate workspace to publish jobs, review applicants and share study material.

> GovConnect is an independent portfolio project. It is **not** a Government of India website. It never seeds fake jobs, deadlines or statistics; every number on screen is counted from the database.

## Features

**Candidate:** registration and JWT login; job search by keyword, category, qualification, state, job type, application method and deadline; job details with a quick eligibility check (qualification, age, application window); saved jobs with automatic reminders 3 days before the last date; apply to portal-managed jobs (external jobs link to the official site and are never "submitted" by GovConnect); application tracker with recruiter messages; profile, education history and PDF resume; previous-year papers; timed mock tests graded on the server; AI career assistant; notifications.

**Recruiter:** separate registration and login; dashboard with real counts and charts; create jobs as draft or published; edit, close, reopen and delete (jobs with applicants can only be closed); applicant list per job with search, status filter and CSV export; applicant profile, education and resume; shortlist / reject / select with a message that notifies the candidate; upload question papers; build mock tests.

**Deliberately not included:** payments (no genuine fee flow exists for portal-managed jobs, and fake payment success is not acceptable) and an admin panel (recruiter verification is done with one SQL statement, see below).

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 8, Tailwind CSS 4, React Router 7, Axios, Recharts, Lucide icons |
| Backend | Java 21, Spring Boot 4, Spring Security, JWT (JJWT 0.12), Spring Data JPA / Hibernate, Bean Validation |
| Database | MySQL 8 |
| Testing | JUnit 5, Mockito, AssertJ, ESLint |
| Deployment | Vercel (frontend), Render via Docker (backend), managed MySQL |

## Architecture

```mermaid
flowchart LR
    B[React SPA on Vercel] -- "HTTPS JSON + Bearer JWT" --> C[Spring Boot REST API on Render]
    C --> D[(MySQL)]
    C --> F[(Uploaded PDFs on disk)]
    C -- "API key stays on the server" --> AI[Anthropic Messages API]
```

Inside the backend every request follows **Controller → Service → Repository**. Controllers only read the request and call one service method; business rules (ownership, deadlines, duplicate checks, grading) live in services.

```
backend/src/main/java/com/govjob_portal/
├── config/       SecurityConfig (JWT filter chain, CORS, BCrypt), SampleDataSeeder
├── controller/   REST endpoints
├── dto/          request/response records (passwords never leave the server)
├── exception/    custom exceptions + GlobalExceptionHandler (one JSON error shape)
├── model/        JPA entities and enums
├── repository/   Spring Data interfaces
├── security/     JwtService, JwtAuthenticationFilter, 401/403 handlers
└── service/      business logic

frontend/src/
├── components/   Navbar, Footer, JobCard, StatusBadge, form fields, modals, illustrations
├── context/      AuthContext (session), ToastContext
├── hooks/        useApi (loading / error / data for every page)
├── layouts/      PublicLayout, DashboardLayout (role-specific sidebar)
├── pages/        public/, auth/, shared/, candidate/, recruiter/
├── routes/       ProtectedRoute (UI convenience only; real protection is on the backend)
└── services/     api.js (Axios + JWT interceptor), index.js (one function per endpoint)
```

## Database design

```mermaid
erDiagram
    USERS ||--o| CANDIDATE_PROFILES : has
    USERS ||--o| RECRUITER_PROFILES : has
    USERS ||--o{ EDUCATIONS : "candidate has"
    USERS ||--o{ JOBS : "recruiter posts"
    USERS ||--o{ SAVED_JOBS : "candidate saves"
    JOBS ||--o{ SAVED_JOBS : ""
    USERS ||--o{ JOB_APPLICATIONS : "candidate submits"
    JOBS ||--o{ JOB_APPLICATIONS : receives
    USERS ||--o{ PREVIOUS_YEAR_PAPERS : "recruiter uploads"
    MOCK_TESTS ||--o{ MOCK_QUESTIONS : contains
    USERS ||--o{ MOCK_TEST_ATTEMPTS : "candidate takes"
    MOCK_TESTS ||--o{ MOCK_TEST_ATTEMPTS : ""
    MOCK_TEST_ATTEMPTS ||--o{ ATTEMPT_ANSWERS : records
    USERS ||--o{ NOTIFICATIONS : receives
```

Why these choices:

- **One `users` table + profile tables.** Login works the same for both roles; role-specific fields live in `candidate_profiles` / `recruiter_profiles` (one-to-one).
- **`job_applications` and `saved_jobs` are entities, not `@ManyToMany`.** They carry their own data (status, notes, dates) and have unique constraints on `(candidate_id, job_id)` so duplicates are impossible even under concurrent requests.
- **Mostly unidirectional `@ManyToOne`.** The only collections are test → questions and attempt → answers, which are always created and read together. This avoids infinite JSON recursion and accidental lazy-loading.
- **Window status (Open / Closing soon / Upcoming / Closed) is calculated, not stored,** so it is never out of date.

Tables are created by Hibernate (`ddl-auto=update`). For a long-lived production database, switch to `validate` and manage changes with migrations (e.g. Flyway).

## Security summary

- Passwords hashed with BCrypt; JWT signed with HMAC-SHA using `JWT_SECRET` from the environment.
- `/api/candidate/**` requires `ROLE_CANDIDATE`, `/api/recruiter/**` requires `ROLE_RECRUITER` (Spring Security, not just React routes).
- The user id always comes from the token (`@AuthenticationPrincipal Long userId`), never from the URL. Recruiter queries use `findByIdAndRecruiterId`, so another recruiter's job or applicant returns 404 (IDOR protection).
- Registration has separate endpoints per role, so a client cannot choose its role in the request body. There is no admin registration.
- Mock test answers are never sent before submission; grading happens on the server.
- Uploads: PDF only, checked by extension **and** file signature, 5 MB limit, random file names, path-traversal guard. Resumes are downloadable only by the candidate and by recruiters whose job they applied to.
- AI API key exists only in backend environment variables.
- The JWT is stored in `localStorage` for simplicity; this is common but readable by any injected script, so keep dependencies updated. HttpOnly cookies are the stronger option.

## API reference

All endpoints are prefixed with `/api`. Errors always look like `{ "timestamp", "status", "message", "fieldErrors" }`.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/health` | public | API + database status |
| POST | `/auth/register/candidate` | public | Register candidate, returns JWT |
| POST | `/auth/register/recruiter` | public | Register recruiter, returns JWT |
| POST | `/auth/login` | public | Login (`email`, `password`, `role`) |
| GET | `/auth/me` | logged in | Current user |
| GET | `/jobs` | public | Search: `keyword, category, education, location, jobType, applicationMode, closingWithinDays, includeClosed, sort=latest\|deadline, page, size` |
| GET | `/jobs/latest`, `/jobs/{id}` | public | Latest open jobs, job details |
| GET | `/stats` | public | Real platform counts |
| GET | `/papers` | public | Search question papers |
| GET | `/papers/{id}/download` | logged in | Download PDF |
| GET | `/mock-tests` | public | List tests (no questions) |
| GET | `/candidate/dashboard` | candidate | Dashboard data |
| GET/PUT | `/candidate/profile` | candidate | View / update profile |
| POST/GET | `/candidate/resume` | candidate | Upload / download own resume |
| GET/POST/PUT/DELETE | `/candidate/educations[/{id}]` | candidate | Education history |
| GET | `/candidate/jobs/{id}/eligibility` | candidate | Quick eligibility check |
| GET | `/candidate/saved-jobs`, `/candidate/saved-jobs/ids` | candidate | Saved jobs |
| POST/DELETE | `/candidate/saved-jobs/{jobId}` | candidate | Save / unsave |
| POST | `/candidate/jobs/{jobId}/apply` | candidate | Apply (portal-managed jobs only) |
| GET | `/candidate/applications` | candidate | My applications |
| PATCH | `/candidate/applications/{id}/withdraw` | candidate | Withdraw |
| POST | `/candidate/mock-tests/{id}/start` | candidate | Start attempt (questions without answers) |
| POST | `/candidate/attempts/{id}/submit` | candidate | Submit `{ answers: { questionId: "A" } }` |
| GET | `/candidate/attempts[/{id}]` | candidate | History / result with explanations |
| GET | `/recruiter/dashboard` | recruiter | Stats and chart data |
| GET/PUT | `/recruiter/profile` | recruiter | Organization profile |
| GET/POST | `/recruiter/jobs` (`?publish=true`) | recruiter | List own jobs / create |
| GET/PUT/DELETE | `/recruiter/jobs/{id}` | recruiter (owner) | View / edit / delete |
| PATCH | `/recruiter/jobs/{id}/status` | recruiter (owner) | `PUBLISHED`, `CLOSED` or `DRAFT` |
| GET | `/recruiter/jobs/{id}/applicants?status=` | recruiter (owner) | Applicants |
| GET | `/recruiter/applications/{id}` | recruiter (owner) | Applicant detail |
| PATCH | `/recruiter/applications/{id}/status` | recruiter (owner) | Update status + message |
| GET | `/recruiter/applications/{id}/resume` | recruiter (owner) | Download applicant resume |
| GET/POST/DELETE | `/recruiter/papers[/{id}]` | recruiter | Manage uploaded papers (multipart) |
| GET/POST/DELETE | `/recruiter/mock-tests[/{id}]` | recruiter | Manage own mock tests |
| GET | `/notifications`, `/notifications/unread-count` | logged in | Notifications |
| PATCH | `/notifications/{id}/read`, `/notifications/read-all` | logged in | Mark read |
| GET | `/ai/status` | public | Whether the assistant is configured |
| POST | `/ai/chat` | logged in | Ask the assistant |

## Local setup

**Prerequisites:** JDK 21, Maven 3.9+ (or the Maven wrapper), Node.js 20.19+ / 22+, MySQL 8.

### 1. Database

```sql
CREATE DATABASE govjob_portal CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'govjob_user'@'localhost' IDENTIFIED BY 'choose_a_strong_password';
GRANT ALL PRIVILEGES ON govjob_portal.* TO 'govjob_user'@'localhost';
FLUSH PRIVILEGES;
```

### 2. Backend

```bash
cd backend
cp .env.example .env        # Windows: copy .env.example .env
```

Edit `backend/.env`: set `DB_PASSWORD` and a `JWT_SECRET`. Generate the secret with:

```bash
openssl rand -base64 64
```

or in PowerShell:

```powershell
$b = New-Object byte[] 64; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b); [Convert]::ToBase64String($b)
```

**Maven wrapper:** this repository does not ship `mvnw`. Copy `mvnw`, `mvnw.cmd` and the `.mvn/` folder from any Spring Initializr project (for example the one you generated earlier) into `backend/`, or use an installed `mvn` instead of `./mvnw` below.

```bash
./mvnw test                 # Windows: mvnw.cmd test
./mvnw spring-boot:run      # Windows: mvnw.cmd spring-boot:run
```

Run from the `backend` folder so `.env` is found. The Spring configuration also looks in `backend/.env` when started from the repository root. Check `http://localhost:8080/api/health` → `{"status":"UP","database":"UP"}`.

**Run from Eclipse:** import the `backend` folder as an existing Maven project, then use **Run As → Spring Boot App** on `GovJobPortalApplication.java`. In **Run Configurations → Spring Boot App → Arguments → Working directory**, choose **Other** and set it to the backend project directory (usually `${workspace_loc:/backend}`). This lets Eclipse load `backend/.env`. Check the **Environment** tab and remove any stale `JWT_SECRET`, `DB_URL`, `DB_USERNAME`, or `DB_PASSWORD` values that should instead come from `.env`; operating-system variables and Eclipse launch values take precedence over `.env`.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. `frontend/.env.development` already points to `http://localhost:8080/api`.

### 4. Try it end to end

1. Register a recruiter, post a job with **Through GovConnect** as the application method, and publish it.
2. In a private window, register a candidate, find the job, check eligibility, save it and apply.
3. Back as the recruiter, open **My jobs → applicants**, shortlist the candidate with an interview message.
4. As the candidate, see the notification and the tracker update. Take the sample mock test.

### Verify a recruiter organization

There is no admin panel; the platform owner verifies organizations directly:

```sql
UPDATE recruiter_profiles SET verified = true WHERE organization_name = 'Exact Organization Name';
```

## Environment variables

| Variable | Where | Required | Notes |
|---|---|---|---|
| `DB_URL` | backend | yes in production | e.g. `jdbc:mysql://host:3306/govjob_portal?sslMode=REQUIRED` |
| `DB_USERNAME`, `DB_PASSWORD` | backend | yes | |
| `JWT_SECRET` | backend | yes | Base64, at least 32 bytes |
| `JWT_EXPIRATION_MS` | backend | no | default 24 h |
| `CORS_ALLOWED_ORIGINS` | backend | yes in production | comma-separated, e.g. your Vercel URL |
| `AI_API_KEY` | backend | no | Anthropic API key; assistant shows "not configured" without it |
| `AI_MODEL` | backend | no | default `claude-haiku-5-5`; check current model names in the Anthropic docs |
| `UPLOAD_DIR` | backend | no | default `uploads` |
| `SEED_SAMPLE_MOCK_TEST` | backend | no | `true` creates one labelled sample test |
| `JPA_DDL_AUTO` | backend | no | default `update` |
| `VITE_API_BASE_URL` | frontend | yes in production | e.g. `https://your-api.onrender.com/api` |
| `VITE_CONTACT_EMAIL` | frontend | no | shown on the Contact page |

`VITE_` variables are public (they are built into the JavaScript bundle). Never put secrets in them.

## Deployment

Check current pricing and free-tier limits for each provider before you start; they change often.

1. **Database:** create a managed MySQL 8 database (options include Aiven, Railway and TiDB Cloud, which is MySQL-compatible). Note the host, port, user and password, and whether SSL is required.
2. **Backend on Render:** New → Web Service → connect the repo, root directory `backend`, runtime **Docker** (uses `backend/Dockerfile`). Add the backend environment variables above, set the health check path to `/api/health`. Render provides `PORT` automatically.
3. **Uploaded files:** Render's filesystem is wiped on each deploy. Attach a persistent disk and set `UPLOAD_DIR` to its mount path, or uploaded resumes and papers will disappear. (Object storage such as S3 is the longer-term option.)
4. **Frontend on Vercel:** import the repo, root directory `frontend`, framework Vite. Set `VITE_API_BASE_URL` to the Render URL + `/api`. `vercel.json` already rewrites all routes to `index.html`, so refreshing deep links works.
5. Set `CORS_ALLOWED_ORIGINS` on Render to the exact Vercel URL (no trailing slash) and redeploy.
6. Test the live site end to end (step 4 of local setup) before putting the link on your resume.

## Testing

```bash
cd backend && ./mvnw test     # unit tests: auth, applications, mock test grading, deadline status
cd frontend && npm run lint && npm run build
```

Unit tests use Mockito and need no database. Suggested next tests: `@WebMvcTest` security tests that call candidate endpoints with a recruiter token and expect 403.

## Screenshots

Add screenshots of the landing page, both dashboards, job details, the test interface and applicant review here after running the app.

## Known limitations

- The frontend bundle is about 950 kB (Recharts is the largest part); route-level code splitting with `React.lazy` would reduce first load.
- Mock test timing is enforced in the browser; the server records start and submit times but does not reject late submissions.
- No password reset or email verification.
