# Leafwork | Web Engineering project report

## Proposal and requirements

Campus societies in Islamabad and Rawalpindi need to distinguish reserved places from participation. A student accepted for a clean-up may miss it or volunteer for less time than planned. Counting accepted applications as service would overstate the student's contribution.

Assignment 3 supplied the MERN board, filters, applications, contact form and organizer review. This extension follows a placement through attendance and a private printable record. Success means an owner can verify one accepted student once, absences earn no credit, and a student can retrieve a stable record without publishing contact details. The proposed campus rules require instructor approval.

| Actor | Workflow | Acceptance criterion |
|---|---|---|
| Visitor | Search by keyword, category, place and availability | Expired listings disappear and direct applications fail |
| Student | Apply, edit pending details or withdraw | No duplicate reservation or access to a classmate's application |
| Organizer | Create a listing, review and record attendance | Another organizer cannot review or verify it |
| Student | Open My applications and print | Only positive verified hours enter the total and printout |

## Architecture and data flow

```mermaid
flowchart LR
  A[React pages] --> B[api.js fetch and JWT]
  B -->|HTTP JSON via Vite proxy| C[Express routes]
  C --> D[Authentication and Zod]
  D --> E[Ownership and state checks]
  E --> F[Mongoose]
  F <--> G[(MongoDB)]
  F -->|JSON or HTTP error| A
```

React Router selects pages and AuthContext exposes the signed-in user. Protected routes guide navigation. Express independently checks each protected operation. The shared fetch wrapper encodes query parameters, reads errors and handles empty 204 responses. The useFetch hook supports loading, retry and refresh after changes.

```mermaid
erDiagram
  USER ||--o{ OPPORTUNITY : organizes
  USER ||--o{ APPLICATION : submits
  OPPORTUNITY ||--o{ APPLICATION : receives
  APPLICATION ||--o| ATTENDANCE : embeds
  USER ||--o{ ATTENDANCE : verifies
  USER {
    ObjectId _id
    string email UK
    string role
    string passwordHash
  }
  OPPORTUNITY {
    ObjectId organizer FK
    date eventDate
    date deadline
    int availableSlots
    int totalVolunteers
  }
  APPLICATION {
    ObjectId user FK
    ObjectId opportunity FK
    string status
  }
  ATTENDANCE {
    number hours
    ObjectId recordedBy FK
    date recordedAt
    string title
    string organization
    date eventDate
  }
```

Messages form a separate collection for contact submissions. A unique compound index on user and opportunity prevents duplicates. Pending and accepted applications reserve a place. Declines release it. Atomic slot decrement prevents two students taking the last spot. A failed insert triggers compensation. This spans documents, so a crash between writes can still leave inconsistent counts.

## Feature trace for the viva

```mermaid
sequenceDiagram
  participant O as Organizer
  participant API as Express
  participant DB as MongoDB
  participant S as Student
  O->>API: PATCH /api/applications/id/attendance
  API->>DB: Read application and event owner
  API->>DB: Update if accepted and unrecorded
  alt First valid update
    API-->>O: 200 with saved application
  else Already recorded
    API-->>O: 409 conflict
  end
  S->>API: GET /api/applications/mine
  API->>DB: Find by authenticated user
  API-->>S: 200 with applications
```

In client/src/pages/Organizer.jsx the organizer confirms hours. The request body can be `{"hours":2.5}`. In server/src/routes/applications.js the server checks role, owner and event day. The calendar cutoff uses Pakistan time and includes the deadline day. Zero means absent. Positive values use 15-minute units up to 24 hours. Planned duration is descriptive. The organizer confirms actual time.

The conditional write stores the event name, organization and date alongside the verifier and timestamp. Listing edits cannot rewrite this snapshot. MyApplications.jsx filters positive values and sums them on each fetch, avoiding a second stored total. A recorded application cannot be withdrawn and its event cannot normally be deleted. The [API table](README.md#rest-api-api) covers the remaining methods and responses.

## Security, accessibility and evaluation

Passwords use bcrypt, organizer registration needs an invite, and sign-in is rate limited. Zod restricts fields, Helmet adds browser headers and the API caps JSON size. Tokens in local storage remain exposed to malicious scripts if an XSS flaw occurs. CORS controls browser access and cannot replace authorization. No student contact fields are needed on a printed service record.

The interface uses a skip link, labeled inputs, native dialogs, text status labels, inline errors and wrapping controls. Print CSS hides the application details and navigation. The printable summary is self-service evidence. It has no independent signature or institutional accreditation.

| Verification on Windows with Node 24.13.1 | Result |
|---|---|
| API tests 1–5 covering authentication, registration, roles and validation | Passed |
| API tests 6–12 covering capacity, ownership, review, search and deletion | Passed |
| API test 13 covering expired applications, invalid hours, future events, simultaneous verification and record protection | Passed |
| Demo seed, reconnect, logins and retrieval of two verified hours | Passed |
| Vite production build | Passed, 53 modules |

The suite reported 14 passes, no failures and no skips. Reproduce using the README. These results establish API behavior under test. Browser and user evaluation remain pending.

### Manual evaluation plan

- Follow the README demo at 360 px and 1280 px. Record any horizontal scrolling, clipped dialogs or unreachable controls.
- Navigate by Tab and Enter, close a dialog with Escape and check focus returns. Preview printing and confirm phone, motivation and buttons are hidden.
- Verify Hira sees Absent and zero hours. Restart the persistent server and confirm Ayesha still sees two hours.
- Ask one student and one organizer to complete their workflows unaided. Record completion time, mistakes, feedback and resulting fixes without personal identifiers.

### Limits and next work

A mistaken attendance entry currently needs administrative intervention. A future correction process should preserve the original and require a reason. Concurrent event deletion and attendance verification span collections and would benefit from replica-set transactions. Tests use a standalone instance. Browser automation, accessibility auditing and load testing remain open. The [team plan](TEAM.md) lists proposed responsibilities and evidence to collect.
