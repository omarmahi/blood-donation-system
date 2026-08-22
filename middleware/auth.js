// Redirects to admin login if not authenticated
function requireAdminLogin(req, res, next) {
  if (req.session && req.session.adminId) {
    return next();
  }
  return res.redirect('/admin/login');
}

// Attaches flash message helpers + common template locals to every request
function commonLocals(req, res, next) {
  res.locals.flash = req.session.flash || null;
  delete req.session.flash;
  res.locals.isAdminLoggedIn = !!(req.session && req.session.adminId);
  res.locals.adminUsername = req.session ? req.session.adminUsername : null;
  res.locals.bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  res.locals.currentPath = req.path;
  next();
}

function setFlash(req, type, message) {
  req.session.flash = { type, message };
}

module.exports = { requireAdminLogin, commonLocals, setFlash };
