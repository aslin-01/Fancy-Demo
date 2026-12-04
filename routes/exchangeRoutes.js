const express = require('express');
const router = express.Router();
const {
  createExchange,
  getAllExchanges,
  getExchangeById,
  verifyExchangeCode,
  updateExchangeStatus,
  selectReplacementProduct,
  deleteExchange,
  getExchangeStats,
} = require('../controllers/exchangeController');

// GET /api/exchanges/stats  — must come before /:id to avoid conflict
router.get('/stats', getExchangeStats);

// GET /api/exchanges/code/:code — verify Exchange ID before bill deduction
router.get('/code/:code', verifyExchangeCode);

// GET /api/exchanges        — list all (with ?status=&search=&orderNumber= filters)
// POST /api/exchanges       — create a new exchange request
router.route('/')
  .get(getAllExchanges)
  .post(createExchange);

// GET    /api/exchanges/:id        — get single by _id or requestNumber
// DELETE /api/exchanges/:id        — delete (admin cleanup)
router.route('/:id')
  .get(getExchangeById)
  .delete(deleteExchange);

// PUT /api/exchanges/:id/status    — update status (Accept / Reject / Return Received / Inspection / Exchanged)
router.put('/:id/status', updateExchangeStatus);

// PUT /api/exchanges/:id/select-replacement — customer selects >= originalAmount product & pays difference
router.put('/:id/select-replacement', selectReplacementProduct);

module.exports = router;

