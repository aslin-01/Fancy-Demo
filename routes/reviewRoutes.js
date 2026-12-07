const express = require('express');
const router = express.Router();
const {
  getProductReviews,
  submitProductReview,
  getAdminReviews,
  updateReviewStatus,
  deleteReview,
} = require('../controllers/reviewController');
const {
  protect,
  adminOnly,
  customerProtect,
  optionalCustomerAuth,
} = require('../middleware/authMiddleware');

// Admin moderation endpoints
router.get('/admin', protect, adminOnly, getAdminReviews);
router.put('/:id/status', protect, adminOnly, updateReviewStatus);
router.delete('/:id', protect, adminOnly, deleteReview);

// Storefront customer review endpoints
router.get('/product/:productId', optionalCustomerAuth, getProductReviews);
router.post('/', customerProtect, submitProductReview);

module.exports = router;
