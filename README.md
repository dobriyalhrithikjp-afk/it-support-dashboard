# HelpDesk — IT Support Ticket Dashboard

A responsive IT support ticket dashboard built as a portfolio project by
**Hrithik Dobriyal** (Japan-based IT support / web-application engineering,
~3 years IT & web development experience, JLPT N4).

It models the day-to-day workflow of an internal help desk for a fictional
company, **Sakura Works K.K.**: triaging a ticket queue, watching SLA
deadlines, assigning work, updating requesters, and resolving incidents.
All companies, people, and tickets are fictional demo data.

## Features

- **Dashboard stats** — open tickets, in progress, resolved today / in the
  last 7 days, SLA breached, and SLA at-risk. Stat cards are clickable and
  filter the queue.
- **Visual breakdowns (no chart library)** — CSS bar charts for open tickets
  by priority and by category, a conic-gradient donut for status mix, and an
  overall SLA-health percentage.
- **Ticket queue** — ID, title, requester, department, category
  (Hardware / Software / Network / Account / Access / Email / Other),
  priority (Low / Medium / High / Critical), status
  (New / Open / In Progress / On Hold / Resolved / Closed), assignee,
  created date, ticket age, and SLA due time. Breached and at-risk rows are
  highlighted.
- **Search, filters & sorting** — free-text search plus filters for status,
  priority, category, and assignee; sort by SLA due, priority, or created
  date. Includes an empty state with a one-click filter reset.
- **Ticket detail drawer** — full description, requester/department metadata,
  SLA countdown, activity & comment thread, add-comment form, and triage
  controls to change status, priority, and assignee (each change is recorded
  in the activity thread). Tickets can also be edited, resolved in one
  click, or deleted.
- **Create ticket form** — validated form; the SLA due time is calculated
  automatically from the chosen priority, and unassigned tickets start as
  **New** while assigned ones start as **Open**.
- **SLA logic** — clock-hour targets by priority
  (Critical 4h · High 8h · Medium 24h · Low 72h). A ticket is *at risk* in
  the final 25% of its target and *breached* once past due; resolved tickets
  show whether the SLA was met or missed. Changing priority recalculates the
  due time.
- **Persistence** — tickets are seeded with 15 realistic demo incidents
  (dates generated relative to first load, so SLA states always look live),
  then saved to `localStorage`. A **Reset demo** button restores the seed.
- **Responsive & accessible** — sidebar layout collapses on mobile, the table
  scrolls horizontally on small screens, and interactive elements are
  keyboard-focusable with labels and `Esc` to close dialogs.

## Tech stack

- [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/) for dev server and production build
- [lucide-react](https://lucide.dev/) for icons
- Hand-written CSS (no UI or chart library) — custom design system,
  badges, bars, and donut chart
- `localStorage` for client-side persistence (no backend)

## How to run

Requires Node.js 18+ (developed on Node 24 / npm 10).

```bash
npm install
npm run dev      # start the dev server (http://localhost:5173)
npm run build    # type-check (tsc) + production build into dist/
npm run preview  # preview the production build locally
```

## Screenshots

> _Placeholder — add screenshots here before publishing, e.g.:_
>
> - `docs/screenshot-dashboard.png` — dashboard stats and charts
> - `docs/screenshot-queue.png` — ticket queue with SLA highlighting
> - `docs/screenshot-detail.png` — ticket detail drawer and comment thread

## What this demonstrates (for recruiters)

- **IT support domain understanding** — incident categories, priority-based
  SLA targets, breach/at-risk escalation, triage, assignment, and
  requester communication, modelled the way a real help desk works.
- **Front-end engineering** — typed domain models, derived state with
  `useMemo`, controlled forms, filtering/sorting logic, and date/SLA
  computation kept in a small testable module (`src/lib/sla.ts`).
- **Product polish** — a coherent custom design (no template UI kit),
  responsive layout, empty states, toasts, and keyboard support.
- **Pragmatic scope** — a complete, working single-page app with seeded data
  and persistence, without unnecessary backend or library weight.

## Project structure

```
src/
  App.tsx        # dashboard, queue, detail drawer, create-ticket modal
  types.ts       # Ticket / Priority / Status / Category types & constants
  data/seed.ts   # 15 fictional demo tickets (relative dates)
  lib/sla.ts     # SLA targets, due-time & breach/at-risk logic, formatting
  index.css      # design system and responsive layout
  main.tsx       # entry point
```

## Future improvements

- Backend API (e.g. Node/Express + PostgreSQL) with authentication and roles
  (requester vs. agent vs. admin)
- Business-hours SLA calendars (pause the clock outside working hours and on
  Japanese public holidays) and first-response vs. resolution SLAs
- Email / Slack notifications on assignment, breach warnings, and replies
- Attachments, canned responses, and a knowledge-base link per category
- Reporting view: resolution time trends, SLA compliance by team, CSAT
- Automated tests (Vitest + Testing Library) for SLA logic and filtering
- Japanese UI localisation (i18n) toggle

## Notes

Demo data only — no real personal data, credentials, or company information
is included. State lives entirely in the browser's `localStorage` under the
key `it-support-dashboard:v1`.
