const express = require('express');
const router = express.Router();
const {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
  getMyOrders,
} = require('../controllers/orderController');
const { optionalCustomerAuth } = require('../middleware/authMiddleware');
router.route('/')
  .post(optionalCustomerAuth, createOrder)
  .get(getAllOrders);

router.get('/myorders', getMyOrders);
router.get('/:id', getOrderById);
router.put('/:id/status', updateOrderStatus);
router.put('/:id/cancel', cancelOrder);

module.exports = router;
