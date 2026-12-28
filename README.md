# Fieldwork

Fieldwork is a MERN-stack app for tracking maintenance requests in shared spaces. Teams can create work orders, assign owners, set priorities, and track repairs from open to resolved. Board and list views make it easy to find requests by location, owner, or priority.

The sample workspace, Northline Studio, has four locations, four team members, and eight work orders.

## Demonstrations

- [Application walkthrough (35 seconds)](demo/Fieldwork-walkthrough.mp4) — Follow a broken workshop light from the initial report through assignment and resolution.
- [Archify architecture walkthrough (42 seconds)](demo/Fieldwork-Archify.mp4) — Trace the same repair through React, Express, and MongoDB, including what happens when two people edit the same order.
- [Interactive Archify walkthrough](demo/Fieldwork-Archify.html) — Download the HTML file and open it in a browser to play, pause, or scrub through the sequence. The [story](demo/archify/story.json) and [sequence diagram](demo/archify/sequence.json) are also available to edit.

## Run locally

Use Node.js 22.12 or newer and npm. From the project directory, run

```sh
npm ci
npm run dev
```

Open [Fieldwork](http://127.0.0.1:5173). The development command starts Vite, Express, and a real MongoDB server bound to loopback. The first run downloads the MongoDB binary into `.fieldwork/bin`. Work orders persist in `.fieldwork/data` across restarts. Sample orders keep edits made in previous sessions.

## Try the main workflow

1. Select **New work order**, describe a problem, choose a location and priority, and assign a team member.
2. Open the card, change its status to **In progress**, and save. The board moves the card and updates the counts.
3. Open **Team** and select the owner's assigned orders. Resolve the order and reload to verify persistence.
4. Use the sidebar to focus on one location, search by order number or title, or use **Filters** to narrow by priority and owner. Board and list views share the same filters.

## Use an existing MongoDB server

Copy `.env.example` to `.env` and set `MONGODB_URI` and `MONGODB_DB`. Development then uses that database. To add sample data, run `npm run seed`. For a single-process app serving the built frontend, run

```sh
npm run build
npm start
```

Open [the built app](http://127.0.0.1:3001). The Express port is configurable through `PORT`. This application is designed for a trusted local workspace with a fixed team roster and location catalogue.

## Architecture

| Directory  | Responsibility                                                                        |
| ---------- | ------------------------------------------------------------------------------------- |
| `client/`  | React views, form state, filters, accessible native editor dialog, and HTTP requests  |
| `server/`  | Express routes, request validation, persistence, database indexes, and sample records |
| `shared/`  | Statuses, priorities, categories, locations, and team members used by both layers     |
| `scripts/` | Local server orchestration and database seeding                                       |
| `tests/`   | API integration and browser workflow tests using disposable MongoDB instances         |

The API supports listing work orders with `GET /api/orders`, creating them with `POST /api/orders`, and editing them with `PUT /api/orders/:id`. Updates submit the complete editable fields and the record version. MongoDB checks the version during the write, so competing edits receive a conflict response and the editor can reload the latest record. A database counter allocates order numbers atomically, with a unique index enforcing uniqueness.

The API trims text, enforces length limits, and checks selectors against the shared catalogue. The editor keeps entered values when a save fails and displays the server's field errors. Search and filters run on the client for this small workspace.

## Tests

```sh
npm test
npm run test:ui
```

The API suite exercises creation, assignment, resolution, persistence, repeatable seeding, rejected input, missing records, concurrent creation, and stale edits. The browser suite builds the frontend and uses headless Chrome to exercise the form, board, search, filters, list, and mobile navigation. Set `CHROME_PATH` to an installed Chromium executable if Chrome is unavailable. Each suite starts a separate temporary database and cleans it up on completion.
