# Leafwork – Volunteer Opportunity Board (Assignment 3: MERN)

**Assigned idea:** #10 – Volunteer Opportunity Board
**Instructor rule / data variant:** _write your assigned rule here_
**Stage:** Assignment 3. React + Express + MongoDB version of the application built in `assignment-1-html` and `assignment-2-php`.

## What it does
Students browse, search and filter volunteering opportunities, apply, and manage their applications. **Organizers** (new role) post and manage their own opportunities, and review applicants.

**New feature beyond Assignment 2:** organizer accounts with a dashboard to create, edit and delete opportunities, see applicants and accept or decline them (declining frees the spot). A public **summary view** (totals and opportunities per category) is on the home page.

## Folder structure
```
assignment-3-mern/
├── server/   Express REST API + MongoDB (Mongoose)
│   ├── src/  app.js, index.js, config.js, seed.js, models/, routes/, middleware/
│   └── tests/api.test.js
└── client/   React (Vite) interface
    └── src/  pages/, components/, context/, api.js
```

## Setup
Requirements: Node.js 20+ and MongoDB (local install, or a free MongoDB Atlas cluster).

**1. API**
```
cd server
npm install
copy .env.example .env        (Mac/Linux: cp .env.example .env)
```
Edit `.env`: set `MONGODB_URI`, a long random `JWT_SECRET`, and an `ORGANIZER_INVITE_CODE`. Then:
```
npm run seed        # demo data (clears the database!)
npm run dev         # http://localhost:5000
```
**2. Client** (second terminal)
```
cd client
npm install
npm run dev         # http://localhost:5173  (requests to /api are proxied to port 5000)
```
Demo logins after seeding (password `Demo1234!`): `organizer@demo.example`, `student@demo.example`.

**3. Tests** (needs MongoDB; uses a separate database whose name must contain "test")
```
cd server
set MONGODB_URI_TEST=mongodb://127.0.0.1:27017/leafwork_test      (Mac/Linux: export ...)
npm test
```

## Roles and permissions
| Action | Anonymous | Student | Organizer |
|---|---|---|---|
| View / search opportunities, summary | yes | yes | yes |
| Apply, edit/withdraw **own** applications | no | yes | no |
| Create opportunity | no | no | yes |
| Edit / delete opportunity | no | no | **only own** |
| View applicants, accept / decline | no | no | **only for own opportunities** |

## REST API (`/api`)
| Method and path | Purpose | Auth | Success / errors |
|---|---|---|---|
| POST `/auth/register` | create account (organizer needs invite code) | – | 201 / 403, 409, 422 |
| POST `/auth/login` | sign in, returns JWT | – | 200 / 401 |
| GET `/auth/me` | current user | any | 200 / 401 |
| GET `/opportunities` | search and filter: `q, category, location, availability, sort, limit` | – | 200 |
| GET `/opportunities/:id` | one opportunity | – | 200 / 400, 404 |
| GET `/opportunities/mine` | own listings with applicant counts | organizer | 200 |
| POST `/opportunities` | create | organizer | 201 / 401, 403, 422 |
| PUT `/opportunities/:id` | update | owner | 200 / 403, 404, 422 |
| DELETE `/opportunities/:id` | delete (and its applications) | owner | 204 / 403, 404 |
| GET `/opportunities/:id/applications` | applicants | owner | 200 / 403 |
| GET `/applications/mine` | my applications | student | 200 |
| POST `/applications` | apply (takes one slot atomically) | student | 201 / 409 duplicate or full, 422 |
| PUT `/applications/:id` | edit pending application | owner | 200 / 403, 409 |
| DELETE `/applications/:id` | withdraw (frees slot) | owner | 204 / 403 |
| PATCH `/applications/:id/status` | accept / decline | organizer of that opportunity | 200 / 403, 409 |
| GET `/stats/summary` | totals + per category | – | 200 |
| POST `/contact` | contact form message | – | 201 / 422 |

Errors are JSON: `{ "error": "message", "errors": { "field": "message" } }`.

## PHP data model to MongoDB mapping
| Assignment 2 (SQLite/PHP) | Assignment 3 (MongoDB) | Notes |
|---|---|---|
| `users` table (id, full_name, email, student_id, password_hash) | `users` collection (`fullName`, `email` unique, `studentId`, `passwordHash`) | new `role` (`student`/`organizer`) and `organization` |
| `opportunities` table | `opportunities` collection | same fields; ISO date strings become real `Date`s; new `organizer` reference to the owning user |
| `applications` table with `UNIQUE(user_id, opportunity_id)` | `applications` collection with unique compound index `{user, opportunity}` | `user_id`/`opportunity_id` become ObjectId references; new `status` (`pending/accepted/declined`) |
| SQL `INTEGER PRIMARY KEY` ids | `_id` ObjectId | |
| `CHECK(available_slots >= 0)` and transaction | `min: 0` plus atomic `findOneAndUpdate({availableSlots: {$gt: 0}}, {$inc: {availableSlots: -1}})` | MongoDB standalone has no multi-document transaction here, so the slot is taken first and given back if saving fails |
| PHP `validate_*` functions | zod schemas (`middleware/validation.js`) plus Mongoose schema rules | |
| PHP sessions + CSRF token | JWT in `Authorization: Bearer` header | no cookies, so CSRF does not apply |
| `password_hash()` | `bcryptjs` | |
| (none) | `messages` collection | contact form is now stored |

## Security and configuration
- Secrets (`MONGODB_URI`, `JWT_SECRET`, `ORGANIZER_INVITE_CODE`) are environment variables; `.env` is git-ignored and only `.env.example` is committed.
- Passwords hashed with bcrypt; JWT expires after one day; auth routes are rate limited.
- Server-side validation of every body with zod; unknown fields are dropped (no mass assignment, so nobody can set their own role).
- Role checks (`requireRole`) and ownership checks (organizer owns opportunity, student owns application) return 403.
- Search text is regex-escaped; React escapes all output; `helmet` headers; CORS limited to `CLIENT_ORIGIN`; JSON body limit 20 kb.
- The JWT is kept in `localStorage`. This is simple and avoids CSRF, but it is readable by scripts if an XSS bug ever existed. Browser storage also keeps the last category filter.

## Deployment (optional)
- Database: MongoDB Atlas free cluster (copy its connection string into `MONGODB_URI`).
- API: Render or Railway. Root `server`, start command `npm start`, set the four environment variables, and set `CLIENT_ORIGIN` to the client URL.
- Client: Netlify or Vercel. Root `client`, build `npm run build`, output `dist`, and set `VITE_API_URL=https://YOUR-API/api`. `public/_redirects` handles page refreshes on Netlify.
- If you do not deploy, demonstrate locally with the steps above.

## Screenshots
Add screenshots: home summary, opportunities with filters, details and apply, my applications, organizer dashboard, applicants review, test output.


## Attribution
Fonts: DM Sans and Inter (Google Fonts, SIL OFL). Hero illustration: original SVG. Libraries: React, React Router, Vite, Express, Mongoose, zod, bcryptjs, jsonwebtoken, helmet, cors, express-rate-limit, supertest (all MIT licensed).
