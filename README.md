# Subscription Control Management System – Backend

Backend REST API for the FSD-29 Subscription Control Management System, built with **Node.js, Express, MongoDB, Mongoose and JWT authentication**.

## Features

- User and admin registration/login
- JWT authentication using an HttpOnly cookie (`token`)
- Role-based access control (`USER` and `ADMIN`)
- Admin management of subscription plans
- User subscription creation, listing and cancellation
- One active subscription per user, enforced by application logic and a MongoDB partial unique index
- Interactive Swagger/OpenAPI documentation

## Tech stack

- Node.js and Express
- MongoDB and Mongoose
- JSON Web Tokens (`jsonwebtoken`)
- bcryptjs password hashing
- cookie-parser and CORS
- Swagger UI and OpenAPI 3

## Project structure

```text
backend/
├── config/
│   └── db.js
├── controller/
│   ├── authController.js
│   ├── planController.js
│   └── subscriptionController.js
├── middleware/
│   ├── authMiddleware.js
│   └── errorMiddleware.js
├── models/
│   ├── Admin.js
│   ├── Plan.js
│   ├── Subscription.js
│   ├── User.js
│   └── constants.js
├── routes/
│   ├── authRoutes.js
│   ├── planRoutes.js
│   └── subscriptionRoutes.js
├── services/
│   ├── authService.js
│   ├── planService.js
│   └── subscriptionService.js
├── index.js
├── swagger.js
├── package.json
└── README.md
```

## Installation and setup

### 1. Clone the repository

```bash
git clone https://github.com/sivaranjini07/subscription-control-management-system-backend.git
cd subscription-control-management-system-backend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Do not commit `.env` or share database credentials/JWT secrets.

### 4. Run the server

```bash
npm run dev
```

Or:

```bash
npm start
```

Base URL: `http://localhost:5000`

Health check: `GET http://localhost:5000/health`

Swagger UI: `http://localhost:5000/api-docs`

For production, replace the example production server URL in `swagger.js` with the actual Render service URL.

## Authentication

Successful user/admin registration and login responses set a JWT in an **HttpOnly cookie** named `token`. The cookie is configured by `routes/authRoutes.js`.

- Browser clients must send credentials (for example, Axios `withCredentials: true`).
- For API tools, Swagger's cookie authentication can use the cookie after a login request when the browser accepts it.
- The middleware also accepts `Authorization: Bearer <JWT>` as an alternative.
- Protected routes return `401` when authentication is missing/invalid and `403` when the authenticated role is not permitted.

Roles:
- `USER`: create/view/cancel own subscriptions.
- `ADMIN`: create/update/deactivate plans and view all subscriptions.

> Security note: the current `/api/auth/admin/register` endpoint is public. For a real production system, restrict admin creation to a trusted provisioning process or an already-authorized administrator.

## API reference – all 14 endpoints

Base path: `http://localhost:5000`

| # | Method | Endpoint | Access | Description |
|---:|---|---|---|---|
| 1 | POST | `/api/auth/user/register` | Public | Register a user |
| 2 | POST | `/api/auth/user/login` | Public | Log in a user |
| 3 | POST | `/api/auth/admin/register` | Public (restrict in production) | Register an admin |
| 4 | POST | `/api/auth/admin/login` | Public | Log in an admin |
| 5 | POST | `/api/auth/logout` | Public | Clear the authentication cookie |
| 6 | GET | `/api/plans` | Public | Get active plans |
| 7 | POST | `/api/plans` | ADMIN | Create a plan |
| 8 | PUT | `/api/plans/:id` | ADMIN | Update a plan |
| 9 | DELETE | `/api/plans/:id` | ADMIN | Deactivate a plan (soft delete) |
| 10 | POST | `/api/subscriptions` | USER | Subscribe to a plan |
| 11 | GET | `/api/subscriptions/my` | USER | Get the logged-in user's subscriptions |
| 12 | PATCH | `/api/subscriptions/:id/cancel` | USER | Cancel an active owned subscription |
| 13 | GET | `/api/subscriptions/admin/all` | ADMIN | Get all subscriptions |
| 14 | GET | `/health` | Public | Check server health |

### Authentication endpoints

#### 1. Register user

`POST /api/auth/user/register`

Request:
```json
{
  "name": "Alex Kumar",
  "email": "alex@example.com",
  "password": "secret123"
}
```

Success: `201 Created`. Creates a user, returns the user details and JWT in the response body, and sets the HttpOnly `token` cookie. Password must be at least 6 characters.

Possible errors: `400` invalid fields, `409` user already exists.

#### 2. User login

`POST /api/auth/user/login`

Request:
```json
{
  "email": "alex@example.com",
  "password": "secret123"
}
```

Success: `200 OK`; sets the JWT cookie and returns user details.

Possible errors: `400` missing email/password, `401` invalid credentials or inactive account.

#### 3. Register admin

`POST /api/auth/admin/register`

Request:
```json
{
  "name": "Admin User",
  "email": "admin@example.com",
  "password": "secret123"
}
```

Success: `201 Created`; sets the JWT cookie and returns admin details.

Possible errors: `400` invalid fields, `409` admin already exists.

**Important:** This route is currently public in the supplied code. Restrict it before production deployment.

#### 4. Admin login

`POST /api/auth/admin/login`

Request:
```json
{
  "email": "admin@example.com",
  "password": "secret123"
}
```

Success: `200 OK`; sets the JWT cookie and returns admin details.

Possible errors: `400` missing email/password, `401` invalid credentials or inactive account.

#### 5. Logout

`POST /api/auth/logout`

No request body required. Clears the `token` cookie and returns `200 OK`.

### Plan endpoints

#### 6. Get active plans

`GET /api/plans`

Public endpoint. Returns active plans sorted by creation date (newest first).

Success: `200 OK`, response includes `success`, `message`, and `plans`.

#### 7. Create plan

`POST /api/plans`

Access: `ADMIN`

Request:
```json
{
  "planName": "Standard Plan",
  "description": "Standard monthly access",
  "price": 550,
  "duration": 30
}
```

Success: `201 Created`.

Possible errors: `400` missing/invalid fields, `401` missing/invalid authentication, `403` non-admin role.

#### 8. Update plan

`PUT /api/plans/:id`

Access: `ADMIN`

Example request:
```json
{
  "planName": "Premium Plan",
  "description": "Updated plan description",
  "price": 750,
  "duration": 30,
  "isActive": true
}
```

Send only the fields to be changed. Success: `200 OK`.

Possible errors: `400` invalid ID or update data, `401` unauthenticated, `403` non-admin, `404` plan not found.

#### 9. Deactivate plan

`DELETE /api/plans/:id`

Access: `ADMIN`

No request body required. This is a **soft delete**: it sets `isActive` to `false`; it does not remove the document from MongoDB.

Success: `200 OK`.

Possible errors: `401` unauthenticated, `403` non-admin, `404` plan not found.

### Subscription endpoints

#### 10. Create subscription

`POST /api/subscriptions`

Access: `USER`

Request:
```json
{
  "planId": "65f123456789abcdef123456"
}
```

Replace the example with an existing active plan's MongoDB `_id`.

Success: `201 Created`. The subscription start date is set to the current time and end date is calculated using the plan duration.

Possible errors: `400` missing/invalid plan ID, `401` unauthenticated, `403` non-user role, `404` plan not found/inactive, `409` user already has an active subscription.

#### 11. Get my subscriptions

`GET /api/subscriptions/my`

Access: `USER`

Returns subscriptions belonging to the authenticated user, with plan details populated and newest subscriptions first.

Success: `200 OK`.

Possible errors: `401` unauthenticated, `403` non-user role.

#### 12. Cancel subscription

`PATCH /api/subscriptions/:id/cancel`

Access: `USER`

No request body required. Replace `:id` with the subscription's MongoDB `_id`.

Success: `200 OK`; changes status to `CANCELLED`.

Possible errors: `400` subscription is not active or has expired, `401` unauthenticated, `403` non-user role, `404` subscription not found or not owned by the user.

#### 13. Get all subscriptions (admin)

`GET /api/subscriptions/admin/all`

Access: `ADMIN`

Returns all subscriptions with user name/email and plan name/price/duration populated.

Success: `200 OK`.

Possible errors: `401` unauthenticated, `403` non-admin role.

### Health endpoint

#### 14. Health check

`GET /health`

Public endpoint. Returns `200 OK` with a message confirming that the server is running. This endpoint does not by itself verify every downstream dependency.

## Data models overview

- **User:** name, email, hashed password, role (`USER`), active status, timestamps.
- **Admin:** name, email, hashed password, role (`ADMIN`), active status, timestamps.
- **Plan:** plan name, description, price, duration (days), active status, creator admin reference, timestamps.
- **Subscription:** user reference, plan reference, start date, end date, status (`ACTIVE`, `CANCELLED`, `EXPIRED`), timestamps.

The Subscription model defines a partial unique index on `userId` for documents with `status: "ACTIVE"` so a user cannot have more than one active subscription.

## Swagger / OpenAPI documentation

After starting the backend, open:

```text
http://localhost:5000/api-docs
```

The Swagger UI provides the endpoint list, request schemas, authentication information, and a way to send test requests.

The OpenAPI definition is generated from:
- `swagger.js` – OpenAPI metadata, server URLs, security schemes and shared schemas.
- JSDoc annotations in `index.js` and `routes/` – endpoint documentation.

## Notes

- The endpoint list above reflects the 14 routes present in this project.
- Error responses can vary according to the shared error middleware and the specific validation path.
- For cross-origin production deployments, configure the exact frontend origin in `CLIENT_URL`, use HTTPS, and configure cookie attributes consistently with the frontend/backend origins. Review CSRF protections before production use.
