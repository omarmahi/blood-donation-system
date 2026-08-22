const express = require('express');
const router = express.Router();
const BloodRequest = require('../models/BloodRequest');
const { setFlash } = require('../middleware/auth');

// GET blood request form
router.get('/new', (req, res) => {
  res.render('request_blood', { pageTitle: 'Request Blood' });
});

// POST blood request form
// POST blood request form
router.post('/new', async (req, res) => {
  try {
    const {
      patientName, bloodGroup, unitsNeeded,
      hospitalName, location, contactNumber, message
    } = req.body;
    const phonePattern = /^01[3-9]\d{8}$/;

    if (!patientName || !bloodGroup || !hospitalName || !location || !contactNumber) {
      setFlash(req, 'error', 'Please fill in all required fields, including the contact number.');
      return res.redirect('/requests/new');
    }

    if (!phonePattern.test(contactNumber.trim())) {
      setFlash(req, 'error', 'Please enter a valid 11-digit contact number (e.g. 01712345678).');
      return res.redirect('/requests/new');
    }

    await BloodRequest.create({
      patientName,
      bloodGroup,
      unitsNeeded: unitsNeeded && unitsNeeded > 0 ? unitsNeeded : 1,
      hospitalName,
      location,
      contactNumber,
      message,
      status: 'pending'
    });

    setFlash(req, 'success', 'Your blood request has been submitted. It will be visible publicly once an admin approves it.');
    res.redirect('/requests/new');
  } catch (err) {
    console.error(err);
    if (err.name === 'ValidationError') {
      const firstError = Object.values(err.errors)[0].message;
      setFlash(req, 'error', firstError);
    } else {
      setFlash(req, 'error', 'Something went wrong while submitting your request. Please try again.');
    }
    res.redirect('/requests/new');
  }
});

// GET publicly approved requests with filtering
router.get('/approved', async (req, res) => {
  try {
    const { bloodGroup, location } = req.query;
    const filter = { status: 'approved' };

    if (bloodGroup) filter.bloodGroup = bloodGroup;
    if (location) filter.location = { $regex: location, $options: 'i' };

    const requests = await BloodRequest.find(filter).sort({ createdAt: -1 });

    res.render('view_requests', {
      pageTitle: 'Approved Requests',
      requests,
      selectedBloodGroup: bloodGroup || '',
      selectedLocation: location || ''
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Something went wrong while loading requests.');
  }
});

module.exports = router;
