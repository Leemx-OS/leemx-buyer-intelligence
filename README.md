# LEEMX Buyer Intelligence

[![Test](https://github.com/Leemx-OS/leemx-buyer-intelligence/actions/workflows/ci.yml/badge.svg)](https://github.com/Leemx-OS/leemx-buyer-intelligence/actions/workflows/ci.yml)

A local-first lead qualification and follow-up workspace built as an independent LEEMX Studio engineering project. It addresses a real operational problem: identifying high-fit buyers without wasting time on anonymous, closed or ineligible opportunities. It is not a customer case study and contains no real prospect information by default.

## Run locally

Requires Node.js 22.13+ (uses built-in SQLite and experimental TypeScript type stripping). No npm dependencies, external accounts or API keys are required.

```sh
npm test
npm start
```

Open http://127.0.0.1:8787 in a browser. PORT and DB_PATH can be configured as environment variables. The SQLite file is created on first use and ignored by Git.

## Features

- Evidence-backed qualification with weighted scores and hard gates for current need, decision maker, technical fit, contact verification and remote eligibility.
- Persistent SQLite lead records, normalized email uniqueness, lifecycle transitions and an activity log exposed in the interface.
- Manual contact recording; four-day then seven-day follow-up intervals, maximum three recorded attempts, and immediate suppression when a contact opts out or delivery fails.
- Search, due-only filter, pipeline overview, CSV export with formula-injection mitigation.
- JSON HTTP API; parameterized SQL, transaction-protected state transitions and input validation.
- Automated regression tests and a GitHub Actions test workflow.

## Architecture

```
Browser (HTML/CSS/JS) -> local Node HTTP API -> domain rules -> SQLite
                                               |-> activity history
                                               |-> suppression registry
```

src/domain.ts contains qualification and transition rules, src/store.ts owns persistence, src/server.ts exposes HTTP routes, and public/ implements the dashboard. Tests use isolated in-memory SQLite databases.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | /api/leads | List prospects |
| POST | /api/leads | Validate and create prospect |
| GET | /api/stats | Pipeline counts |
| GET | /api/due | Follow-ups due |
| POST | /api/leads/:id/stage | Record stage transition |
| GET | /api/leads/:id/events | Activity history |
| POST | /api/suppress | Permanently suppress email |
| GET | /api/export | Export CSV |

## Security and scope

This is a local single-user application with a loopback-only HTTP server, not a production multi-tenant SaaS. Do not expose the port to the public internet. Authentication, authorization, HTTPS, encrypted backups, audit retention, secure deployment and privacy controls would be necessary for a hosted version. The application does not scrape, verify inbox deliverability, send email, message WhatsApp, or automatically contact anyone. Qualification signals are supplied by the operator and must be independently verified. Budgets are stated prospect budgets, not actual revenue. Suppression is permanent within the local database. Do not commit any real lead data or exports to GitHub. The current version does not support editing qualification fields, importing CSV, or multi-user accounts.

## Development provenance

Independent, AI-assisted development project. No proprietary client code or fabricated client results. Review and run the source before presenting it to prospective employers.
