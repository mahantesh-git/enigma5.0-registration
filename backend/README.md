# Event Registration Platform

Team-based event registration backend with MongoDB, email confirmations, and Excel backup.

## Features

- 3 hardcoded events: Hackathon, Coding Contest, Project Expo
- Team registration (exactly 2 students per team)
- Global uniqueness constraint (one student = one event)
- SMTP email confirmations with retry queue
- Excel backup for admin verification
- Rate limiting (5 requests per minute per IP)

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env
   # Edit .env with your settings
   ```

3. **Set up SMTP** (Gmail example)
   - Enable 2FA on your Gmail account
   - Generate an App Password at https://myaccount.google.com/apppasswords
   - Use that password in `SMTP_PASS`

4. **Start MongoDB**
   Ensure MongoDB is running locally or update `MONGODB_URI`

5. **Run the server**
   ```bash
   npm start
   # or for development
   npm run dev
   ```

## API Endpoints

### POST /api/register
Register a team for an event.

**Request:**
```json
{
  "event_id": 1,
  "team_name": "Alpha Coders",
  "students": [
    {
      "name": "Student A",
      "email": "a@gmail.com",
      "phone": "1111111111"
    },
    {
      "name": "Student B",
      "email": "b@gmail.com",
      "phone": "2222222222"
    }
  ]
}
```

**Success Response (201):**
```json
{
  "message": "Registration successful",
  "registration": {
    "event_id": 1,
    "team_name": "Alpha Coders",
    "students": [
      { "name": "Student A", "email": "a@gmail.com" },
      { "name": "Student B", "email": "b@gmail.com" }
    ]
  }
}
```

**Error Responses:**
- `400` - Invalid input (validation failed)
- `409` - Student already registered or team name exists
- `429` - Rate limit exceeded
- `500` - Server error

### GET /api/events
List available events.

**Response:**
```json
{
  "events": [
    { "id": 1, "name": "Hackathon" },
    { "id": 2, "name": "Coding Contest" },
    { "id": 3, "name": "Project Expo" }
  ]
}
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 5000 |
| `MONGODB_URI` | MongoDB connection string | mongodb://localhost:27017/event_registration |
| `SMTP_HOST` | SMTP server host | smtp.gmail.com |
| `SMTP_PORT` | SMTP server port | 587 |
| `SMTP_USER` | SMTP username | - |
| `SMTP_PASS` | SMTP password/app password | - |
| `EXCEL_FILE_PATH` | Path to Excel backup file | ./data/registrations.xlsx |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window in ms | 60000 |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window | 5 |

## Data Storage

- **MongoDB**: Primary storage with unique indexes on email, phone, and team name per event
- **Excel**: Backup file at the configured path, queued writes prevent corruption

## Project Structure

```
src/
├── app.js                 # Express app setup
├── config/
│   ├── database.js        # MongoDB connection
│   └── events.js          # Hardcoded events
├── middleware/
│   ├── errorHandler.js    # Global error handling
│   └── rateLimiter.js     # Request rate limiting
├── models/
│   └── Registration.js    # Mongoose schema
├── routes/
│   └── registration.js    # API routes
├── services/
│   ├── email.js           # SMTP with retry queue
│   └── excel.js           # Excel backup service
└── validators/
    └── registration.js    # Joi validation schemas
```

## Race Condition Protection

Unique indexes prevent duplicate registrations even under concurrent load:
- `students.email` - unique across all registrations
- `students.phone` - unique across all registrations
- `event_id + team_name` - unique combination per event

## License

MIT
