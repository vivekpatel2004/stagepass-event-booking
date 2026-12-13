# StagePass

StagePass is a full-stack event discovery and ticket-booking application with attendee and administrator workflows.

## Features

- Browse, search, filter and paginate upcoming events.
- Register, sign in, reset passwords and manage refresh sessions.
- Book tickets, view booking history and cancel eligible bookings.
- Manage events and review booking metrics with administrator permissions.
- Validate booking limits and seat availability in the API; reserve and restore capacity transactionally.
- Responsive React interface based on the supplied Stitch design reference.

## Stack

React, TypeScript, Vite, Tailwind CSS, Express, Prisma, PostgreSQL, Vitest, Supertest and Playwright.

## Local setup

### Requirements

- Node.js 22.x and npm 10 or later.
- Docker Desktop with Docker Compose, or a local PostgreSQL 16 instance.

### Install and configure

From the project root:

```bash
npm install
docker compose up -d postgres
```

Copy the example environment files:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

In PowerShell, use `Copy-Item` instead of `cp`.

Configure `backend/.env` with a database URL that matches your PostgreSQL server. The Compose service is published on host port `5433`; a local PostgreSQL server may use a different port. Set a private JWT secret and administrator credentials. Configure SMTP to send password-reset emails; without SMTP, development reset links are written to the API console.

Set `VITE_API_URL` in `frontend/.env.local` to `http://localhost:4000/api`. Do not commit environment files or place secrets in `VITE_*` variables.

Apply migrations, seed the administrator and sample events, then start the app:

```bash
npm run db:generate
npm run db:deploy
npm run db:seed
npm run dev
```

The web app is available at `http://localhost:5173`; the API health endpoint is `http://localhost:4000/health`.

## Tests and reports

```bash
npm test
npm run test:coverage
npm run typecheck
npm run build
npx playwright install chromium
npm run test:e2e
```

PostgreSQL integration tests require `TEST_DATABASE_URL` pointing to a dedicated disposable database whose name contains `test`. Set `DATABASE_URL` to that same test database before applying migrations. The integration-test setup rejects other database names and does not fall back to the development `.env`.

Vitest generates HTML and JSON reports and coverage summaries. Playwright generates an HTML report and JSON results; traces and screenshots are retained on failure. See the [test report](docs/test-report/README.md) for the latest saved results and skipped-test details.

GitHub Actions is configured to run migrations, type checks, tests, builds and Playwright on pushes and pull requests. The workflow uploads reports and coverage as artifacts; its configuration does not imply that a remote run has passed.

## Documentation

- [API usage](docs/api.md)
- [Architecture](docs/architecture.md)
- [Test plan](docs/TEST_PLAN.md)
- [Stitch design map](docs/design-map.md)

The supplied Stitch archive and extracted design reference are in `design-reference/`.

## AI use

AI assistance was used during project analysis, implementation, test authoring, debugging and documentation. ChatGPT and GitHub Copilot in VS Code were used as coding assistants; Google Stitch provided the visual design reference. The repository does not include complete AI conversation exports. No generated screenshots or fabricated test results are presented as project evidence.
