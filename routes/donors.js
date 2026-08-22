const express = require('express');
const router = express.Router();
const Donor = require('../models/Donor');
const { setFlash } = require('../middleware/auth');

// GET registration form
router.get('/register', (req, res) => {
  res.render('donor_register', { pageTitle: 'Donor Registration' });
});

// POST registration form
// POST registration form
router.post('/register', async (req, res) => {
  try {
    const { name, bloodGroup, phone, email, location, lastDonationDate, neverDonated } = req.body;
    const phonePattern = /^01[3-9]\d{8}$/;

    if (!name || !bloodGroup || !phone || !location) {
      setFlash(req, 'error', 'Please fill in all required fields, including your phone number.');
      return res.redirect('/donors/register');
    }

    if (!neverDonated && !lastDonationDate) {
      setFlash(req, 'error', 'Please provide your last donation date, or check "I have never donated blood before".');
      return res.redirect('/donors/register');
    }

    if (!phonePattern.test(phone.trim())) {
      setFlash(req, 'error', 'Please enter a valid 11-digit phone number (e.g. 01712345678).');
      return res.redirect('/donors/register');
    }

    await Donor.create({
      name,
      bloodGroup,
      phone,
      email,
      location,
     lastDonationDate: neverDonated ? undefined : lastDonationDate
    });

    setFlash(req, 'success', 'Thank you! You have been registered as a donor successfully.');
    res.redirect('/donors/register');
  } catch (err) {
    console.error(err);
    if (err.name === 'ValidationError') {
      const firstError = Object.values(err.errors)[0].message;
      setFlash(req, 'error', firstError);
    } else {
      setFlash(req, 'error', 'Something went wrong while registering. Please try again.');
    }
    res.redirect('/donors/register');
  }
});

// GET search donors with filtering
router.get('/search', async (req, res) => {
  try {
    const { bloodGroup, location } = req.query;
    const filter = { available: true };

    if (bloodGroup) filter.bloodGroup = bloodGroup;
    if (location) filter.location = { $regex: location, $options: 'i' };

    const donors = await Donor.find(filter).sort({ createdAt: -1 });

    res.render('search_donors', {
      pageTitle: 'Search Donors',
      donors,
      selectedBloodGroup: bloodGroup || '',
      selectedLocation: location || ''
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Something went wrong while searching donors.');
  }
});

module.exports = router;
