const errorHandler = (err, req, res, next) => {
  console.error('Error:', err.message);
  console.error('Stack:', err.stack);

  // MongoDB duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    let message = 'Duplicate entry found';
    
    if (field === 'students.email') {
      message = 'Student with this email is already registered';
    } else if (field === 'students.phone') {
      message = 'Student with this phone is already registered';
    } else if (field === 'event_id') {
      message = 'Team name already exists for this event';
    }
    
    return res.status(409).json({ error: message });
  }

  // Validation errors
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({ error: messages.join(', ') });
  }

  // Default error
  res.status(500).json({ error: 'Server error' });
};

module.exports = errorHandler;
