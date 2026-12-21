const express = require('express');
const router = express.Router();
const {
  getPaymentConfig,
  createRazorpayOrder,
  verifyRazorpayPayment,
  createExchangeRazorpayOrder,
  verifyExchangeRazorpayPayment,
  handleRazorpayWebhook,
} = require('../controllers/paymentController');
const { optionalCustomerAuth } = require('../middleware/authMiddleware');

router.get('/config', getPaymentConfig);
router.post('/create-order', optionalCustomerAuth, createRazorpayOrder);
router.post('/verify', optionalCustomerAuth, verifyRazorpayPayment);
router.post('/create-exchange-order', optionalCustomerAuth, createExchangeRazorpayOrder);
router.post('/verify-exchange', optionalCustomerAuth, verifyExchangeRazorpayPayment);
router.post('/webhook', handleRazorpayWebhook);

module.exports = router;
