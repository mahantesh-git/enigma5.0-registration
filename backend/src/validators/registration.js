const Joi = require('joi');
const { VALID_EVENT_IDS } = require('../config/events');

const studentSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().trim().email().lowercase().required(),
  phone: Joi.string().trim().pattern(/^\d{10}$/).required()
});

const registrationSchema = Joi.object({
  event_id: Joi.number().valid(...VALID_EVENT_IDS).required(),
  event_name: Joi.string().trim().min(2).max(150),
  team_name: Joi.string().trim().min(2).max(100).required(),
  college_name: Joi.string().trim().min(2).max(150),
  students: Joi.array().items(studentSchema).length(2).required()
});

const validateRegistration = (data) => {
  return registrationSchema.validate(data, { abortEarly: false });
};

const validateStudentsDifferent = (students) => {
  if (!students || students.length !== 2) return false;
  
  const [s1, s2] = students;
  const sameEmail = s1.email.toLowerCase() === s2.email.toLowerCase();
  const samePhone = s1.phone === s2.phone;
  
  return !(sameEmail || samePhone);
};

module.exports = {
  validateRegistration,
  validateStudentsDifferent
};
