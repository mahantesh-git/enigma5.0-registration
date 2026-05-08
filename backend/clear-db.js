require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./src/config/database');
const Registration = require('./src/models/Registration');

async function clearDatabase() {
  try {
    await connectDB();
    
    console.log('Clearing all registrations...');
    const result = await Registration.deleteMany({});
    console.log(`Deleted ${result.deletedCount} registrations`);
    
    await mongoose.connection.close();
    console.log('Database cleared successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error clearing database:', error.message);
    process.exit(1);
  }
}

clearDatabase();
