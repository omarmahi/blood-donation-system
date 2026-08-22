const mongoose = require('mongoose');

async function connectDB() {
  try {
    const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/blood_donation_db';
    await mongoose.connect(uri);
    console.log('✅ MongoDB connected successfully');
  } catch (err) {
    console.error('❌ MongoDB connection failed:', err.message);
    console.error('Make sure MongoDB is running and MONGO_URI in your .env file is correct.');
    process.exit(1);
  }
}

module.exports = connectDB;
