const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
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
