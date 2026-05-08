# Event Registration Platform - Implementation Plan

## Review Summary

**Status**: PRD reviewed, no existing codebase - building from scratch.

---

## Issues Identified in PRD

### Critical Issues

1. **Race Condition in Duplicate Check**
   - The provided query has a timing vulnerability
   - Two simultaneous requests can both pass the check and insert duplicate data
   - **Fix**: Use MongoDB unique indexes + transactions or atomic upsert

2. **Missing Database Indexes**
   - No unique indexes defined for email/phone
   - No index for team name per event
   - **Fix**: Add compound unique indexes

3. **No Transaction Handling**
   - MongoDB insert + Excel write + Email send are not atomic
   - Partial failures can leave data inconsistent
   - **Fix**: Implement saga pattern or at least proper error rollback

### Medium Priority Issues

4. **Missing Input Validation**
   - No email format validation
   - No phone number format validation
   - No string length limits
   - **Fix**: Add Joi or Zod validation schema

5. **No Rate Limiting**
   - Registration endpoint vulnerable to spam
   - **Fix**: Add express-rate-limit

6. **Email Failure Handling**
   - PRD says "log only" - but registration still succeeds
   - **Fix**: Decide if email failure should block registration or queue for retry

7. **Excel Concurrency Issues**
   - Multiple simultaneous writes can corrupt file
   - **Fix**: Use file locking or write queue

---

## Implementation Plan

### Phase 1: Project Setup

**Dependencies**
```json
{
  "express": "^4.18.2",
  "mongoose": "^8.0.0",
  "nodemailer": "^6.9.0",
  "exceljs": "^4.4.0",
  "joi": "^17.11.0",
  "express-rate-limit": "^7.1.0",
  "dotenv": "^16.3.0"
}
```

**File Structure**
```
src/
├── config/
│   ├── database.js      # MongoDB connection
│   └── events.js        # Hardcoded events
├── models/
│   └── Registration.js  # Mongoose schema with indexes
├── validators/
│   └── registration.js  # Joi validation schemas
├── services/
│   ├── email.js         # Nodemailer service
│   └── excel.js         # Excel backup service
├── middleware/
│   ├── errorHandler.js
│   └── rateLimiter.js
├── routes/
│   └── registration.js
└── app.js
```

### Phase 2: Database Schema (Critical for Race Condition Fix)

```javascript
// Registration.js - Key implementation
const registrationSchema = new mongoose.Schema({
  event_id: { type: Number, required: true, enum: [1, 2, 3] },
  team_name: { type: String, required: true },
  students: [{
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true }
  }],
  created_at: { type: Date, default: Date.now }
});

// CRITICAL: Compound unique indexes to prevent race conditions
registrationSchema.index({ event_id: 1, team_name: 1 }, { unique: true });
registrationSchema.index({ "students.email": 1 }, { unique: true });
registrationSchema.index({ "students.phone": 1 }, { unique: true });
```

### Phase 3: Registration Endpoint

**Validation Flow:**
1. Joi schema validation (format, lengths)  
2. Check event_id in [1,2,3]
3. Verify exactly 2 students
4. Verify students are different (email + phone)
5. **Atomic insert with error handling for duplicates**

**Duplicate Detection Strategy:**
```javascript
// Use MongoDB's unique index violation as the source of truth
try {
  const registration = await Registration.create(data);
  // Proceed with email + excel
} catch (error) {
  if (error.code === 11000) {
    // Parse which constraint was violated
    return res.status(409).json({ 
      error: "Student already registered or team name exists" 
    });
  }
}
```

### Phase 4: Email Service

**Requirements Clarification Needed:**
- Which email provider? (Gmail SMTP, SendGrid, AWS SES?)
- Should registration fail if email fails?

**Implementation:**
```javascript
// Fire-and-forget with logging (per PRD)
// But queue for retry if critical
```

### Phase 5: Excel Backup

**Approach:**
- Use write queue to prevent file corruption
- Or: Write to DB first, have background job generate Excel
- Simpler: Append to file with lock

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/register` | Team registration |
| GET | `/api/events` | List available events |

---

## Environment Variables Required

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/event_registration
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=app-password
EXCEL_FILE_PATH=./backups/registrations.xlsx
```

---

## Questions for User

1. **Email Service**: Which provider? Gmail SMTP, SendGrid, AWS SES?
2. **Email Failure**: Should registration succeed if email fails?
3. **Excel Location**: Local file or cloud storage?
4. **Admin Access**: Need endpoint to download Excel or just file access?

---

## Risk Mitigation

| Risk | Mitigation |
|------|------------|
| Race condition duplicates | Unique indexes on email + phone |
| Excel corruption | Write queue or background job |
| Email failures | Queue with retry logic |
| Spam attacks | Rate limiting (5 req/min per IP) |
