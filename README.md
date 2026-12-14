# CareerUp

CareerUp is an internship and job platform, inspired by Indeed, with video interviews.

- **Candidates** search offers, apply with a PDF CV and a cover letter, and save or hide offers.
- **Recruiters** publish offers for their company, review applications and schedule interviews.
- **Administrators** validate companies before they can publish offers.

This is a university project for an information-system design course (Merise 2).

## Main features

- Registration as a candidate, or as a recruiter together with a new company (not validated yet)
- Search page with filters (keyword, city, type), quick filter chips and pagination
- Offer page with its sub-type (internship, employment or apprenticeship) and required skills
- Applications with a PDF CV (max 2 MB, stored privately), one per candidate per offer
- Candidate dashboard: applications with their status, interviews, saved offers
- Recruiter dashboard: publish offers (refused while the company is not validated), review applications,
  change their status, schedule video interviews
- Administrator dashboard: validate companies
- Video interviews in a private Jitsi Meet room, open only to the candidate and the recruiter concerned

## Tech stack

- **Backend:** PHP 8.3+ and Laravel 13, Laravel Sanctum (API tokens), MySQL (for example with XAMPP)
- **Frontend:** React 19 (JavaScript) with Vite, React Router, plain CSS (no UI library)
- Eloquent ORM, migrations, factories and seeders

## Architecture

```
careerup/
├── app/, database/, routes/   Laravel: database, business rules and JSON API
│   ├── routes/api.php         JSON API used by the React app (Sanctum tokens)
│   └── routes/web.php         First session-based routes (kept for Postman tests)
└── frontend/                  React single-page application (SPA)
```

- The **Laravel API** (`http://localhost:8000/api`) holds all the business rules and talks to MySQL.
- The **React SPA** (`http://localhost:5173`) only calls the API with `fetch`. After login it keeps the Sanctum
  token in `localStorage` and sends it in the `Authorization: Bearer <token>` header.
- CORS only allows `http://localhost:5173` to call the API from a browser.

## From the Merise model to the database

Inheritance (generalization / specialization) is implemented with sub-type tables: the primary key of a sub-type table is also a foreign key to its super-type table.

| Merise entity / association | Kind | Table |
|---|---|---|
| USER | Entity (super-type) | `users` |
| CANDIDATE | Sub-type of USER | `candidates` |
| RECRUITER | Sub-type of USER | `recruiters` |
| ADMINISTRATOR | Sub-type of USER | `administrators` |
| COMPANY | Entity | `companies` |
| CATEGORY | Entity | `categories` |
| SKILL | Entity | `skills` |
| OFFER | Entity (super-type) | `offers` |
| INTERNSHIP | Sub-type of OFFER | `internships` |
| EMPLOYMENT | Sub-type of OFFER | `employments` |
| APPRENTICESHIP | Sub-type of OFFER | `apprenticeships` |
| APPLICATION | Entity | `applications` |
| TIME_SLOT | Entity | `time_slots` |
| INTERVIEW | Association (APPLICATION, RECRUITER, TIME_SLOT) | `interviews` |
| ALERT | Entity | `alerts` |
| NOTIFICATION | Entity | `app_notifications` |
| HAS_SKILL (CANDIDATE - SKILL) | Association with attribute `level` | `candidate_skill` |
| REQUIRES (OFFER - SKILL) | Association | `offer_skill` |
| FAVORITES (CANDIDATE - OFFER) | Association | `favorites` |
| HIDES (CANDIDATE - OFFER) | Association | `hidden_offers` |
| REPORTS (CANDIDATE - OFFER) | Association with attributes `reason`, `state` | `reports` |
| WORKS_FOR (RECRUITER - COMPANY) | Association 1,1 - 1,n | `recruiters.company_id` |
| VALIDATES (ADMINISTRATOR - COMPANY) | Association 0,n - 0,1 | `companies.admin_id` |
| PUBLISHES (COMPANY - OFFER) | Association 0,n - 1,1 | `offers.company_id` |
| BELONGS_TO (CATEGORY - OFFER) | Association 0,n - 1,1 | `offers.category_id` |

## Database schema summary

PK = primary key, FK = foreign key. Every table also has `created_at` and `updated_at`.

- **users** (id PK, name, email UNIQUE, password, phone, role, account_status)
- **candidates** (user_id PK + FK users, city, education, study_level, cv_file, availability)
- **administrators** (user_id PK + FK users, access_level)
- **companies** (id PK, company_name, industry, description, logo, website, city, admin_id FK users, validated_at)
- **recruiters** (user_id PK + FK users, job_title, company_id FK companies)
- **categories** (id PK, name UNIQUE)
- **skills** (id PK, name UNIQUE)
- **offers** (id PK, offer_type, title, description, missions, requirements, location, salary, deadline, status, company_id FK, category_id FK)
- **internships** (offer_id PK + FK offers, duration_months, agreement_required, required_study_level)
- **employments** (offer_id PK + FK offers, contract_type, required_experience)
- **apprenticeships** (offer_id PK + FK offers, schedule, duration_months)
- **candidate_skill** (candidate_id FK, skill_id FK, level) PK (candidate_id, skill_id)
- **offer_skill** (offer_id FK, skill_id FK) PK (offer_id, skill_id)
- **applications** (id PK, candidate_id FK, offer_id FK, cover_letter, cv_file, status) UNIQUE (candidate_id, offer_id)
- **favorites** (candidate_id FK, offer_id FK) PK (candidate_id, offer_id)
- **hidden_offers** (candidate_id FK, offer_id FK) PK (candidate_id, offer_id)
- **reports** (candidate_id FK, offer_id FK, reason, state) PK (candidate_id, offer_id)
- **time_slots** (id PK, slot_date, start_time, end_time)
- **interviews** (id PK, application_id FK, recruiter_id FK, time_slot_id FK, room_name UNIQUE, status, notes)
  - UNIQUE (recruiter_id, time_slot_id): a recruiter cannot run two interviews in the same time slot (CIF 1)
  - UNIQUE (application_id, time_slot_id): an application cannot have two recruiters in the same time slot (CIF 2)
- **alerts** (id PK, candidate_id FK, keywords, city, offer_type)
- **app_notifications** (id PK, user_id FK, message, is_read)

## Business rules

1. A user has exactly one role (`users.role` plus one sub-type row, created in one transaction).
2. A company must be validated before publishing offers.
3. One application per candidate per offer.
4. A candidate cannot both favorite and hide the same offer.
5. Only the candidate and the recruiter concerned can access an interview.

## Setup

Requirements: PHP 8.3+, Composer, MySQL and Node.js 20.19+ (or 22.12+).

### 1. Backend (Laravel API)

```bash
git clone <repository-url> careerup
cd careerup
composer install
cp .env.example .env
php artisan key:generate
```

Create an empty MySQL database named `careerup` (for example in phpMyAdmin), then:

```bash
php artisan migrate:fresh --seed
php artisan serve
```

The API is now available at http://localhost:8000/api.

### 2. Frontend (React app), in a second terminal

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open http://localhost:5173. The API address comes from `VITE_API_URL` in `frontend/.env`
(default: `http://localhost:8000/api`).

To check that the frontend compiles for production: `npm run build`.

## Test accounts

All test accounts use the password `password`.

| Role | Email |
|---|---|
| Administrator | admin@careerup.test |
| Recruiter | recruiter@careerup.test |
| Candidate | candidate@careerup.test |

The other seeded users have random emails; you can see them in the `users` table.

## JSON API (used by the React app)

Every URL starts with `/api`. Routes marked "logged in" need the header `Authorization: Bearer <token>`
(the token is returned by `/login` and `/register`). Errors are returned as JSON with an English `message`
(and `errors` per field for validation).

| Method | URL | Who | Description |
|---|---|---|---|
| GET | `/offers?q=&location=&type=&page=` | everyone | Published offers of validated companies (10 per page) |
| GET | `/offers/{id}` | everyone | Offer detail with company, category, sub-type and skills |
| GET | `/categories` | everyone | List of categories |
| POST | `/register` | guest | Create an account, returns the user and a token |
| POST | `/login` | guest | Log in, returns the user and a token |
| POST | `/logout` | logged in | Delete the current token |
| GET | `/me` | logged in | Current user with their candidate or recruiter (and company) data |
| POST | `/offers/{id}/apply` | candidate | Apply (multipart: `cover_letter`, `cv_file` PDF, 2 MB max) |
| GET | `/my/applications` | candidate | My applications |
| GET | `/my/interviews` | candidate | My interviews |
| GET | `/my/favorites` | candidate | My saved offers |
| POST | `/offers/{id}/favorite` | candidate | Save an offer |
| DELETE | `/offers/{id}/favorite` | candidate | Remove a saved offer |
| POST | `/offers` | recruiter | Publish an offer and its sub-type (company must be validated) |
| GET | `/recruiter/offers` | recruiter | Offers of my company |
| GET | `/recruiter/applications` | recruiter | Applications received by my company |
| PATCH | `/applications/{id}/status` | recruiter | Change the status (own company only, otherwise 403) |
| POST | `/applications/{id}/interviews` | recruiter | Schedule an interview (`slot_date`, `start_time`, `end_time`, `notes`) |
| GET | `/recruiter/interviews` | recruiter | Interviews I run |
| GET | `/interviews/{id}` | candidate / recruiter concerned | Interview with its `room_name` (others get 403) |
| GET | `/admin/companies` | admin | All companies (waiting ones first) |
| PATCH | `/admin/companies/{id}/validate` | admin | Validate a company |

**Scheduling interviews:** a time slot (date + start + end) is shared when it already exists.
The two unique constraints of `interviews` then apply, and the API answers with a clear 422 message:
"You already have an interview in this time slot" (CIF 1) or
"This application already has an interview in this time slot" (CIF 2).

**Video interviews** use the public Jitsi Meet service (`https://meet.jit.si/<room_name>`) in an iframe.
meet.jit.si may limit embedded meetings (sign-in request or a time limit); the
"Open in a new tab" button on the interview page always works.

## Frontend organization

```
frontend/src/
├── api/          One file per resource. client.js is the only place that calls fetch():
│                 base URL, token header and friendly error messages (ApiError).
├── context/      AuthContext.jsx: current user, login, register, logout (token in localStorage).
├── components/   Reusable pieces: Navbar, Footer, OfferCard, Avatar, StatusBadge, Alert,
│                 Pagination, Modal, ProtectedRoute (pages by role), Loader.
├── pages/        One file per page: Home, OfferDetail, Login, Register, CandidateDashboard,
│                 RecruiterDashboard, AdminDashboard, InterviewRoom, NotFound.
├── utils/        format.js (dates and times), labels.js (English labels shared by pages).
├── styles/       variables.css (design tokens), base.css, components.css, pages.css.
├── App.jsx       Layout and routes.
└── main.jsx      Entry point.
```

Every page has a loading state, an empty state and an error state with an English message.

## Web routes (first version, session-based)

These routes come from the first version of the backend and are kept for tests in Postman.

| Method | URL | Who | Description |
|---|---|---|---|
| GET | `/csrf-token` | everyone | Returns a CSRF token (for Postman) |
| POST | `/register` | guest | Create an account (`role` = candidate or recruiter) |
| POST | `/login` | guest | Log in |
| POST | `/logout` | logged in | Log out |
| GET | `/offers?keyword=&city=&type=` | everyone | List published offers (10 per page) |
| GET | `/offers/{id}` | everyone | Offer detail |
| POST | `/offers` | recruiter | Create an offer and its sub-type row |
| POST | `/offers/{id}/favorite` | candidate | Add an offer to the favorites |
| POST | `/offers/{id}/hide` | candidate | Hide an offer |
| POST | `/offers/{id}/apply` | candidate | Apply (`cover_letter`, `cv_file` PDF) |
| PATCH | `/applications/{id}/status` | recruiter | Change the status of an application |
| GET | `/interviews/{id}` | candidate / recruiter concerned | Interview detail |

### Testing with Postman

Laravel protects POST and PATCH requests with a CSRF token:

1. Send `GET /csrf-token` and copy the `token` value.
2. Add the header `X-CSRF-TOKEN: <token>` to every POST or PATCH request.
3. Add the header `Accept: application/json`.
4. Postman keeps the session cookie, so you stay logged in after `POST /login`. The token changes after logout: call `GET /csrf-token` again.
