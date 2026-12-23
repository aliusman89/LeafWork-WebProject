# Proposal, ownership and viva checklist

Proposed idea #10, Leafwork for campus societies. Submit the scope and rules in REPORT.md for instructor approval. Record the decision, date and any assigned variant here. If another team uses this idea, agree distinct rules, users, data and features with the instructor.

## Proposed ten-week schedule

| Weeks | Deliverable | Suggested responsibility |
|---|---|---|
| 1–2 | Scope approval, user flows, data model, Viva 1 | Whole team |
| 3–4 | Reservation rules, access controls and fixtures | API owner |
| 5–6 | Attendance, record view, keyboard and mobile checks | UI owner |
| 7–8 | Regression tests, usability sessions, issue fixes | QA owner |
| 9–10 | Persistent demo, report, peer review, release and Viva 2 | Whole team |

For one student combine all roles. For two split client and API and share QA. Replace proposed roles with actual responsibilities and instructor dates.

## Individual evidence

| Member and role | Issue and acceptance criteria | Commit or PR | Test or artifact | Peer check and date |
|---|---|---|---|---|
| Pending assignment | | | | |

Create a GitHub issue for each real task before working on it. Examples include testing mobile print layouts, adding an absence regression test and handling corrections with an audit trail. Link commits and PRs, record review comments and explain the resulting changes. For a solo project confirm the peer-check procedure with the instructor.

The local history starts with an import of the supplied source. Codex-authored changes are AI assistance. They do not establish individual student contributions. Publish the reviewed repository to the team's GitHub destination, verify a clean checkout, and record the demonstrated commit hash and URL.

## Viva practice

1. Explain why acceptance reserves a spot but contributes zero hours. Draw the relationships and a sample request.
2. Locate the role check, owner check and atomic filter. Predict the results of simultaneous requests.
3. Trace a 422 response from Zod through api.js. Explain why a hidden button cannot enforce security.
4. Change the allowed time increment in the form and schema, update the test cases and explain the implications for old records.
5. Demonstrate one personally authored change, its previous behavior, test and trade-off. Each member should also explain the other workflows.
