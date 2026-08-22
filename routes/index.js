const express = require('express');
const router = express.Router();
const Donor = require('../models/Donor');
const BloodRequest = require('../models/BloodRequest');

router.get('/', async (req, res) => {
  try {
    const totalDonors = await Donor.countDocuments({ available: true });
    const pendingRequests = await BloodRequest.countDocuments({ status: 'pending' });
    const approvedRequests = await BloodRequest.countDocuments({ status: 'approved' });

    res.render('index', {
      pageTitle: 'Home',
      totalDonors,
      pendingRequests,
      approvedRequests
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Something went wrong loading the home page.');
  }
});

module.exports = router;
