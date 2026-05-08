# Test Cases - Event Registration Platform

## Issues Found During Review

### Bug 1: Infinite Retry Loop in Excel Service
**File**: `src/services/excel.js:72-73`
**Issue**: Failed writes re-queue indefinitely without retry limit
```javascript
// Re-queue for retry
this.writeQueue.push(registration);
await this.sleep(1000);
```

### Bug 2: Missing Event Existence Check
**File**: `src/routes/registration.js:59`
**Issue**: If event_id doesn't match (edge case), `event.name` crashes
```javascript
const event = events.find(e => e.id === event_id);
emailService.sendBulkConfirmation(students, team_name, event.name); // event could be undefined
```

### Bug 3: MongoDB 11000 Error Parsing
**File**: `src/routes/registration.js:36-50`
**Issue**: Index name in error message varies by MongoDB version; may not correctly identify constraint

---

## Test Cases

### 1. Basic Happy Path Tests

#### TC-001: Valid Registration
```json
{
  "event_id": 1,
  "team_name": "Code Warriors",
  "students": [
    {"name": "Alice", "email": "alice@test.com", "phone": "9876543210"},
    {"name": "Bob", "email": "bob@test.com", "phone": "9876543211"}
  ]
}
```
**Expected**: 201 Created, email queued, Excel updated

#### TC-002: All Three Events
Register teams for event_id 1, 2, and 3
**Expected**: All succeed

---

### 2. Input Validation Tests (400 Bad Request)

#### TC-003: Missing event_id
```json
{"team_name": "Team", "students": [{...}, {...}]}
```

#### TC-004: Invalid event_id (4)
```json
{"event_id": 4, "team_name": "Team", "students": [{...}, {...}]}
```

#### TC-005: Missing team_name
```json
{"event_id": 1, "students": [{...}, {...}]}
```

#### TC-006: Empty team_name
```json
{"event_id": 1, "team_name": "", "students": [{...}, {...}]}
```

#### TC-007: Only 1 Student
```json
{
  "event_id": 1,
  "team_name": "Team",
  "students": [{"name": "Alice", "email": "a@test.com", "phone": "1234567890"}]
}
```

#### TC-008: 3 Students
```json
{
  "event_id": 1,
  "team_name": "Team",
  "students": [{...}, {...}, {...}]
}
```

#### TC-009: Invalid Email Format
```json
{
  "event_id": 1,
  "team_name": "Team",
  "students": [
    {"name": "Alice", "email": "invalid-email", "phone": "1234567890"},
    {"name": "Bob", "email": "bob@test.com", "phone": "1234567891"}
  ]
}
```

#### TC-010: Invalid Phone (not 10 digits)
```json
{
  "students": [
    {"name": "Alice", "email": "alice@test.com", "phone": "12345"},
    {"name": "Bob", "email": "bob@test.com", "phone": "1234567890"}
  ]
}
```

#### TC-011: Missing Name Field
```json
{
  "students": [
    {"email": "alice@test.com", "phone": "1234567890"},
    {"name": "Bob", "email": "bob@test.com", "phone": "1234567891"}
  ]
}
```

#### TC-012: Empty Request Body
```json
{}
```

#### TC-013: Team Name Too Long (>100 chars)
```json
{"team_name": "A".repeat(101), ...}
```

#### TC-014: Student Name Too Short (1 char)
```json
{"students": [{"name": "A", "email": "a@test.com", "phone": "1234567890"}, ...]}
```

---

### 3. Business Logic Tests (409 Conflict)

#### TC-015: Same Student Email (both students same email)
```json
{
  "event_id": 1,
  "team_name": "Team",
  "students": [
    {"name": "Alice", "email": "same@test.com", "phone": "1234567890"},
    {"name": "Bob", "email": "same@test.com", "phone": "1234567891"}
  ]
}
```

#### TC-016: Same Student Phone (both students same phone)
```json
{
  "students": [
    {"name": "Alice", "email": "alice@test.com", "phone": "1234567890"},
    {"name": "Bob", "email": "bob@test.com", "phone": "1234567890"}
  ]
}
```

#### TC-017: Duplicate Email Registration (same student tries different event)
1. Register Student A for Event 1
2. Try register Student A for Event 2
**Expected**: Second request fails with "Student already registered"

#### TC-018: Duplicate Phone Registration
1. Register with phone 1234567890
2. Try register different email but same phone
**Expected**: Second request fails

#### TC-019: Same Team Name Same Event
1. Register "Alpha" team for Event 1
2. Try register another "Alpha" team for Event 1 with different students
**Expected**: Second request fails with "Team name already exists"

#### TC-020: Same Team Name Different Event (SHOULD SUCCEED)
1. Register "Alpha" team for Event 1
2. Register "Alpha" team for Event 2
**Expected**: Both succeed

#### TC-021: Case Sensitivity - Email
1. Register with email "Alice@Test.com"
2. Try register with email "alice@test.com"
**Expected**: Second should fail (case insensitive check)

#### TC-022: Case Sensitivity - Team Name
1. Register "Alpha" for Event 1
2. Try register "alpha" for Event 1
**Expected**: Behavior to be defined - currently both accepted (potential issue)

---

### 4. Race Condition & Concurrency Tests

#### TC-023: Simultaneous Same Student Registration
Send 5 parallel requests with same student email
**Expected**: Only 1 succeeds, 4 get 409

#### TC-024: Simultaneous Same Team Name Same Event
Send 5 parallel requests with same team name for same event
**Expected**: Only 1 succeeds

#### TC-025: Rapid Sequential Registration
Register 100 teams rapidly
**Expected**: All succeed, no data corruption in Excel

---

### 5. Edge Cases

#### TC-026: Special Characters in Team Name
```json
{"team_name": "Team <script>alert('xss')</script>", ...}
```

#### TC-027: Unicode/Emoji in Names
```json
{"students": [{"name": "Alice 🎉", "email": "alice@test.com", "phone": "1234567890"}, ...]}
```

#### TC-028: Very Long Names (100 chars)
```json
{"students": [{"name": "A".repeat(100), ...}, ...]}
```

#### TC-029: Phone with Leading Zeros
```json
{"students": [{"phone": "0123456789"}, ...]}
```

#### TC-030: Email with Plus Sign
```json
{"students": [{"email": "alice+test@test.com"}, ...]}
```

#### TC-031: International Phone Format
```json
{"students": [{"phone": "+91-987-654-3210"}, ...]}
```
**Expected**: Currently fails (expects 10 digits)

---

### 6. Rate Limiting Tests

#### TC-032: Exceed Rate Limit
Send 6 requests within 60 seconds from same IP
**Expected**: 6th request returns 429 Too Many Requests

#### TC-033: Rate Limit Reset
Send 5 requests, wait 60s, send 1 more
**Expected**: All succeed

---

### 7. Excel Backup Tests

#### TC-034: Excel File Deleted Mid-Operation
1. Start server, register a team
2. Delete Excel file
3. Register another team
**Expected**: File recreated with headers, data written

#### TC-035: Excel Directory Missing
Delete entire `data/` directory and register
**Expected**: Directory created, file written

#### TC-036: Excel File Corrupted
1. Write garbage to Excel file
2. Try to register
**Expected**: Handles gracefully (may error - needs fix)

#### TC-037: Concurrent Excel Writes
Register 50 teams rapidly
**Expected**: Queue prevents corruption, all entries written

---

### 8. Email Service Tests

#### TC-038: SMTP Authentication Failure
Use wrong SMTP password
**Expected**: Email fails, queued for retry, registration still succeeds

#### TC-039: Invalid Email Domain
```json
{"students": [{"email": "test@nonexistent-domain-12345.com"}, ...]}
```
**Expected**: Email may fail after retry, registration succeeds

#### TC-040: Email Service Down
Block SMTP port or stop service
**Expected**: Registration succeeds, emails queued for retry

---

### 9. Database Tests

#### TC-041: MongoDB Connection Lost
1. Start server
2. Stop MongoDB
3. Try to register
**Expected**: 500 Server Error

#### TC-042: Database Restart
1. Register some teams
2. Restart MongoDB
3. Try to register with same student
**Expected**: 409 - indexes persist, duplicates rejected

---

### 10. API Endpoint Tests

#### TC-043: GET /api/events
**Expected**: Returns all 3 events

#### TC-044: GET /health
**Expected**: Returns status: ok

#### TC-045: 404 Not Found
GET /api/nonexistent
**Expected**: 404

#### TC-046: Wrong HTTP Method
PUT /api/register
**Expected**: 404 or appropriate error

#### TC-047: Malformed JSON
POST /api/register with body: `{invalid json`
**Expected**: 400 Bad Request (Express default)

---

### 11. Security Tests

#### TC-048: SQL/NoSQL Injection in Team Name
```json
{"team_name": "{$ne: null}", ...}
```

#### TC-049: XSS Attempt
```json
{"team_name": "<script>alert('xss')</script>", ...}
```

#### TC-050: Large Payload
Send request with 10MB body
**Expected**: 413 Payload Too Large

---

## Quick Test Commands

```bash
# Happy path
curl -X POST http://localhost:5000/api/register \
  -H "Content-Type: application/json" \
  -d '{"event_id":1,"team_name":"Test Team","students":[{"name":"Alice","email":"alice@test.com","phone":"9876543210"},{"name":"Bob","email":"bob@test.com","phone":"9876543211"}]}'

# Get events
curl http://localhost:5000/api/events

# Health check
curl http://localhost:5000/health
```

## Automated Test Script (Node.js)

```javascript
// test/manual-tests.js - Run with: node test/manual-tests.js
const axios = require('axios');

const API = 'http://localhost:5000/api';

async function runTests() {
  console.log('Running manual tests...\n');
  
  // TC-001: Happy path
  try {
    const res = await axios.post(`${API}/register`, {
      event_id: 1,
      team_name: `Test-${Date.now()}`,
      students: [
        { name: 'Alice', email: `alice${Date.now()}@test.com`, phone: '9876543210' },
        { name: 'Bob', email: `bob${Date.now()}@test.com`, phone: '9876543211' }
      ]
    });
    console.log('✓ TC-001: Happy path', res.status);
  } catch (e) {
    console.log('✗ TC-001:', e.response?.data || e.message);
  }
  
  // Add more tests...
}

runTests();
```
