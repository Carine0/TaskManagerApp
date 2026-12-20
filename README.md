# Task Manager

A full-stack web app where users create an account, sign in and manage their own personal task list. Each user can add, edit, complete and delete tasks. The backend is a JWT-protected REST API, documented with Swagger and a Postman collection for the frontend team.

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Material UI, Axios, React Router v6
- **Backend:** Node.js, Express, TypeScript
- **Database:** MySQL with the Sequelize ORM
- **Auth:** JSON Web Tokens (JWT), bcryptjs for password hashing
- **Docs and tests:** Swagger UI, Jest, Postman

## Prerequisites

- Node.js 18 or newer
- npm (comes with Node.js)
- MySQL 8 running locally
- Optional: MySQL Workbench (to inspect the database) and Postman (to run the API tests)

## Setup and Run

### 1. Create the database

In MySQL Workbench or the `mysql` shell, run:

```sql
CREATE DATABASE task_manager;
```

### 2. Backend

```bash
cd backend
cp .env.example .env        # on Windows: copy .env.example .env
```

Open `.env` and set:

- `DB_PASS`: your MySQL root password
- `JWT_SECRET`: a long random string. You can generate one with:
  `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

The other values (`PORT`, `DB_NAME`, `DB_USER`, `DB_HOST`) work as they are for a default local MySQL setup.

```bash
npm install
npm run dev
```

The API runs on http://localhost:5000. The `users` and `tasks` tables are created automatically on first start. You should see:

```
Database connected and tables synced
Server running on port 5000
```

### 3. Frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The app runs on http://localhost:5173. Open it, create an account on the Signup page, and sign in.

### 4. Run the unit tests

```bash
cd backend
npm test
```

## API Documentation

- **Swagger UI:** http://localhost:5000/api-docs (the backend must be running). Use the **Authorize** button to paste a token and try the protected endpoints.
- **Postman collection:** `postman/task-manager.postman_collection.json`
  1. In Postman, click **Import** and select the file.
  2. Start the backend.
  3. Open the collection, click **Run**, and run it in order.

  The collection covers every endpoint, including the failure cases (400, 401, 404, 409). It creates a fresh user on every run, saves the JWT automatically after signin, and reuses the created task's id for the update and delete requests. Every request has tests, so a run should be all green. The base URL is a collection variable (`baseUrl`), which can be changed if the backend runs elsewhere.

## Endpoints

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/health` | No | Health check |
| POST | `/api/auth/signup` | No | Create an account (full name, email, password) |
| POST | `/api/auth/signin` | No | Sign in and receive a JWT |
| GET | `/api/tasks` | Yes | List the signed-in user's tasks |
| POST | `/api/tasks` | Yes | Create a task (title required, description optional) |
| PUT | `/api/tasks/:id` | Yes | Update a task's title, description, or completed flag |
| DELETE | `/api/tasks/:id` | Yes | Delete a task |

Protected routes need the header `Authorization: Bearer <token>`.

**Status codes used:** 200 OK, 201 Created, 400 validation error, 401 missing or invalid credentials or token, 404 not found, 409 email already registered, 500 server error. Errors always come back as JSON: `{ "message": "..." }`.

**Password rules:** at least 8 characters, with at least one letter, one number, and one special character.

## Project Structure

```
task-manager/
  README.md
  postman/
    task-manager.postman_collection.json
  backend/
    .env.example
    jest.config.js
    src/
      config/         database connection, Swagger spec
      controllers/    auth and task request handlers
      middleware/     JWT auth, error handling
      models/         Sequelize models (User, Task) and relations
      routes/         auth and task routes
      utils/          validation rules
      server.ts
    tests/            Jest unit tests
  frontend/
    src/
      api/            Axios client
      pages/          Signup, Signin, Dashboard
      types/          shared TypeScript types
      App.tsx         routes
```

## Key Decisions and Rationale

| Decision | Why |
|---|---|
| Express + TypeScript instead of NestJS | Express is lighter and has less boilerplate, which suits a small API. TypeScript gives type safety and matches the frontend language. |
| Sequelize instead of Prisma | I developed on Node 18, and recent Prisma versions need a newer Node. Sequelize works well with MySQL on Node 18. |
| JWT in the `Authorization: Bearer` header, 1-day expiry | JWTs are stateless, so the server needs no session storage, and a separate frontend can send them easily. A one-day expiry limits the damage if a token leaks. |
| Passwords hashed with bcrypt (10 rounds) | Passwords are never stored in plain text, and bcrypt is deliberately slow, which makes brute-forcing harder. |
| Validation on both frontend and backend | The frontend gives immediate feedback to users. The backend repeats the checks because client-side validation can be bypassed. |
| Same error message for wrong email and wrong password | Attackers can't use the error to find out which emails are registered. |
| Task queries are filtered by the user id from the verified token | A user can only see and change their own tasks. The id comes from the token, never from the request body, so it can't be faked. |
| Another user's task returns 404, not 403 | It doesn't reveal that a task with that id exists. |
| One auth middleware applied to the whole task router | Every task route is protected, and a new route can't accidentally be left open. |
| Validation rules in their own module (`utils/validators.ts`) | Pure functions are easy to unit test without a database. |
| Unit tests cover the validators | They hold the core business rules and run fast with no setup. |
| Central error-handling middleware and a JSON 404 handler | Every error has the same JSON shape, so the frontend can handle errors consistently. |
| `sequelize.sync()` creates the tables | It keeps setup to a single command for this project's scope. See limitations. |
| Axios client with a request interceptor | The backend address lives in one place, and the JWT is attached to every request automatically. |
| The frontend logs the user out on a 401 | An expired or invalid token sends the user back to the Signin page instead of leaving a broken page. |
| React Router v6 | v7 requires Node 20 or newer, and v6 works on Node 18. |
| Material UI | Ready-made forms, buttons, and alerts gave a consistent UI without much custom CSS. |
| Postman collection with tests | It works as the API reference for the frontend team and as a repeatable check that all endpoints behave correctly. |

## Known Limitations

- **No database migrations.** `sequelize.sync()` is fine for development, but a production system should use migrations so schema changes are tracked and reversible.
- **Token in `localStorage`.** It is simple, but it can be read by any script on the page if there is an XSS flaw. httpOnly cookies would be safer.
- **No refresh tokens.** After the token expires (one day), the user must sign in again.
- **Missing features:** rate limiting, password reset, email verification, and pagination of tasks.
- **Test coverage is limited.** Only the validation module has unit tests. The controllers and the frontend are covered by the Postman collection and by manual testing, not by automated unit tests.