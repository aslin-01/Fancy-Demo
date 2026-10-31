const express = require('express');
const router = express.Router();
const {
  createExchange,
  getAllExchanges,
  getExchangeById,
  updateExchangeStatus,
  deleteExchange,
  getExchangeStats,
} = require('../controllers/exchangeController');

// GET /api/exchanges/stats  — must come before /:id to avoid conflict
router.get('/stats', getExchangeStats);

// GET /api/exchanges        — list all (with ?status=&search= filters)
// POST /api/exchanges       — create a new exchange request
router.route('/')
  .get(getAllExchanges)
  .post(createExchange);

// GET    /api/exchanges/:id        — get single by _id or requestNumber
// DELETE /api/exchanges/:id        — delete (admin cleanup)
router.route('/:id')
  .get(getExchangeById)
  .delete(deleteExchange);

// PUT /api/exchanges/:id/status    — update status (Approve / Reject / Exchanged)
router.put('/:id/status', updateExchangeStatus);

module.exports = router;

