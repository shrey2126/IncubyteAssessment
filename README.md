# Lumen — Event Ticket Booking System

A full-stack TDD kata: a REST API on Node.js and MongoDB, and a React + Tailwind SPA for browsing events, booking seats, and (for house staff) running the programme.

The product is framed as **Lumen**, a small ticket house. The UI uses a linen paper palette, clay stamps, Fraunces + Outfit, Unsplash photography, and ticket-stub motion rather than a generic dashboard layout.

## Features

- Register / login with JWT
- Admin-only create, update, delete events and add seats
- Unique event codes (rejected with a clear 409 if duplicated)
- Search upcoming events by name, venue, category, date range, price range
- Book whole-number tickets ≥ 1, never more than seats available, never for past events
- Booking records store user, event, ticket count, total price at booking time, timestamp, and status
- Cancel own bookings before the event starts; seats return; no double cancel
- Responsive light UI with search, book modal, my bookings, and an admin studio

## Architecture

```
backend/          Express API (routes → controllers → services → models)
frontend/          Vite + React SPA
.github/workflows  CI: Jest against MongoDB 7, frontend production build
prompts/           Unedited Cursor session history for this assessment
```

Business rules live in services (`authService`, `eventService`, `bookingService`) so HTTP handlers stay thin. Seat changes on book/cancel use MongoDB atomic `$inc` updates so two guests cannot oversell the same row.

## API

All event and booking routes require `Authorization: Bearer <token>`.

| Method | Path | Access |
| --- | --- | --- |
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Authenticated |
| POST | `/api/events` | Admin |
| GET | `/api/events` | Authenticated (upcoming only) |
| GET | `/api/events/search` | Authenticated |
| PUT | `/api/events/:id` | Admin |
| DELETE | `/api/events/:id` | Admin |
| POST | `/api/events/:id/book` | Authenticated `{ "tickets": 2 }` |
| POST | `/api/events/:id/add-seats` | Admin `{ "seats": 50 }` |
| GET | `/api/bookings/me` | Authenticated |
| POST | `/api/bookings/:id/cancel` | Owner, before event start |

Event shape: unique `id`, `eventCode`, `name`, `venue`, `category` (`concert` \| `conference` \| `sports` \| `theatre`), `dateTime`, `ticketPrice`, `seatsAvailable`, plus optional `description` and `imageUrl`.

Search query params: `name`, `venue`, `category`, `dateFrom`, `dateTo`, `minPrice`, `maxPrice`.

## Local setup

### Prerequisites

- Node.js 20+
- MongoDB 6+ listening on `127.0.0.1:27017`

If the MongoDB Windows service is stopped, start a local daemon:

```bash
mongod --dbpath <path-to-data> --bind_ip 127.0.0.1 --port 27017
```

### Backend

```bash
cd backend
copy .env.example .env
npm install
npm run seed
npm run dev
```

Seeded accounts:

- Admin: `admin@lumen.events` / `AdminPass1`
- Guest: `ava@lumen.events` / `SecurePass1`
- Admin house code for new registrations: `lumen-admin-2026` (see `ADMIN_SIGNUP_CODE` in `.env`)

The API listens on `http://localhost:5000`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` to the backend.

### Tests

```bash
cd backend
npm test
npm run test:coverage
```

Tests use a real MongoDB database (`lumen_tickets_test`), not an in-memory store. The running application also uses MongoDB.

A saved run is in [docs/test-report.md](docs/test-report.md).

## Screenshots

![Season programme](docs/screenshots/home.png)

![Search and event cards](docs/screenshots/events.png)

![Booking modal](docs/screenshots/book.png)

![My bookings](docs/screenshots/bookings.png)

![Admin studio](docs/screenshots/admin.png)

## My AI Usage

### Which tools

- **Cursor** with the **Grok 4.6** agent for this assessment (design, tests, implementation, debugging, README).
- No GitHub Copilot, ChatGPT, or Gemini sessions were used for this kata.

### How they were used

- I asked the agent to implement the full kata from the brief, including TDD-style backend tests before production code for auth, events, and bookings.
- The agent wrote Jest + Supertest cases that encode the business rules (duplicate event codes, ticket integers, past events, cancel ownership, seat restoration).
- I used it to structure Express around services rather than fat controllers, and to wire JWT + admin guards.
- For the frontend I asked for a light, non-generic look: linen/clay palette, ticket stubs, Unsplash images, Framer Motion, marquee and stamp motion inspired by sites like 21st.dev.
- It helped debug MongoDB connectivity on Windows (service permissions, `mongod` data path, Jest hook timeouts) and GitHub Actions MongoDB service config.
- Chat history for every session on this assessment lives in `prompts/` as exported by Cursor (not summarised).

### Reflection

AI was fastest at turning the spec into failing tests and a matching API. The parts that still needed human judgement were product texture (naming, visual language) and environment issues (MongoDB not running as a service). I treated generated code as a draft: business rules were checked against the brief, and seat updates were made atomic rather than “read then save”. I would still write the first red tests myself in an interview so the intent is clearly mine.

## How this submission is meant to be judged

- **How, not only what:** layered backend, atomic seat updates, explicit HTTP errors, TDD tests that name the rules.
- **History:** commits move from failing tests to green implementations, then the SPA, then docs.
- **CI:** GitHub Actions runs the suite against MongoDB and builds the frontend.

## License

MIT — assessment work.
