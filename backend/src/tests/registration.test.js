const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../app');
const Registration = require('../models/Registration');

// Mock database connection to prevent real connection during tests
jest.mock('../config/database', () => jest.fn().mockImplementation(() => Promise.resolve()));
const fs = require('fs').promises;
const path = require('path');

let mongoServer;

// Mock nodemailer
jest.mock('nodemailer', () => ({
  createTransport: jest.fn().mockReturnValue({
    sendMail: jest.fn().mockResolvedValue({ messageId: 'test-id' })
  })
}));

// Mock exceljs to avoid file system issues during tests
jest.mock('exceljs', () => {
  return {
    Workbook: jest.fn().mockImplementation(() => ({
      addWorksheet: jest.fn().mockReturnValue({
        columns: [],
        getRow: jest.fn().mockReturnValue({ font: {} }),
        addRow: jest.fn()
      }),
      xlsx: {
        readFile: jest.fn().mockResolvedValue(),
        writeFile: jest.fn().mockResolvedValue()
      },
      getWorksheet: jest.fn().mockReturnValue({
        getRow: jest.fn().mockReturnValue({ font: {} }),
        addRow: jest.fn()
      })
    }))
  };
});

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  
  // Disconnect from real DB if connected
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  
  await mongoose.connect(uri);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  await Registration.deleteMany({});
  jest.clearAllMocks();
});

describe('Event Registration API', () => {
  const validRegistration = {
    event_id: 1,
    event_name: 'Cyber Escape: Hack & Solve',
    team_name: 'Code Warriors',
    college_name: 'ABC Engineering College',
    students: [
      { name: 'Alice', email: 'alice@test.com', phone: '9876543210' },
      { name: 'Bob', email: 'bob@test.com', phone: '9876543211' }
    ]
  };

  describe('POST /api/register', () => {
    test('TC-001: Should successfully register a valid team', async () => {
      const res = await request(app)
        .post('/api/register')
        .send(validRegistration);

      expect(res.status).toBe(201);
      expect(res.body.message).toBe('Registration successful');
      expect(res.body.registration.team_name).toBe('Code Warriors');
      expect(res.body.registration.event_name).toBe('Cyber Escape: Hack & Solve');
      expect(res.body.registration.college_name).toBe('ABC Engineering College');
      
      const inDB = await Registration.findOne({ team_name: 'Code Warriors' });
      expect(inDB).toBeTruthy();
      expect(inDB.students).toHaveLength(2);
      expect(inDB.event_name).toBe('Cyber Escape: Hack & Solve');
      expect(inDB.college_name).toBe('ABC Engineering College');
    });

    test('TC-NEW-01: Should auto-populate event_name from event_id when omitted', async () => {
      const payload = {
        event_id: 2,
        team_name: 'Fallback Team',
        college_name: 'XYZ Institute',
        students: [
          { name: 'Eve', email: 'eve@test.com', phone: '9000000001' },
          { name: 'Mallory', email: 'mallory@test.com', phone: '9000000002' }
        ]
      };

      const res = await request(app)
        .post('/api/register')
        .send(payload);

      expect(res.status).toBe(201);
      expect(res.body.registration.event_name).toBe('AI vs Human Challenge');
      expect(res.body.registration.college_name).toBe('XYZ Institute');

      const inDB = await Registration.findOne({ team_name: 'Fallback Team' });
      expect(inDB.event_name).toBe('AI vs Human Challenge');
      expect(inDB.college_name).toBe('XYZ Institute');
    });

    test('TC-E08: Should normalize email (lowercase) and handle duplicates case-insensitively', async () => {
      // Register with mixed case email
      await request(app)
        .post('/api/register')
        .send({
          ...validRegistration,
          students: [
            { name: 'Alice', email: 'Alice@Test.com', phone: '9876543210' },
            { name: 'Bob', email: 'Bob@Test.com', phone: '9876543211' }
          ]
        });

      // Try to register same email in lowercase
      const res = await request(app)
        .post('/api/register')
        .send({
          ...validRegistration,
          team_name: 'Different Team',
          students: [
            { name: 'Alice', email: 'alice@test.com', phone: '1234567890' },
            { name: 'Charlie', email: 'charlie@test.com', phone: '1234567891' }
          ]
        });

      expect(res.status).toBe(409);
      expect(res.body.error).toContain('Student already registered');
    });

    test('TC-019: Should prevent duplicate team name for same event', async () => {
      await request(app).post('/api/register').send(validRegistration);
      
      const res = await request(app)
        .post('/api/register')
        .send({
          ...validRegistration,
          students: [
            { name: 'Student C', email: 'student-c@test.com', phone: '1111111111' },
            { name: 'Student D', email: 'student-d@test.com', phone: '2222222222' }
          ]
        });

      expect(res.status).toBe(409);
      expect(res.body.error).toMatch(/Team name already exists/i);
    });

    test('TC-020: Should allow same team name for different events', async () => {
      await request(app).post('/api/register').send(validRegistration);
      
      const res = await request(app)
        .post('/api/register')
        .send({
          ...validRegistration,
          event_id: 2,
          students: [
            { name: 'Student E', email: 'student-e@test.com', phone: '3333333333' },
            { name: 'Student F', email: 'student-f@test.com', phone: '4444444444' }
          ]
        });

      expect(res.status).toBe(201);
    });

    test('TC-004: Should reject invalid event_id', async () => {
      const res = await request(app)
        .post('/api/register')
        .send({ ...validRegistration, event_id: 99 });

      expect(res.status).toBe(400);
      expect(res.body.error).toContain('event_id');
    });

    test('TC-010: Should reject invalid phone (not 10 digits)', async () => {
      const res = await request(app)
        .post('/api/register')
        .send({
          ...validRegistration,
          students: [
            { name: 'Alice', email: 'a@test.com', phone: '123' },
            { name: 'Bob', email: 'b@test.com', phone: '9876543210' }
          ]
        });

      expect(res.status).toBe(400);
    });

    test('TC-015: Should reject same student twice in same team', async () => {
      const res = await request(app)
        .post('/api/register')
        .send({
          ...validRegistration,
          students: [
            { name: 'Alice', email: 'a@test.com', phone: '9876543210' },
            { name: 'Alice', email: 'a@test.com', phone: '9876543210' }
          ]
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Students must be different');
    });

    test('TC-E03: Should handle Unicode and special characters in names', async () => {
      const res = await request(app)
        .post('/api/register')
        .send({
          ...validRegistration,
          team_name: '🚀 Team Unicode 💖',
          students: [
            { name: 'Alice 🎉', email: 'unicode@test.com', phone: '9876540000' },
            { name: 'Bob 🛠️', email: 'special@test.com', phone: '9876540001' }
          ]
        });

      expect(res.status).toBe(201);
      const inDB = await Registration.findOne({ team_name: '🚀 Team Unicode 💖' });
      expect(inDB.students[0].name).toBe('Alice 🎉');
    });

    test('TC-E12: Should prevent NoSQL Injection via objects in fields', async () => {
      const res = await request(app)
        .post('/api/register')
        .send({
          event_id: 1,
          team_name: { "$ne": null },
          students: validRegistration.students
        });

      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/events', () => {
    test('TC-043: Should return all valid events', async () => {
      const res = await request(app).get('/api/events');
      expect(res.status).toBe(200);
      expect(res.body.events).toBeDefined();
      expect(res.body.events.length).toBeGreaterThan(0);
    });
  });

  describe('Health Check', () => {
    test('TC-044: Should return ok', async () => {
      const res = await request(app).get('/health');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('ok');
    });
  });
});
