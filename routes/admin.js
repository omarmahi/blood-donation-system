const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const Admin = require('../models/Admin');
const Donor = require('../models/Donor');
const BloodRequest = require('../models/BloodRequest');
const { requireAdminLogin, setFlash } = require('../middleware/auth');
const { getEligibility } = require('../utils/donorUtils');

// ---------- LOGIN ----------
router.get('/login', (req, res) => {
  if (req.session.adminId) return res.redirect('/admin/dashboard');
  res.render('admin/login', { pageTitle: 'Admin Login' });
});

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const admin = await Admin.findOne({ username });

    if (admin && await bcrypt.compare(password, admin.password)) {
      req.session.adminId = admin._id;
      req.session.adminUsername = admin.username;
      return res.redirect('/admin/dashboard');
    }

    setFlash(req, 'error', 'Invalid username or password.');
    res.redirect('/admin/login');
  } catch (err) {
    console.error(err);
    setFlash(req, 'error', 'Login failed. Please try again.');
    res.redirect('/admin/login');
  }
});

router.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/admin/login');
  });
});

// ---------- DASHBOARD ----------
router.get('/dashboard', requireAdminLogin, async (req, res) => {
  try {
    const totalDonors = await Donor.countDocuments();
    const pendingRequests = await BloodRequest.countDocuments({ status: 'pending' });
    const approvedRequests = await BloodRequest.countDocuments({ status: 'approved' });
    const rejectedRequests = await BloodRequest.countDocuments({ status: 'rejected' });

    res.render('admin/dashboard', {
      pageTitle: 'Admin Dashboard',
      totalDonors,
      pendingRequests,
      approvedRequests,
      rejectedRequests
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Something went wrong loading the dashboard.');
  }
});

// ---------- MANAGE REQUESTS ----------
router.get('/requests', requireAdminLogin, async (req, res) => {
  try {
    const status = req.query.status || 'all';
    const filter = ['pending', 'approved', 'rejected'].includes(status) ? { status } : {};

    const requests = await BloodRequest.find(filter).sort({ createdAt: -1 });

    res.render('admin/manage_requests', {
      pageTitle: 'Manage Requests',
      requests,
      currentFilter: status
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Something went wrong loading requests.');
  }
});

router.post('/requests/:id/approve', requireAdminLogin, async (req, res) => {
  await BloodRequest.findByIdAndUpdate(req.params.id, { status: 'approved' });
  setFlash(req, 'success', 'Request approved.');
  res.redirect('back');
});

router.post('/requests/:id/reject', requireAdminLogin, async (req, res) => {
  await BloodRequest.findByIdAndUpdate(req.params.id, { status: 'rejected' });
  setFlash(req, 'success', 'Request rejected.');
  res.redirect('back');
});

router.post('/requests/:id/delete', requireAdminLogin, async (req, res) => {
  await BloodRequest.findByIdAndDelete(req.params.id);
  setFlash(req, 'success', 'Request deleted.');
  res.redirect('back');
});

// ---------- MANAGE DONORS ----------
router.get('/donors', requireAdminLogin, async (req, res) => {
  try {
    const donorsRaw = await Donor.find().sort({ createdAt: -1 });

    
    const donors = donorsRaw.map(d => {
      const { eligible, eligibleFrom } = getEligibility(d.lastDonationDate);
      return { ...d.toObject(), eligible, eligibleFrom };
    });

    res.render('admin/manage_donors', {
      pageTitle: 'Manage Donors',
      donors
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Something went wrong loading donors.');
  }
});

router.post('/donors/:id/mark-donated', requireAdminLogin, async (req, res) => {
  await Donor.findByIdAndUpdate(req.params.id, { lastDonationDate: new Date() });
  setFlash(req, 'success', 'Donor marked as donated today. 90-day cooldown started.');
  res.redirect('/admin/donors');
});

router.post('/donors/:id/delete', requireAdminLogin, async (req, res) => {
  await Donor.findByIdAndDelete(req.params.id);
  setFlash(req, 'success', 'Donor deleted.');
  res.redirect('/admin/donors');
});

module.exports = router;