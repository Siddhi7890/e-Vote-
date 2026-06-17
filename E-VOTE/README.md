# E-VOTE — IoT Cross-City Biometric E-Voting API

Production-ready Node.js + Express + MongoDB backend for an IoT-based cross-city biometric e-voting system.

## Features

- **Voter registration** with biometric fingerprint template capture
- **Fingerprint authentication** for IoT kiosk devices
- **Vote casting** with re-verification and duplicate vote prevention
- **Cross-city elections** with city-level result breakdown
- **Admin JWT authentication** with role-based access control
- **Audit logging** for all security-sensitive operations
- **MVC architecture** with validation, rate limiting, and error handling

## Tech Stack

- Node.js 18+
- Express 4
- MongoDB + Mongoose 8
- JWT, bcryptjs, express-validator, helmet, cors

## Project Structure

```
E-VOTE/
├── server.js                  # Entry point
├── src/
│   ├── app.js                 # Express app setup
│   ├── config/database.js     # MongoDB connection
│   ├── models/                # Mongoose schemas
│   ├── controllers/           # Business logic
│   ├── routes/                # API routes
│   ├── middleware/            # Auth, validation, errors, audit
│   ├── validators/            # Request validation rules
│   ├── utils/                 # JWT, fingerprint, helpers
│   └── scripts/seedAdmin.js   # Default admin seeder
```

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env` and set `MONGODB_URI` and `JWT_SECRET`.

### 3. Start MongoDB

Ensure MongoDB is running locally or use MongoDB Atlas.

### 4. Seed admin account

```bash
npm run seed:admin
```

Default credentials: `superadmin` / `SuperAdmin@123`

### 5. Run the server

```bash
# Development
npm run dev

# Production
npm start
```

Server runs at `http://localhost:5000`

## API Endpoints

### Health

| Method | Endpoint        | Access |
|--------|-----------------|--------|
| GET    | `/api/health`   | Public |

### Authentication

| Method | Endpoint              | Access |
|--------|-----------------------|--------|
| POST   | `/api/auth/admin/login` | Public |
| GET    | `/api/auth/admin/me`    | Admin  |

### Voters

| Method | Endpoint                    | Access       |
|--------|-----------------------------|--------------|
| POST   | `/api/voters/register`      | Public (IoT) |
| POST   | `/api/voters/authenticate`  | Public (IoT) |
| GET    | `/api/voters/me`            | Voter (JWT)  |
| GET    | `/api/voters`               | Admin        |

### Elections

| Method | Endpoint                       | Access |
|--------|--------------------------------|--------|
| GET    | `/api/elections/active`        | Public |
| GET    | `/api/elections`               | Public |
| GET    | `/api/elections/:id`           | Public |
| POST   | `/api/elections`               | Admin  |
| PATCH  | `/api/elections/:id/status`    | Admin  |

### Votes

| Method | Endpoint                              | Access      |
|--------|---------------------------------------|-------------|
| POST   | `/api/votes/cast`                     | Voter (JWT) |
| GET    | `/api/votes/check/:electionId`        | Voter (JWT) |
| GET    | `/api/votes/election/:electionId/results` | Admin   |

### Audit

| Method | Endpoint           | Access |
|--------|--------------------|--------|
| GET    | `/api/audit`       | Admin  |
| GET    | `/api/audit/stats` | Admin  |

## Example Workflow

### 1. Admin login

```bash
curl -X POST http://localhost:5000/api/auth/admin/login \
  -H "Content-Type: application/json" \
  -d '{"username":"superadmin","password":"SuperAdmin@123"}'
```

### 2. Create election

```bash
curl -X POST http://localhost:5000/api/elections \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <ADMIN_TOKEN>" \
  -d '{
    "title": "City Mayor Election 2026",
    "electionCode": "MAYOR2026",
    "candidates": [
      {"candidateId": "C1", "name": "Alice Johnson", "party": "Progress", "city": "Nairobi"},
      {"candidateId": "C2", "name": "Bob Smith", "party": "Unity", "city": "Mombasa"}
    ],
    "cities": ["Nairobi", "Mombasa", "Kisumu"],
    "startDate": "2026-06-01T00:00:00.000Z",
    "endDate": "2026-12-31T23:59:59.000Z"
  }'
```

### 3. Activate election

```bash
curl -X PATCH http://localhost:5000/api/elections/<ELECTION_ID>/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <ADMIN_TOKEN>" \
  -d '{"status":"active"}'
```

### 4. Register voter (IoT kiosk)

```bash
curl -X POST http://localhost:5000/api/voters/register \
  -H "Content-Type: application/json" \
  -H "X-Device-Id: KIOSK-NRB-001" \
  -d '{
    "firstName": "Jane",
    "lastName": "Doe",
    "email": "jane@example.com",
    "nationalId": "ID12345678",
    "city": "Nairobi",
    "fingerprintTemplate": "base64encodedfingerprinttemplatefromiotdevice1234567890abcdef",
    "deviceId": "KIOSK-NRB-001"
  }'
```

### 5. Authenticate voter

```bash
curl -X POST http://localhost:5000/api/voters/authenticate \
  -H "Content-Type: application/json" \
  -d '{
    "voterId": "VTR-2026-000001",
    "fingerprintTemplate": "base64encodedfingerprinttemplatefromiotdevice1234567890abcdef",
    "deviceId": "KIOSK-NRB-001",
    "city": "Nairobi"
  }'
```

### 6. Cast vote

```bash
curl -X POST http://localhost:5000/api/votes/cast \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <VOTER_TOKEN>" \
  -d '{
    "electionId": "<ELECTION_ID>",
    "candidateId": "C1",
    "fingerprintTemplate": "base64encodedfingerprinttemplatefromiotdevice1234567890abcdef",
    "deviceId": "KIOSK-NRB-001"
  }'
```

### 7. View results

```bash
curl http://localhost:5000/api/votes/election/<ELECTION_ID>/results \
  -H "Authorization: Bearer <ADMIN_TOKEN>"
```

## Security

- Biometric templates are hashed (SHA-256); raw templates are stored with `select: false` and excluded from JSON responses
- Duplicate votes blocked via compound unique index `{ election, user }` and transactional vote creation
- Admin passwords hashed with bcrypt (12 rounds)
- JWT tokens for admin and voter sessions
- Rate limiting, helmet security headers, input validation
- Full audit trail for registration, auth, voting, and admin actions

## Environment Variables

| Variable                   | Description                          | Default              |
|----------------------------|--------------------------------------|----------------------|
| `PORT`                     | Server port                          | `5000`               |
| `MONGODB_URI`              | MongoDB connection string            | —                    |
| `JWT_SECRET`               | JWT signing secret                   | —                    |
| `JWT_EXPIRES_IN`           | Admin token expiry                   | `24h`                |
| `JWT_VOTER_EXPIRES_IN`     | Voter token expiry                   | `2h`                 |
| `FINGERPRINT_MATCH_THRESHOLD` | Biometric match threshold (0–1)   | `0.85`               |
| `BCRYPT_SALT_ROUNDS`       | Password hashing rounds              | `12`                 |

## License

MIT
