const express = require('express');
const router = express.Router();
const Registration = require('../models/Registration');
const { validateRegistration, validateStudentsDifferent } = require('../validators/registration');
const { events } = require('../config/events');
const emailService = require('../services/email');
const excelService = require('../services/excel');
const { registrationLimiter } = require('../middleware/rateLimiter');

// POST /api/register
router.post('/register', registrationLimiter, async (req, res, next) => {
  try {
    // Step 1: Joi validation
    const { error, value } = validateRegistration(req.body);
    if (error) {
      const message = error.details.map(d => d.message).join(', ');
      return res.status(400).json({ error: message });
    }

    const { event_id, event_name, team_name, college_name, students } = value;

    // Step 2: Validate students are different
    if (!validateStudentsDifferent(students)) {
      return res.status(400).json({ error: 'Students must be different' });
    }

    // Step 3: Atomic insert (unique indexes prevent duplicates)
    let registration;
    try {
      const event = events.find(e => e.id === Number(event_id));
      registration = await Registration.create({
        event_id,
        event_name: event_name || (event ? event.name : undefined),
        team_name,
        college_name,
        students
      });
    } catch (error) {
      if (error.code === 11000) {
        const keyPattern = error.keyPattern || {};
        
        if (keyPattern['students.email']) {
          return res.status(409).json({ error: 'Student already registered' });
        }
        if (keyPattern['students.phone']) {
          return res.status(409).json({ error: 'Student already registered' });
        }
        if (keyPattern['event_id'] && keyPattern['team_name']) {
          return res.status(409).json({ error: 'Team name already exists for this event' });
        }
        
        return res.status(409).json({ error: 'Student already registered' });
      }
      throw error;
    }

    // Step 4: Queue Excel write
    excelService.queueWrite(registration.toObject());

    // Step 5: Send confirmation emails (fire-and-forget with retry)
    // Step 5: Send confirmation emails (fire-and-forget with retry)
    const event = events.find(e => e.id === Number(event_id));
    if (event) {
      emailService.sendBulkConfirmation(students, team_name, event.name);
    } else {
      console.error(`Event with ID ${event_id} not found for email confirmation`);
    }

    res.status(201).json({
      message: 'Registration successful',
      registration: {
        event_id,
        event_name: registration.event_name,
        team_name,
        college_name: registration.college_name,
        students: [
          { name: students[0].name, email: students[0].email },
          { name: students[1].name, email: students[1].email }
        ]
      }
    });

  } catch (error) {
    next(error);
  }
});

// GET /api/events
router.get('/events', (req, res) => {
  res.json({ events });
});

module.exports = router;
