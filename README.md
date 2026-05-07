# BoardEase API

A backend REST API for **BoardEase** — a boarding house management system.

Built with **Express.js**, **MongoDB (Mongoose)**, and **JWT authentication**.

---

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB + Mongoose
- **Auth**: JWT (Access Token 15min + Refresh Token 7days)
- **Email**: Nodemailer (Gmail SMTP)
- **Validation**: express-validator

---

## Project Structure

```
boardease-api/
├── src/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── boardinghouse.controller.js
│   │   ├── complaint.controller.js
│   │   ├── payment.controller.js
│   │   └── dashboard.controller.js
│   ├── middleware/
│   │   ├── auth.js          # protect + restrictTo
│   │   └── validate.js
│   ├── models/
│   │   ├── User.js
│   │   ├── BoardingHouse.js
│   │   ├── Complaint.js
│   │   └── Payment.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── boardinghouse.routes.js
│   │   ├── complaint.routes.js
│   │   ├── payment.routes.js
│   │   └── dashboard.routes.js
│   ├── utils/
│   │   ├── email.js
│   │   └── jwt.js
│   └── index.js
├── .env.example
├── .gitignore
└── package.json
```

---

## Setup

### 1. Clone and install

```bash
git clone <your-repo-url>
cd boardease-api
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env` with your values:

```env
PORT=3000
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/boardease

JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password
EMAIL_FROM="BoardEase <your_email@gmail.com>"

CLIENT_URL=http://localhost:3000
```

> **Gmail**: Enable 2-Step Verification → Generate an App Password → use that as `EMAIL_PASS`

### 3. Run

```bash
npm run dev   # development (nodemon)
npm start     # production
```

---

## User Roles

| Role | Description |
|------|-------------|
| `tenant` | Boarder — joins a house, pays rent, submits complaints |
| `owner` | Landlord — creates a house, manages tenants, approves payments |

---

## System Flows

**Owner flow:**
Register → Verify Email → Login → Create Boarding House → Share Join Code → Manage Tenants / Payments / Complaints

**Tenant flow:**
Register → Verify Email → Login → Join Boarding House (via code) → Pay Rent → Submit Complaints → View History

---

## API Endpoints

### Auth — `/api/auth`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/signup` | ❌ | Register (name, email, password, role) |
| GET | `/api/auth/verify-email/:token` | ❌ | Verify email from link |
| POST | `/api/auth/login` | ❌ | Login, returns access + refresh token |
| POST | `/api/auth/refresh-token` | ❌ | Get new access token |
| GET | `/api/auth/me` | ✅ | Get current user profile |
| POST | `/api/auth/logout` | ✅ | Logout, clears refresh token |

---

### Boarding House — `/api/boarding-house`

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| POST | `/api/boarding-house` | owner | Create a boarding house |
| GET | `/api/boarding-house/mine` | owner | Get my boarding house info + join code |
| GET | `/api/boarding-house/tenants` | owner | Get all tenants in my house |
| PATCH | `/api/boarding-house/tenants/assign-room` | owner | Assign room to a tenant |
| POST | `/api/boarding-house/join` | tenant | Join a boarding house via join code |

---

### Complaints — `/api/complaints`

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| POST | `/api/complaints` | tenant | Submit a complaint |
| GET | `/api/complaints/my` | tenant | Get all my complaints |
| GET | `/api/complaints/my/:id` | tenant | Get a single complaint |
| PATCH | `/api/complaints/my/:id` | tenant | Update complaint (pending only) |
| DELETE | `/api/complaints/my/:id` | tenant | Delete a complaint |
| GET | `/api/complaints/house` | owner | Get all complaints in my house |
| PATCH | `/api/complaints/house/:id/resolve` | owner | Mark complaint as resolved |

---

### Payments — `/api/payments`

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| POST | `/api/payments` | tenant | Submit a payment (online or manual) |
| GET | `/api/payments/my` | tenant | Get my payment history |
| GET | `/api/payments/my/:id` | tenant | Get a single payment |
| GET | `/api/payments/house` | owner | Get all payments in my house |
| PATCH | `/api/payments/house/:id/status` | owner | Approve or reject a payment |

---

### Dashboard — `/api/dashboard`

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| GET | `/api/dashboard/tenant` | tenant | Balance due, last payment, complaint count |
| GET | `/api/dashboard/owner` | owner | Total tenants, pending payments, active complaints |

---

## Request & Response Examples

### POST `/api/auth/signup`

```json
// Request
{
  "name": "Ronsal Salero",
  "email": "ronsal@email.com",
  "password": "password123",
  "role": "tenant"
}

// Response 201
{
  "success": true,
  "message": "Account created. Please check your email to verify your account.",
  "data": { "id": "...", "name": "Ronsal Salero", "email": "ronsal@email.com", "role": "tenant" }
}
```

### POST `/api/auth/login`

```json
// Request
{ "email": "ronsal@email.com", "password": "password123" }

// Response 200
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "user": { "id": "...", "name": "Ronsal Salero", "role": "tenant" },
    "accessToken": "eyJ...",
    "refreshToken": "eyJ..."
  }
}
```

### POST `/api/boarding-house` (Owner)

```json
// Request
{ "name": "Mark's Boarding House", "address": "123 Cebu Street" }

// Response 201
{
  "success": true,
  "message": "Boarding house created successfully.",
  "data": { "_id": "...", "name": "Mark's Boarding House", "joinCode": "A3F9B2", ... }
}
```

### POST `/api/boarding-house/join` (Tenant)

```json
// Request
{ "joinCode": "A3F9B2" }

// Response 200
{
  "success": true,
  "message": "Successfully joined Mark's Boarding House."
}
```

### POST `/api/complaints` (Tenant)

```json
// Request
{
  "title": "Faucet Leaking",
  "description": "The kitchen sink faucet has been leaking for 2 days.",
  "imageUrl": "https://example.com/photo.jpg"
}
```

### POST `/api/payments` (Tenant — Online)

```json
// Request
{
  "amount": 3500,
  "type": "online",
  "onlineMethod": "gcash",
  "proofUrl": "https://example.com/gcash-proof.jpg",
  "forMonth": "April 2025"
}
```

### POST `/api/payments` (Tenant — Manual)

```json
// Request
{
  "amount": 3500,
  "type": "manual",
  "forMonth": "April 2025",
  "note": "Will pay directly to owner"
}
```

### PATCH `/api/payments/house/:id/status` (Owner)

```json
// Request
{ "status": "approved" }

// Response 200
{ "success": true, "message": "Payment approved successfully." }
```

---

## Authorization Header

All protected routes require:

```
Authorization: Bearer <accessToken>
```

---

## Validation Rules

### Signup
| Field | Rules |
|-------|-------|
| `name` | Required, 2–50 chars |
| `email` | Required, valid email |
| `password` | Required, min 8 chars |
| `role` | Required, `tenant` or `owner` |

### Payment
| Field | Rules |
|-------|-------|
| `amount` | Required, > 0 |
| `type` | Required, `online` or `manual` |
| `onlineMethod` | Required if online: `gcash` or `bank_transfer` |
| `proofUrl` | Required if online, must be valid URL |
| `forMonth` | Required, e.g. `"April 2025"` |

### Complaint
| Field | Rules |
|-------|-------|
| `title` | Required, 3–100 chars |
| `description` | Required, 10–1000 chars |
| `imageUrl` | Optional, valid URL |
