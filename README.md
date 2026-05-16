# Event Management API

A class-based Node.js + Express in-memory event management API using a singleton database, JWT authentication, bcrypt password hashing, and layered architecture.

## Features

- User registration and login
- Organizer and attendee roles
- JWT-based authentication
- In-memory singleton database
- Event CRUD for organizers
- Event registration for attendees
- Async email notification simulation
- Class-based models, services, controllers, and route wiring

## Project Structure

```bash
src/
  app.js
  container/
  controllers/
  core/
  middlewares/
  models/
  routes/
  services/
  utils/
server.js
```

## Install

```bash
npm install
cp .env.example .env
npm run dev
```

## Setup & Run

- Prerequisites: Node.js (v16+ recommended) and npm.
- Install dependencies:

```bash
npm install
```

- Create environment variables. If you have a `.env.example`, copy it:

```bash
cp .env.example .env
```

- Minimal `.env` example:

```
PORT=3000
JWT_SECRET=changeme
JWT_EXPIRES_IN=1d
BCRYPT_SALT_ROUNDS=10
```

- Start in development (auto-reloads):

```bash
npm run dev
```

- Start in production:

```bash
npm start
```

## API Endpoints
## API Endpoints

All responses use the envelope:

```json
{
  "success": true | false,
  "message": "...",
  "data": ...,
  "errors": ...
}
```

### Auth

- POST `/api/v1/register` — Register a new user
  - Body (application/json):
    ```json
    {
      "name": "Mohamed",
      "email": "mohamed@example.com",
      "password": "123456",
      "role": "organizer" // or "attendee"
    }
    ```
  - Success (201):
    ```json
    {
      "success": true,
      "message": "User registered successfully",
      "data": {
        "user": {"id":"...","name":"Mohamed","email":"mohamed@example.com","role":"organizer","createdAt":"...","updatedAt":null},
        "token": "<jwt-token>"
      }
    }
    ```

- POST `/api/v1/login` — Authenticate and receive a token
  - Body (application/json):
    ```json
    { "email": "mohamed@example.com", "password": "123456" }
    ```
  - Success (200): same shape as register (user + token)

- GET `/api/v1/profile` — Get the current user profile
  - Auth: `Authorization: Bearer <token>`
  - Success (200):
    ```json
    {
      "success": true,
      "message": "Profile fetched successfully",
      "data": {"id":"...","name":"...","email":"...","role":"...","createdAt":"...","updatedAt":null}
    }
    ```

### Events

Event object shape (returned in `data`):

```json
{
  "id":"...",
  "title":"...",
  "description":"...",
  "date":"YYYY-MM-DD",
  "time":"HH:MM",
  "organizerId":"...",
  "participants":["userId1","userId2"],
  "createdAt":"...",
  "updatedAt":null
}
```

- GET `/api/v1/events` — List events
  - Success (200):
    ```json
    { "success": true, "message": "Events fetched successfully", "data": [ /* event objects */ ] }
    ```

- GET `/api/v1/events/:id` — Get single event
  - Success (200): event object

- POST `/api/v1/events` — Create event (organizer only)
  - Auth: `Bearer <token>` (organizer role required)
  - Body (application/json):
    ```json
    { "title":"Node Meetup","description":"...","date":"2026-05-20","time":"18:30" }
    ```
  - Success (201): created event object

- PUT `/api/v1/events/:id` — Update event (organizer & owner only)
  - Auth: `Bearer <token>` (organizer role & must be owner)
  - Body: partial event fields to update (any of `title`, `description`, `date`, `time`, `participants`)
  - Success (200): updated event object

- DELETE `/api/v1/events/:id` — Delete event (organizer & owner only)
  - Auth: `Bearer <token>`
  - Success (200):
    ```json
    { "success": true, "message": "Event deleted successfully", "data": null }
    ```

- POST `/api/v1/events/:id/register` — Register current user as participant (attendee only)
  - Auth: `Bearer <token>` (attendee role required)
  - Success (200): updated event object (with new participant added)

### Error responses

Errors return the envelope with `success: false` and `errors` where applicable. Example:

```json
{
  "success": false,
  "message": "Invalid credentials",
  "errors": null
}
```

---

See the source controllers in [src/controllers](src/controllers) and route wiring in [src/routes](src/routes) for implementation details.

---

## Testing the API (quick smoke tests)

This project includes `jest` and `supertest` as dev-dependencies. If you have tests, run:

```bash
npm run test
```

For the coverage

```bash
npm run test:coverage
```

Simple manual checks using `curl` (assumes server running on `http://localhost:3000`):

- Register a user:

```bash
curl -i -X POST http://localhost:3000/api/v1/register \
  -H 'Content-Type: application/json' \
  -d '{"name":"Tester","email":"tester@example.com","password":"pass123","role":"organizer"}'
```

- Login to get a token:

```bash
curl -s -X POST http://localhost:3000/api/v1/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"tester@example.com","password":"pass123"}'
```

If you have `jq` installed you can extract the token into a shell variable:

```bash
TOKEN=$(curl -s -X POST http://localhost:3000/api/v1/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"tester@example.com","password":"pass123"}' | jq -r '.data.token')
```

- Use the token to call a protected endpoint (profile):

```bash
curl -i http://localhost:3000/api/v1/profile -H "Authorization: Bearer $TOKEN"
```

If you prefer automated tests, add tests under `__tests__` using `supertest` and run `npm test`.

