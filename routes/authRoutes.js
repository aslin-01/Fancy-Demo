const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  adminCheckEmail,
  adminSendOtp,
  adminOtpLogin,
  adminVerifyOtp,
  adminVerifyOtpAndSetPassword,
  getUserProfile,
  getCustomers,
  verifyWebsiteAccess,
  getAuthorizedUsers,
  createAuthorizedUser,
  updateUserAccess,
  deleteAuthorizedUser,
} = require('../controllers/authController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// Standard Auth
router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/admin-check-email', adminCheckEmail);
router.post('/admin-send-otp', adminSendOtp);
router.post('/admin-otp-login', adminOtpLogin);
router.post('/admin-verify-otp', adminVerifyOtp);
router.post('/admin-verify-otp-set-password', adminVerifyOtpAndSetPassword);
router.get('/profile', protect, getUserProfile);
router.get('/customers', getCustomers);

// Website Entry Access Verification (Public endpoint for storefront)
router.get('/verify-access', verifyWebsiteAccess);
router.post('/verify-access', verifyWebsiteAccess);

// Authorized User Management (Admin & Store setup)
router.route('/authorized-users')
  .get(getAuthorizedUsers)
  .post(createAuthorizedUser);

router.route('/authorized-users/:id')
  .put(updateUserAccess)
  .delete(deleteAuthorizedUser);

module.exports = router;
