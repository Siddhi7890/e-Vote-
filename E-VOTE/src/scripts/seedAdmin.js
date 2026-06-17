/**
 * Seeds a default superadmin account.
 * Usage: npm run seed:admin
 *
 * Default credentials (change immediately in production):
 *   username: superadmin
 *   password: SuperAdmin@123
 */
require('dotenv').config();

const mongoose = require('mongoose');
const Admin = require('../models/Admin');

const seedAdmin = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.error('MONGODB_URI is not defined');
    process.exit(1);
  }

  await mongoose.connect(uri);

  const existing = await Admin.findOne({ username: 'superadmin' });

  if (existing) {
    console.log('Superadmin already exists. Skipping seed.');
    await mongoose.disconnect();
    return;
  }

  await Admin.create({
    username: 'superadmin',
    email: 'superadmin@evote.local',
    password: 'SuperAdmin@123',
    fullName: 'System Super Administrator',
    role: 'superadmin',
    assignedCities: [],
    isActive: true,
  });

  console.log('Superadmin created successfully.');
  console.log('  username: superadmin');
  console.log('  password: SuperAdmin@123');
  console.log('Change these credentials before deploying to production.');

  await mongoose.disconnect();
};

seedAdmin().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
