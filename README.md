# authentication-express

Email and password authentication with Express 5, TypeScript, MongoDB, Mongoose, bcryptjs, Zod, and rotating JWT access and refresh tokens. The project includes a small HTML/CSS/JavaScript client served by Express.

## Features

- Registration and login with request validation and bcryptjs password hashing
- Short lived access JWTs and rotating refresh JWTs in an HttpOnly cookie
- SHA-256 hashed refresh tokens stored in MongoDB, with reuse detection
- Protected API and HTML routes, logout, and CSRF checks for cookie based requests
- Environment validation at startup and allowlisted credentialed CORS

## Technology

Node.js with ES modules, TypeScript, Express 5, Mongoose, MongoDB, Zod, jsonwebtoken, bcryptjs, and vanilla browser JavaScript.

## Structure

```text
authentication-express/
├── src/
│   ├── config/       # environment, database, and asset paths
│   ├── controllers/  # authentication request handlers
│   ├── middleware/   # authentication, CSRF, and error handling
│   ├── models/       # Mongoose user model
│   ├── routes/       # page and API routes
│   ├── types/        # API, user, and Express request types
│   ├── utils/        # token helpers and application errors
│   ├── validators/   # Zod request schemas
│   └── server.ts     # app setup and server lifecycle
├── public/           # browser JavaScript and CSS
├── views/            # HTML pages
├── .env.example
├── package.json
└── tsconfig.json
```

## Setup

Requirements: Node.js compatible with the configured TypeScript target and a reachable MongoDB instance.

```powershell
npm install
Copy-Item .env.example .env
```

Set `DB_URI`, `JWT_ACCESS_SECRET`, and `JWT_REFRESH_SECRET` in `.env`. Use different random secrets of at least 32 characters. Do not commit `.env`.

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `PORT` | No | `4000` | HTTP port |
| `NODE_ENV` | No | `development` | Enables secure cookies in production |
| `DB_URI` | Yes | — | MongoDB connection string |
| `JWT_ACCESS_SECRET` | Yes | — | Access token signing secret |
| `JWT_REFRESH_SECRET` | Yes | — | Refresh token signing secret; must differ from access secret |
| `JWT_ACCESS_EXPIRES_IN` | No | `15m` | Access token lifetime (`s`, `m`, `h`, or `d`) |
| `JWT_REFRESH_EXPIRES_IN` | No | `7d` | Refresh token and cookie lifetime |
| `CLIENT_ORIGIN` | No | `http://localhost:<PORT>` | Comma separated allowed client origins |

## Commands

```powershell
npm run dev       # run TypeScript with automatic restart
npm run typecheck # type check without emitting files
npm run build     # compile src/ into dist/
npm start         # run the compiled production server
```

## Pages and API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/signup` | Registration page |
| GET | `/signin`, `/login` | Sign in page |
| POST | `/signup` | Create account and issue tokens |
| POST | `/login` | Verify credentials and issue tokens |
| POST | `/refresh` | Rotate refresh token and issue access token (CSRF protected) |
| POST | `/logout` | Revoke refresh token and clear cookies (CSRF protected) |
| GET | `/profile` | Profile page in browser; profile JSON with a Bearer access token |
| GET | `/dashboard` | Protected dashboard page |
| GET | `/api/protected` | Example protected API route |

Registration accepts `name`, `email`, `password`, `phone`, and optional `age`. Login accepts `email` and `password`. API validation and authentication failures return JSON with an HTTP status and error details.

## Authentication flow

Signup or login returns a short lived access token in JSON and sets an HttpOnly refresh token cookie plus a readable CSRF cookie. The browser client keeps the access token in memory and sends it as a Bearer token for protected API calls. When needed, it posts to `/refresh` with the CSRF header; the server validates and rotates the refresh token. Logout revokes the stored refresh token hash and clears the cookies. Refresh tokens are never returned in JSON.

No automated test suite is configured.
