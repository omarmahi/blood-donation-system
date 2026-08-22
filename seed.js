// Run with: npm run seed
// Creates the default admin account (and a few sample donors) if they don't already exist.

require('dotenv').config();
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const Admin = require('./models/Admin');
const Donor = require('./models/Donor');
const mongoose = require('mongoose');

async function seed() {
  await connectDB();

  const username = process.env.ADMIN_USERNAME || 'admin';
  const password = process.env.ADMIN_PASSWORD || 'admin123';

  const existingAdmin = await Admin.findOne({ username });
  if (existingAdmin) {
    console.log(`ℹ️  Admin "${username}" already exists. Skipping admin creation.`);
  } else {
    const hashedPassword = await bcrypt.hash(password, 10);
    await Admin.create({ username, password: hashedPassword });
    console.log(`✅ Admin account created -> username: "${username}", password: "${password}"`);
  }

  const donorCount = await Donor.countDocuments();
  if (donorCount === 0) {
    await Donor.insertMany([
      { name: 'John Carter', bloodGroup: 'A+', phone: '01710000001', email: 'john@example.com', location: 'Dhaka', available: true },
      { name: 'Emily Watson', bloodGroup: 'O+', phone: '01710000002', email: 'emily@example.com', location: 'Chattogram', available: true },
      { name: 'Michael Lee', bloodGroup: 'B+', phone: '01710000003', email: 'michael@example.com', location: 'Dhaka', available: true },
      { name: 'Sarah Khan', bloodGroup: 'AB+', phone: '01710000004', email: 'sarah@example.com', location: 'Sylhet', available: true }
    ]);
    console.log('✅ Sample donors added.');
  } else {
    console.log('ℹ️  Donors already exist. Skipping sample donor creation.');
  }

  console.log('🎉 Seeding complete!');
  await mongoose.connection.close();
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seeding failed:', err);
  process.exit(1);
});
