# 🔐 Secure Authentication System

A secure authentication system built with **Node.js, Express.js 5, TypeScript, MongoDB, and JWT**. This application provides user registration, login, protected routes, and secure session management with rotating access and refresh tokens.

The project demonstrates practical implementation of authentication, password hashing, token security, request validation, CSRF protection, and type-safe backend architecture.

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express.js" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Mongoose-880000?style=for-the-badge&logo=mongoose&logoColor=white" alt="Mongoose" />
  <img src="https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white" alt="JWT" />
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

It allows users to register, sign in, access protected resources, refresh expired access tokens, and securely log out.

The application uses a TypeScript-based Express.js backend, MongoDB for data storage, Mongoose for database operations, bcryptjs for password hashing, JWT for authentication, and Zod for request validation.

A lightweight HTML, CSS, and JavaScript frontend is served directly through Express.

## ✨ Features

- **User Registration** – Create accounts with validated user information.
- **User Login** – Authenticate users using email and password.
- **Password Hashing** – Securely hash passwords using bcryptjs.
- **JWT Authentication** – Generate short-lived access tokens.
- **Refresh Token Rotation** – Issue new refresh tokens when existing tokens are used.
- **Token Reuse Detection** – Detect reuse of previously rotated refresh tokens.
- **Protected Routes** – Restrict access to authenticated users.
- **CSRF Protection** – Validate cookie-based authentication requests.
- **Secure Cookies** – Store refresh tokens using HttpOnly cookies.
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
| Authentication | JSON Web Tokens (JWT) |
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
             Services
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
| Frontend | Provides registration, login, and protected page interfaces. |
| Routes | Defines authentication API and page endpoints. |
| Middleware | Handles authentication, CSRF validation, and error handling. |
| Controllers | Processes incoming authentication requests and responses. |
| Models | Defines user data structures using Mongoose. |
| Validators | Validates request data using Zod schemas. |
| Config | Manages environment variables, database connections, and asset paths. |
| Utils | Provides reusable token helpers and application errors. |
| Database | Stores user information and hashed refresh tokens. |

## 📂 Project Structure

```text
secure-authentication/
│
├── src/
│   │
│   ├── config/
│   │   ├── database.ts          # MongoDB connection
│   │   ├── env.ts               # Environment validation
│   │   └── paths.ts             # Asset path configuration
│   │
│   ├── controllers/
│   │   └── auth.controller.ts   # Authentication request handlers
│   │
│   ├── middleware/
│   │   ├── auth.middleware.ts   # JWT authentication
│   │   ├── csrf.middleware.ts   # CSRF protection
│   │   └── error.middleware.ts  # Centralized error handling
│   │
│   ├── models/
│   │   └── user.model.ts        # Mongoose user model
│   │
│   ├── routes/
│   │   ├── auth.routes.ts       # Authentication API routes
│   │   └── page.routes.ts       # Frontend page routes
│   │
│   ├── types/
│   │   ├── auth.types.ts        # Authentication types
│   │   ├── user.types.ts        # User-related types
│   │   └── express.d.ts         # Express type extensions
│   │
│   ├── utils/
│   │   ├── token.util.ts        # JWT and refresh token helpers
│   │   └── app-error.ts         # Application error handling
│   │
│   ├── validators/
│   │   └── auth.validator.ts    # Zod validation schemas
│   │
│   └── server.ts                # Application entry point
│
├── public/
│   ├── css/                     # Frontend stylesheets
│   └── js/                      # Browser JavaScript
│
├── views/
│   ├── signup.html              # Registration page
│   ├── signin.html              # Login page
│   └── dashboard.html           # Protected dashboard
│
├── .env.example                 # Environment variable template
├── .gitignore                   # Git ignored files
├── package.json                 # Dependencies and scripts
├── package-lock.json            # Dependency lock file
├── tsconfig.json                # TypeScript configuration
└── README.md                    # Project documentation
```

## 🚀 Getting Started

Follow these steps to run the project locally.

### Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/)
- [npm](https://www.npmjs.com/)
- [MongoDB](https://www.mongodb.com/) (Local installation or MongoDB Atlas account)
- [Git](https://git-scm.com/)

### 1. Clone the Repository

```bash
git clone https://github.com/surixbox/secure-authentication.git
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

Update the `.env` file with your MongoDB connection string and JWT secrets.

```env
PORT=4000
NODE_ENV=development

DB_URI=your_mongodb_connection_string

JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret

JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

CLIENT_ORIGIN=http://localhost:4000
```

Replace the placeholder values with your actual configuration.

### 5. Start the Development Server

```bash
npm run dev
```

### 6. Access the Application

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
| `JWT_REFRESH_EXPIRES_IN` | No | `7d` | Refresh token and cookie lifetime |
| `CLIENT_ORIGIN` | No | `http://localhost:<PORT>` | Allowed client origins |

**Security Note:**

- Use different, randomly generated JWT secrets of at least 32 characters.
- Never commit the actual `.env` file.
- Keep database credentials and authentication secrets private.
- Ensure `.env` is included in `.gitignore`.

## 📜 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the TypeScript development server with automatic restart. |
| `npm run typecheck` | Performs TypeScript type checking without generating files. |
| `npm run build` | Compiles TypeScript source files into the `dist/` directory. |
| `npm start` | Runs the compiled production application. |

### Production Build

```bash
npm run build
npm start
```

## 🔗 API Documentation

The application exposes authentication endpoints for user registration, login, token refresh, logout, and protected resource access.

**Base URL:**

```text
http://localhost:4000
```

### API Endpoints

| HTTP Method | Endpoint | Description |
|---|---|---|
| `GET` | `/signup` | Displays the registration page |
| `GET` | `/signin` | Displays the login page |
| `GET` | `/login` | Alternative login page route |
| `GET` | `/home` | Protected authenticated home page |
| `POST` | `/signup` | Registers a new user |
| `POST` | `/login` | Authenticates an existing user |
| `POST` | `/refresh` | Rotates the refresh token |
| `POST` | `/logout` | Revokes the refresh token and clears cookies |
| `GET` | `/profile` | Displays the protected profile page or returns profile JSON |
| `GET` | `/dashboard` | Displays the protected dashboard |
| `GET` | `/api/protected` | Example protected API endpoint |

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

### HTTP Methods Explained

- **GET:** Retrieves pages or protected resources.
- **POST:** Creates accounts or performs authentication operations.

Authentication and validation failures return JSON responses with appropriate HTTP status codes and error details.

## 🔄 Authentication Flow

The application implements a JWT-based authentication flow using short-lived access tokens and rotating refresh tokens.

1. **Registration:** The user submits registration details.
2. **Validation:** Zod validates the incoming request data.
3. **Password Hashing:** bcryptjs hashes the password before storage.
4. **Login:** The server verifies the user's credentials.
5. **Access Token:** A short-lived JWT access token is generated and returned in the JSON response.
6. **Refresh Token:** A refresh JWT is stored in an HttpOnly cookie.
7. **Protected Requests:** The client sends the access token using the Bearer authorization scheme.
8. **Token Refresh:** The client requests a new access token when required.
9. **Token Rotation:** The server validates the refresh token, detects reuse, and issues a replacement token.
10. **Logout:** The server revokes the refresh token and clears authentication cookies.

The browser client keeps the access token in memory. Refresh tokens are never returned in JSON responses.

## 🛡️ Security Implementation

The project incorporates multiple security mechanisms to protect authentication workflows.

| Security Mechanism | Implementation |
|---|---|
| Password Security | bcryptjs password hashing |
| Access Authentication | Short-lived JWT access tokens |
| Refresh Authentication | Rotating JWT refresh tokens |
| Token Storage | SHA-256 hashed refresh tokens in MongoDB |
| Cookie Security | HttpOnly refresh token cookies |
| CSRF Protection | CSRF token validation for cookie-based requests |
| Token Reuse Detection | Detects previously rotated refresh tokens |
| Token Revocation | Revokes refresh token during logout |
| Request Validation | Zod schemas |
| CORS | Allowlisted credentialed origins |
| Environment Security | Startup environment validation |

## 🧪 Validation and Testing

The application was verified using an isolated MongoDB test database.

The following functionality was successfully tested:

- TypeScript type checking
- Production build compilation
- Server startup
- Registration and login
- Invalid registration and login requests
- Password hashing and comparison
- JWT access token generation
- Protected API and dashboard access
- CSRF validation
- Refresh token rotation
- Logout and refresh token revocation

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

## Google Sign-In

Google sign-in uses Passport's Google OAuth 2.0 strategy. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env`. For production, set `GOOGLE_CALLBACK_URL` to the public callback URL and add that exact URL to the authorized redirect URIs for the Google OAuth client. The local default is `http://localhost:4000/api/auth/google/callback`.

The `/auth/google` route starts OAuth. Passport protects the callback with a short-lived, MongoDB-backed session state. On success, the app finds or creates the user by verified Google email, sets the app's existing refresh-token and CSRF cookies, then redirects to `/home`. Signup and password login also redirect to `/home`. Google accounts do not need a local password or phone number. Existing local users with the same verified email are linked to that Google account.
