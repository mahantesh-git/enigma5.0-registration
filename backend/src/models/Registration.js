const mongoose = require('mongoose');
const { VALID_EVENT_IDS } = require('../config/events');

const studentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 100
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  }
}, { _id: false });

const registrationSchema = new mongoose.Schema({
  event_id: {
    type: Number,
    required: true,
    enum: VALID_EVENT_IDS
  },
  event_name: {
    type: String,
    trim: true,
    minlength: 2,
    maxlength: 150
  },
  team_name: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 100
  },
  college_name: {
    type: String,
    trim: true,
    minlength: 2,
    maxlength: 150
  },
  students: {
    type: [studentSchema],
    required: true,
    validate: {
      validator: function(students) {
        return students.length === 2;
      },
      message: 'Exactly 2 students are required'
    }
  },
  created_at: {
    type: Date,
    default: Date.now
  }
});

// Compound unique index: team name must be unique per event
registrationSchema.index({ event_id: 1, team_name: 1 }, { unique: true });

// Unique index on student emails - prevents same email across any event
registrationSchema.index({ "students.email": 1 }, { unique: true });

// Unique index on student phones - prevents same phone across any event
registrationSchema.index({ "students.phone": 1 }, { unique: true });

// Index for faster queries by event
registrationSchema.index({ event_id: 1 });

module.exports = mongoose.model('Registration', registrationSchema);
