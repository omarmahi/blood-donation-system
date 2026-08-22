const mongoose = require('mongoose');

const bloodRequestSchema = new mongoose.Schema({
  patientName: { type: String, required: true, trim: true },
  bloodGroup: {
    type: String,
    required: true,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
  },
  unitsNeeded: { type: Number, default: 1, min: 1 },
  hospitalName: { type: String, required: true, trim: true },
  location: { type: String, required: true, trim: true },
  contactNumber: {
  type: String,
  required: [true, 'Contact number is required'],
  trim: true,
  match: [/^01[3-9]\d{8}$/, 'Please enter a valid 11-digit phone number (e.g. 01712345678)']
},
  message: { type: String, trim: true },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  }
}, { timestamps: true });

module.exports = mongoose.model('BloodRequest', bloodRequestSchema);
