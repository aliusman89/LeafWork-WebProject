# Leafwork | Campus volunteering and service records

[Live website](https://leafwork-webproject.vercel.app/) · [Run the demo](#local-demonstration) · [Architecture and diagrams](REPORT.md) · [API tests](server/tests/api.test.js)

Leafwork connects students in Islamabad and Rawalpindi with volunteer placements. Students can search listings, apply and print their verified hours. Organizers can publish events, review applications and record attendance.

## Team and project scope

**Web Engineering group project · Idea #10 · Volunteer Opportunity Board**

Ali Usman developed the [Assignment 3 application](https://github.com/aliusman89/LeafWork-WebProject/tree/fd7103e) individually. It already supported registration, search, applications, organizer review, capacity tracking, statistics and contact messages.

| Team member | Responsibilities after Assignment 3 |
| --- | --- |
| Ali Usman | React interface, responsive layouts, deadline notices, attendance forms, printable service records and Vercel deployment |
| Arslan Ali | Express API, MongoDB data model, validation, access controls, attendance rules, demo data and integration tests |

The [group extension](https://github.com/aliusman89/LeafWork-WebProject/compare/fd7103e...9570c6b) follows a placement through to verified service. The table records the team’s reported responsibilities. The shared commit history documents project changes under the Codex author identity.

## How attendance works

1. Students can apply through the deadline day in Pakistan. Closed listings remain visible to their organizers.
2. Applying reserves a place. Declining releases it. Acceptance alone earns no hours.
3. On or after the event date, the event owner can record attendance once per accepted volunteer. Enter 0 for absence or up to 24 hours in quarter-hour increments.
4. Students can print a summary of positive hours. Each entry preserves the original event name, organization and date. Recording attendance prevents withdrawal and event deletion.

## Architecture

React and React Router render the client. The [fetch wrapper](client/src/api.js) sends JSON requests to Express under `/api`. Express checks identity, permissions and input before Mongoose reads or writes MongoDB. Vercel serves the client and [API function](api/index.mjs) together. MongoDB Atlas stores production data.

## Local demonstration

Use Node.js 24 and npm. Run from the repository root in two PowerShell terminals. First use requires internet for npm and the MongoDB 7.0.24 binary. Reserve about 1 GB of working space. Leave ports 5000 and 5173 free. Use the default client configuration with VITE_API_URL unset.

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

**Use these accounts only in the local demo.**

1. Sign in as student@demo.example with password `Demo1234!`. Apply to Teaching & Mentoring using 0300-1234567, Computer Science and a motivation of 20 to 400 characters.
2. Sign out and use organizer@demo.example with the same password. In Dashboard open Applicants for Teaching & Mentoring. Accept Ayesha. The event is in the future so attendance must wait.
3. Open Applicants for Community Clean-up Drive. This past event has two accepted students. Record 2 hours for Ayesha and 0 for Hira to demonstrate absence. Check the name before confirming because this action is permanent.
4. Return as the student. In My applications check the total and print or save as PDF. Reload to verify persistence within the session.

## Persistent local installation

Start MongoDB locally or use a dedicated Atlas database. In server, after installing dependencies, copy .env.example to .env **only if there is no existing configuration**. Set MONGODB_URI, JWT_SECRET and ORGANIZER_INVITE_CODE. Generate separate values twice with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Keep port 5000 for the proxy. Run `npm run seed` once only on an empty database ending in _demo for sample accounts. Use `npm start` for persistent storage and start the client as above. Never seed a public installation.

## Verification

After installing dependencies in both folders, run `npm test` and `npm run build` from the repository root. The tests start disposable MongoDB instances. They do not use your Atlas database.

At submission revision [9570c6b](https://github.com/aliusman89/LeafWork-WebProject/commit/9570c6b), **14 tests passed, 0 failed and 0 were skipped**. The production build passed. The [demo integration test](server/tests/demo.test.js) exercises both logins and verifies that a student can retrieve hours recorded by an organizer.

A separate local Edge walkthrough verified a 2.5-hour entry, print visibility and the listings layout at 360 px. The submission ZIP includes the illustrated PDF report and test output.

[Production health check](https://leafwork-webproject.vercel.app/api/health) · [Local health check](http://127.0.0.1:5000/api/health)

## Roles and permissions
| Action | Anonymous | Student | Organizer |
|---|---|---|---|
| View / search opportunities, summary | yes | yes | yes |
| Apply, edit/withdraw **own** applications | no | yes | no |
| Create opportunity | no | no | yes |
| Edit / delete opportunity | no | no | **only own** |
| View applicants, accept / decline | no | no | **only for own opportunities** |
| Record attendance | no | no | own events only |
| Print a service record | no | own record only | no |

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
| POST `/applications` | apply (takes one slot atomically) | student | 201 / 409 duplicate, closed or full, 422 |
| PUT `/applications/:id` | edit pending application | owner | 200 / 403, 409 |
| DELETE `/applications/:id` | withdraw before attendance | owner | 204 / 403, 409 |
| PATCH `/applications/:id/status` | accept / decline | organizer of that opportunity | 200 / 403, 409 |
| PATCH `/applications/:id/attendance` | record hours once for accepted volunteer | event owner | 200 / 401, 403, 404, 409, 422 |
| GET `/stats/summary` | totals + per category | – | 200 |
| POST `/contact` | contact form message | – | 201 / 422 |

Errors are JSON: `{ "error": "message", "errors": { "field": "message" } }`.

## Security and configuration

- Keep `MONGODB_URI`, `JWT_SECRET` and `ORGANIZER_INVITE_CODE` on the server. Only example environment files belong in Git.
- Passwords use bcrypt. Bearer tokens expire after one day. Authentication requests are rate limited.
- Zod validates request bodies. Express enforces roles and ownership. Organizer registration requires an invitation code.
- The server escapes search patterns, uses Helmet and limits JSON bodies to 20 KB.
- The browser stores the token in local storage. A successful script injection could expose it.

## Deploy to Vercel

1. Import this repository with the repository root as the project directory. Use the Other preset and leave build overrides off. The root vercel.json builds client/dist and routes API requests to api/index.mjs.
2. Set MONGODB_URI to the existing Atlas database URI in the production environment. Set JWT_SECRET and ORGANIZER_INVITE_CODE privately in the same environment. Leave VITE_API_URL unset so the browser uses /api on the same domain.
3. Confirm Atlas permits connections from the deployment network. Do not run the demo or seed scripts on the live database.
4. Deploy and check /api/health for a successful database ping, /api/opportunities for JSON and /opportunities for the React page. Check login and refresh a nested page before sharing the URL.

## Attribution and AI disclosure

The original MERN application and hero illustration came from Ali Usman’s Assignment 3. The redesigned logo and Islamabad landscape are AI-assisted SVGs. DM Sans and Inter are served through Google Fonts. Dependencies are listed in the [client](client/package.json) and [server](server/package.json) manifests.

OpenAI Codex assisted with design, implementation, artwork, testing, Git operations, deployment troubleshooting and documentation.
