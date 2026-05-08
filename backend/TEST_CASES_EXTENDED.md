# Extended Test Cases (Hard, Edge, and Corner)

This document extends `TEST_CASES.md` with more complex scenarios designed to break the system or find subtle vulnerabilities.

## 1. Hard Validation Cases (Negative Tests)

### TC-E01: Maximum Payload Size
*   **Input**: JSON body > 1MB (e.g., repeating student names until large).
*   **Goal**: Ensure Express `limit` middleware works.
*   **Expected**: 413 Payload Too Large.

### TC-E02: Maximum Field Length (Boundary)
*   **Input**: `team_name` of exactly 100 characters vs 101 characters.
*   **Goal**: Verify Joi/Mongoose validation boundaries.
*   **Expected**: 100 succeeds, 101 fails (400).

### TC-E03: Student Name - Unicode & Stress
*   **Input**: Name containing Zalgo text, RTL markers, or 4-byte characters (Emojis).
*   **Goal**: Ensure database and Excel service can handle complex encoding.
*   **Expected**: 201 Created, correctly rendered in Excel.

### TC-E04: Email - Obscure but Valid
*   **Input**: `#!$%&'*+-/=?^_`{}|~@example.org` (technically valid per RFC).
*   **Goal**: Check if Joi is too restrictive or too loose.
*   **Expected**: Match RFC standards (or a reasonable subset).

### TC-E05: Phone - Corner Case Formatting
*   **Input**: `9876543210.0` (number as float), `9.87654321e9` (scientific notation).
*   **Goal**: Ensure validation rejects non-string digits.
*   **Expected**: 400 Bad Request.

---

## 2. Advanced Conflict & Corner Cases

### TC-E06: Cross-Event Student Collision (Conflict)
*   **Input**: Student A registers for Event 1. Student A (same email) registers for Event 2.
*   **Goal**: Strict "one student per platform" or "one student per event" rule?
*   **Expected**: Per current logic (Mongoose indexes), it's global registration. Second should be 409.

### TC-E07: Multi-Student Identity Swap
*   **Input**:
    1. Team X: Student A (Lead), Student B (Member).
    2. Team Y: Student B (Lead), Student A (Member).
*   **Goal**: Ensure unique indexes catch the swap.
*   **Expected**: 2nd registration fails with 409.

### TC-E08: Case Sensitivity Race (Team Name)
*   **Input**: POST "TEAM ALPHA" then POST "team alpha" for same event.
*   **Goal**: Check for case-insensitive team name uniqueness.
*   **Expected**: If not handled, both might succeed (current logic). If handled, 2nd fails.

---

## 3. Concurrency & Race Conditions (The "Hard" Part)

### TC-E09: Excel Lock Race (Windows Specific)
*   **Scenario**: Open `registrations.xlsx` in Excel (locks file) while submitting a registration.
*   **Goal**: Ensure retry logic works and doesn't crash the server.
*   **Expected**: Service retries writing until file is closed or retry limit reached.

### TC-E10: Atomic Operation Race
*   **Scenario**: 100 parallel requests for the *exact same* email at the *exact same* millisecond.
*   **Goal**: Verify MongoDB unique indexes prevent "phantom" duplicates.
*   **Expected**: Exactly 1 success, 99 conflicts (409).

---

## 4. System Integrity & Security Corners

### TC-E11: Prototype Pollution Attempt
*   **Input**: `{"__proto__": {"admin": true}, "event_id": 1, ...}`
*   **Goal**: Ensure JSON parsing is safe.
*   **Expected**: 201 or 400, but no property modification.

### TC-E12: NoSQL Injection via Filter Objects
*   **Input**: `{"email": {"$ne": null}}` instead of string.
*   **Goal**: Verify Joi enforces `string()` type.
*   **Expected**: 400 Bad Request.

### TC-E13: Missing Optional Data
*   **Input**: Sending `students` array with `null` or `undefined` elements.
*   **Expected**: 400 Bad Request.
