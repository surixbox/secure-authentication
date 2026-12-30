
# 🔐 Secure Authentication System

A secure authentication application built with **Node.js, Express.js 5, TypeScript, MongoDB, and JWT**. It supports traditional email/password authentication and **Google Sign-In using OAuth 2.0**, along with protected routes, refresh token rotation, and secure session management.

This project demonstrates practical implementation of authentication, password security, OAuth integration, request validation, CSRF protection, and type-safe backend architecture.

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express.js" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Mongoose-880000?style=for-the-badge&logo=mongoose&logoColor=white" alt="Mongoose" />
  <img src="https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white" alt="JWT" />
  <img src="https://img.shields.io/badge/Passport.js-34E27A?style=for-the-badge&logo=passport&logoColor=black" alt="Passport.js" />
  <img src="https://img.shields.io/badge/Zod-3E67B1?style=for-the-badge&logo=zod&logoColor=white" alt="Zod" />
</p>

---

## 📑 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Technology Stack](#-technology-stack)
- [Project Architecture](#-project-architecture)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Configuration](#-environment-configuration)
- [Available Scripts](#-available-scripts)
- [API Documentation](#-api-documentation)
- [Authentication Flow](#-authentication-flow)
- [Security Implementation](#-security-implementation)
- [Validation and Testing](#-validation-and-testing)
- [Author](#-author)

---

## 📌 Overview

**Secure Authentication System** is a web-based authentication application designed to provide secure user identity verification and session management.

Users can register, sign in using email and password or Google, access protected resources, refresh expired access tokens, and securely log out.

The application uses a TypeScript-based Express.js backend, MongoDB for data storage, Mongoose for database operations, bcryptjs for password hashing, JWT for authentication, Passport.js for Google OAuth 2.0, and Zod for request validation.

A lightweight HTML, CSS, and JavaScript frontend is served directly through Express.

## ✨ Features

- **User Registration** – Create accounts with validated user information.
- **User Login** – Authenticate users using email and password.
- **Google Sign-In** – Authenticate users through Google OAuth 2.0 using Passport.js.
- **Google Account Linking** – Link existing accounts using matching verified Google email addresses.
- **Password Hashing** – Securely hash passwords using bcryptjs.
- **JWT Authentication** – Generate short-lived access tokens.
- **Refresh Token Rotation** – Issue new refresh tokens and detect reuse of rotated tokens.
- **Protected Routes** – Restrict access to authenticated users.
- **Secure Cookies** – Store refresh tokens using HttpOnly cookies.
- **CSRF Protection** – Validate cookie-based authentication requests.
- **Token Revocation** – Revoke refresh tokens during logout.
- **Request Validation** – Validate incoming requests using Zod.
- **Environment Validation** – Validate required environment variables at startup.
- **Credentialed CORS** – Allow requests from configured client origins.
- **Type Safety** – Implement a strongly typed backend using TypeScript.

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Runtime | Node.js |
| Backend | Express.js 5, TypeScript |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JWT, Passport.js, Google OAuth 2.0 |
| Password Security | bcryptjs |
| Validation | Zod |
| Frontend | HTML5, CSS3, JavaScript |
| Development Tools | npm, Git, GitHub |

## 🏗️ Project Architecture

The application follows a modular backend architecture that separates configuration, controllers, middleware, models, routes, utilities, and validation schemas.

```text
                 Client (Browser)
                        |
                        v
                Frontend Interface
                 HTML / CSS / JS
                        |
                        v
                 Express Server
                        |
                        v
                    API Routes
                        |
                        v
                   Middleware
                  /          \
                 v            v
           Controllers    Validation
                 |
                 v
           Authentication
            /           \
           v             v
      Local Login    Google OAuth
           |             |
           v             v
        JWT Tokens   Passport.js
           \             /
            \           /
                 |
                 v
              Mongoose
                 |
                 v
               MongoDB
```

### Architecture Components

| Component | Responsibility |
|---|---|
| Frontend | Provides registration, login, home, and protected page interfaces. |
| Routes | Defines authentication API, page, and OAuth endpoints. |
| Middleware | Handles authentication, CSRF validation, and request processing. |
| Controllers | Processes authentication requests and responses. |
| Models | Defines user data structures using Mongoose. |
| Validators | Validates request data using Zod schemas. |
| Config | Manages environment variables, OAuth strategy, and application paths. |
| Utils | Provides reusable token helpers. |
| Database | Stores user information and hashed refresh tokens. |

## 📂 Project Structure

```text
authentication-express/
│
├── src/
│   │
│   ├── config/
│   │   ├── env.ts                 # Environment validation
│   │   ├── passport.ts            # Google OAuth strategy
│   │   └── paths.ts               # Application path configuration
│   │
│   ├── controllers/
│   │   └── auth.controller.ts     # Authentication request handlers
│   │
│   ├── middleware/
│   │   ├── auth.middleware.ts     # Authentication and protected pages
│   │   └── csrf.middleware.ts     # CSRF protection
│   │
│   ├── models/
│   │   └── user.model.ts          # Mongoose user model
│   │
│   ├── routes/
│   │   └── auth.routes.ts         # Authentication and page routes
│   │
│   ├── types/
│   │   ├── auth.types.ts          # Authentication types
│   │   ├── express.d.ts           # Express type extensions
│   │   └── user.types.ts          # User-related types
│   │
│   ├── utils/
│   │   └── token.ts               # JWT and token utilities
│   │
│   ├── validators/
│   │   └── auth.validator.ts      # Zod validation schemas
│   │
│   └── server.ts                  # Application entry point
│
├── public/
│   ├── css/
│   │   ├── auth.css               # Authentication page styles
│   │   └── home.css               # Home page styles
│   │
│   └── js/
│       └── home.js                # Home page interactions
│
├── views/
│   ├── home.html                  # Authenticated home page
│   ├── signin.html                # Login page
│   ├── signup.html                # Registration page
│   ├── profile.html               # Protected profile page
│   └── dashboard.html             # Protected dashboard
│
├── .env.example                   # Environment variable template
├── .gitignore
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

## 🚀 Getting Started

Follow these steps to run the project locally.

### Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/)
- [npm](https://www.npmjs.com/)
- [MongoDB](https://www.mongodb.com/) (Local installation or MongoDB Atlas)
- [Git](https://git-scm.com/)
- Google Cloud account (required for Google Sign-In)

### 1. Clone the Repository

```bash
git clone https://github.com/surixbox/secure-authentication.git
```

To clone the Google OAuth implementation branch directly:

```bash
git clone -b feature/google-auth https://github.com/surixbox/secure-authentication.git
```

### 2. Navigate to the Project Directory

```bash
cd secure-authentication
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root directory:

```powershell
Copy-Item .env.example .env
```

Update the `.env` file with your MongoDB connection string, JWT secrets, and Google OAuth credentials.

### 5. Configure Google OAuth

1. Open [Google Cloud Console](https://console.cloud.google.com/).
2. Create or select a Google Cloud project.
3. Configure the OAuth consent screen.
4. Create an OAuth 2.0 Client ID for a Web application.
5. Add the following URL under **Authorized redirect URIs**:

   `http://localhost:4000/api/auth/google/callback`

6. Copy the Google Client ID and Client Secret into your `.env` file.

For production, configure the public callback URL and register the exact same URL in Google Cloud Console.

### 6. Start the Development Server

```bash
npm run dev
```

### 7. Access the Application

Open your browser and navigate to:

```text
http://localhost:4000/signup
```

## ⚙️ Environment Configuration

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | No | `4000` | Port number for the Express server |
| `NODE_ENV` | No | `development` | Application environment |
| `DB_URI` | Yes | — | MongoDB connection string |
| `JWT_ACCESS_SECRET` | Yes | — | Access token signing secret |
| `JWT_REFRESH_SECRET` | Yes | — | Refresh token signing secret |
| `JWT_ACCESS_EXPIRES_IN` | No | `15m` | Access token expiration time |
| `JWT_REFRESH_EXPIRES_IN` | No | `7d` | Refresh token lifetime |
| `CLIENT_ORIGIN` | No | `http://localhost:4000` | Allowed client origin |
| `GOOGLE_CLIENT_ID` | For Google Sign-In | — | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | For Google Sign-In | — | Google OAuth client secret |
| `GOOGLE_CALLBACK_URL` | For Google Sign-In | Local callback URL | Google OAuth callback URL |

Example environment configuration:

```env
PORT=4000
NODE_ENV=development

DB_URI=your_mongodb_connection_string

JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret

JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

CLIENT_ORIGIN=http://localhost:4000

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=http://localhost:4000/api/auth/google/callback
```

**Security Notes:**

- Use different, randomly generated JWT secrets of at least 32 characters.
- Never commit the actual `.env` file.
- Keep database credentials and Google OAuth secrets private.
- Ensure `.env` is included in `.gitignore`.
- Use HTTPS in production.

## 📜 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the TypeScript development server with automatic restart. |
| `npm run typecheck` | Performs TypeScript type checking. |
| `npm run build` | Compiles TypeScript source files into the `dist/` directory. |
| `npm start` | Runs the compiled production application. |

### Production Build

```bash
npm run build
npm start
```

## 🔗 API Documentation

The application exposes authentication endpoints for registration, login, token refresh, logout, Google OAuth, and protected resources.

**Base URL:**

```text
http://localhost:4000
```

### Application Routes

| HTTP Method | Endpoint | Description |
|---|---|---|
| `GET` | `/signup` | Displays the registration page |
| `GET` | `/signin` | Displays the login page |
| `GET` | `/login` | Alternative login page route |
| `GET` | `/home` | Protected authenticated home page |
| `GET` | `/profile` | Protected profile page or profile response |
| `GET` | `/dashboard` | Protected dashboard |

### Authentication API Routes

| HTTP Method | Endpoint | Description |
|---|---|---|
| `POST` | `/signup` | Registers a new user |
| `POST` | `/login` | Authenticates an existing user |
| `POST` | `/refresh` | Rotates the refresh token |
| `POST` | `/logout` | Revokes refresh token and clears cookies |
| `GET` | `/api/protected` | Example protected API endpoint |

### Google OAuth Routes

| HTTP Method | Endpoint | Description |
|---|---|---|
| `GET` | `/auth/google` | Starts Google OAuth authentication |
| `GET` | `/api/auth/google/callback` | Handles Google's OAuth callback |

### Registration Fields

| Field | Description |
|---|---|
| `name` | User's name |
| `email` | User's email address |
| `password` | User's password |
| `phone` | User's phone number |
| `age` | Optional age value |

### Login Fields

| Field | Description |
|---|---|
| `email` | Registered email address |
| `password` | Account password |

## 🔄 Authentication Flow

### Email and Password Authentication

1. The user submits registration or login details.
2. Zod validates the incoming request data.
3. bcryptjs hashes passwords during registration and verifies passwords during login.
4. The server generates a short-lived JWT access token and a refresh token.
5. The access token is returned in the JSON response.
6. The refresh token is stored in an HttpOnly cookie.
7. The browser uses the access token for protected API requests.
8. The refresh endpoint validates and rotates refresh tokens when required.
9. Logout revokes the refresh token and clears authentication cookies.

The browser client keeps the access token in memory. Refresh tokens are never returned in JSON responses.

### Google OAuth Authentication

1. The user selects **Sign in with Google**.
2. The application starts the OAuth flow through `/auth/google`.
3. Passport.js redirects the user to Google's authentication page.
4. Google authenticates the user and redirects back to the configured callback URL.
5. Passport validates the OAuth response and state.
6. The application identifies the user using the verified Google email.
7. An existing account is linked when appropriate, or a new Google account is created.
8. The application issues its existing access and refresh tokens.
9. Authentication cookies are set and the user is redirected to `/home`.

Google accounts do not require a local password or phone number. Existing local users with the same verified email can be linked to their Google account.

## 🛡️ Security Implementation

| Security Mechanism | Implementation |
|---|---|
| Password Security | bcryptjs password hashing |
| Access Authentication | Short-lived JWT access tokens |
| Refresh Authentication | Rotating JWT refresh tokens |
| Token Storage | SHA-256 hashed refresh tokens in MongoDB |
| Cookie Security | HttpOnly refresh token cookies |
| CSRF Protection | CSRF token validation for cookie-based requests |
| OAuth Protection | Passport.js OAuth state validation |
| Token Reuse Detection | Detects reuse of previously rotated refresh tokens |
| Token Revocation | Revokes refresh tokens during logout |
| Request Validation | Zod validation schemas |
| CORS | Configured credentialed origin allowlist |
| Environment Security | Startup environment validation |

## 🧪 Validation and Testing

The project includes TypeScript type checking and production build commands.

The authentication workflows have been verified during development, including:

- User registration and login
- Google OAuth sign-in
- Password hashing and comparison
- JWT access token generation
- Protected API and page access
- CSRF validation
- Refresh token rotation
- Logout and refresh token revocation
- Google account linking

Run the available validation commands:

```bash
npm run typecheck
npm run build
```

**Note:** An automated test suite is not currently configured.

## 👨‍💻 Author

**SURYAKIRAN U**

B.E. Computer Science and Engineering Graduate

- GitHub: [@surixbox](https://github.com/surixbox)

---

<p align="center">
  <strong>Built with ❤️ using Node.js, Express.js, TypeScript, and MongoDB.</strong>
</p>

<p align="center">
  ⭐ If you find this project useful, consider giving it a star!
</p>
