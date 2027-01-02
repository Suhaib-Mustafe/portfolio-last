# Suhaib.tech Backend

The backend is an isolated Express/Mongoose foundation for the existing portfolio frontend. It provides configuration, database models, health/readiness APIs, contact submission, email notification preparation, security middleware, tests, and optional seed tooling. Admin features are intentionally not implemented.

## Stack

- Node.js ES modules
- Express.js
- MongoDB and Mongoose
- Zod environment validation
- Helmet, CORS, Morgan, express-rate-limit
- Node.js test runner and Supertest
- Nodemon

## Installation

From the repository root:

```powers
cd server
npm install
```

Copy `server/.env.example` to `server/.env` and configure the local or Atlas MongoDB URI.

## Environment

| Variable | Purpose | Default/example |
|---|---|---|
| `NODE_ENV` | `development`, `test`, or `production` | `development` |
| `PORT` | HTTP port | `5000` |
| `MONGODB_URI` | MongoDB connection URI | `mongodb://127.0.0.1:27017/suhaib_portfolio` |
| `CLIENT_URL` | Primary frontend URL | `http://localhost:5173` |
| `ALLOWED_ORIGINS` | Comma-separated CORS allowlist | `http://localhost:5173,http://127.0.0.1:5173` |
| `LOG_LEVEL` | Logging level | `info` |

Never commit `.env` or place database credentials in frontend `VITE_*` variables.

## MongoDB Local

Install and run a local MongoDB instance if available, then use:

```text
MONGODB_URI=mongodb://127.0.0.1:27017/suhaib_portfolio
```

The server does not treat a database connection failure as success.

## MongoDB Atlas

Create an Atlas database user and network access entry. Set `MONGODB_URI` to the Atlas connection URI and ensure the database name is `suhaib_portfolio`:

```text
mongodb+srv://<username>:<password>@<cluster>/suhaib_portfolio
```

Do not place credentials in source files or documentation.

## Commands

```powers
npm run dev
npm start
npm test
npm run lint
npm run seed
```

`npm run seed` requires a live MongoDB connection and is explicit-only. It uses insert-on-absence operations and does not delete or replace existing records.

## API

- `GET /api/health` - liveness response and ISO timestamp.
- `GET /api/ready` - database readiness; `200` when connected and `503` otherwise.
- `POST /api/auth/login` - owner login.
- `POST /api/auth/logout`, `POST /api/auth/refresh`, `GET /api/auth/me`.
- `/api/admin/*` - protected administration APIs.
- `/api/public/*` - published read-only content APIs.

Unknown routes return JSON `404` responses.

## Models

- `Profile` - primary portfolio identity and public links.
- `Project` - project details, media, technologies, status, visual type, and publication.
- `Skill` - categorized skills and display order.
- `Service` - offered services.
- `Education` - education and planned studies.
- `Experience` - employment history.
- `Certificate` - credentials; unconfirmed records are forced unpublished.
- `Message` - future contact records; no public management routes exist.

## Security

The app uses Helmet, an explicit CORS origin allowlist, 100 KB JSON bodies, request IDs, rate limiting, Zod environment validation, and centralized JSON error handling. Internal details are suppressed in production responses.

## Troubleshooting

- `ECONNREFUSED` or server startup failure: verify MongoDB is running or confirm `MONGODB_URI`.
- CORS `403`: add the exact frontend origin to `ALLOWED_ORIGINS`.
- Port conflict: change `PORT`.
- Validation error: inspect `server/.env.example` and required environment fields.
