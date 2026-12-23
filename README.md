# Leafwork | Campus volunteering and service records

Web Engineering project, idea #10. Students find placements, apply and print a history of hours confirmed by organizers. See the [project report and diagrams](REPORT.md) and [team evidence and viva guide](TEAM.md). Instructor approval and student attribution remain pending.

## Local demonstration

Use Node 22 or 24 and npm. Run from the repository root in two PowerShell terminals. First use requires internet for npm and the MongoDB 7.0.24 binary. Reserve about 1 GB of working space. Leave ports 5000 and 5173 free. Use the default client configuration with VITE_API_URL unset.

**Terminal 1**

```powershell
cd server
npm.cmd ci
npm.cmd run demo
```

**Terminal 2**

```powershell
cd client
npm.cmd ci
npm.cmd run dev
```

Open [Leafwork](http://localhost:5173). The temporary MongoDB instance starts with demo data and resets on restart. No Atlas account or .env required. Use Ctrl+C to stop each terminal. On macOS or Linux replace npm.cmd with npm.

1. Sign in as student@demo.example with password `Demo1234!`. Apply to Teaching & Mentoring using 0300-1234567, Computer Science and a motivation of 20 to 400 characters.
2. Sign out and use organizer@demo.example with the same password. In Dashboard open Applicants for Teaching & Mentoring. Accept Ayesha. The event is in the future so attendance must wait.
3. Open Applicants for Community Clean-up Drive. This past event has two accepted students. Record 2 hours for Ayesha and 0 for Hira to demonstrate absence. Check the name before confirming because this action is permanent.
4. Return as the student. In My applications check the total and print or save as PDF. Reload to verify persistence within the session.

## Persistent local installation

Start MongoDB locally or use a dedicated Atlas database. In server, after installing dependencies, copy .env.example to .env **only if there is no existing configuration**. Set MONGODB_URI, JWT_SECRET and ORGANIZER_INVITE_CODE. Generate separate values twice with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Keep port 5000 for the proxy. Run `npm run seed` once only on an empty database ending in _demo for sample accounts. Use `npm start` for persistent storage and start the client as above. Never seed a public installation.

## Verification

From server run `npm test`. Each suite starts a disposable database and ignores the configured database URI. From client run `npm run build`. Health endpoint at http://127.0.0.1:5000/api/health.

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
| DELETE `/opportunities/:id` | delete before attendance | owner | 204 / 403, 404, 409 |
| GET `/opportunities/:id/applications` | applicants | owner | 200 / 403 |
| GET `/applications/mine` | my applications | student | 200 |
| POST `/applications` | apply (takes one slot atomically) | student | 201 / 409 duplicate or full, 422 |
| PUT `/applications/:id` | edit pending application | owner | 200 / 403, 409 |
| DELETE `/applications/:id` | withdraw before attendance | owner | 204 / 403 |
| PATCH `/applications/:id/status` | accept / decline | organizer of that opportunity | 200 / 403, 409 |
| PATCH `/applications/:id/attendance` | record hours once for accepted volunteer | event owner | 200 / 401, 403, 404, 409, 422 |
| GET `/stats/summary` | totals + per category | – | 200 |
| POST `/contact` | contact form message | – | 201 / 422 |

Errors are JSON: `{ "error": "message", "errors": { "field": "message" } }`.

## Security and configuration
- Secrets (`MONGODB_URI`, `JWT_SECRET`, `ORGANIZER_INVITE_CODE`) are environment variables; `.env` is git-ignored and only `.env.example` is committed.
- Passwords hashed with bcrypt; JWT expires after one day; auth routes are rate limited.
- Server-side validation of every body with zod; unknown fields are dropped (no mass assignment, so nobody can set their own role).
- Role checks (`requireRole`) and ownership checks (organizer owns opportunity, student owns application) return 403.
- Search text is regex-escaped; React escapes all output; `helmet` headers; CORS limited to `CLIENT_ORIGIN`; JSON body limit 20 kb.
- The JWT is kept in `localStorage`. This is simple and avoids CSRF, but it is readable by scripts if an XSS bug ever existed. Browser storage also keeps the last category filter.

## Deploy to Vercel

1. Import this repository with the repository root as the project directory. Use the Other preset and leave build overrides off. The root vercel.json builds client/dist and routes API requests to api/index.mjs.
2. Set MONGODB_URI to the existing Atlas database URI in the production environment. Set JWT_SECRET and ORGANIZER_INVITE_CODE privately in the same environment. Leave VITE_API_URL unset so the browser uses /api on the same domain.
3. Confirm Atlas permits connections from the deployment network. Do not run the demo or seed scripts on the live database.
4. Deploy and check /api/health for a successful database ping, /api/opportunities for JSON and /opportunities for the React page. Check login and refresh a nested page before sharing the URL.

## Attribution
Fonts: DM Sans and Inter (Google Fonts, SIL OFL). The original hero.svg came from Assignment 3. The new leaf logo and Islamabad landscape are original AI-assisted SVGs. Libraries: React, React Router, Vite, Express, Mongoose, zod, bcryptjs, jsonwebtoken, helmet, cors, express-rate-limit, supertest (all MIT licensed).

Original MERN source and hero supplied with Leafwork Assignment 3. MongoDB Memory Server Core runs the local demo and tests. OpenAI Codex assisted with project design, implementation, Git setup, testing and documentation. See TEAM.md for individual evidence.
