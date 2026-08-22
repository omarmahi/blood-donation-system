const mongoose = require('mongoose');

const donorSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  bloodGroup: {
    type: String,
    required: true,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
  },
  phone: {
  type: String,
  required: [true, 'Phone number is required'],
  trim: true,
  match: [/^01[3-9]\d{8}$/, 'Please enter a valid 11-digit phone number (e.g. 01712345678)']
},
  email: { type: String, trim: true },
  location: { type: String, required: true, trim: true },
  lastDonationDate: { type: Date },
  available: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Donor', donorSchema);
