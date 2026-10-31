const Exchange = require('../models/Exchange');

// ─── Helper: mark resolvedAt for terminal statuses ────────────────────────────
const terminalStatuses = ['Rejected', 'Exchanged'];

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Create a new exchange request (from customer or admin)
// @route   POST /api/exchanges
// @access  Public
// ─────────────────────────────────────────────────────────────────────────────
const createExchange = async (req, res) => {
  try {
    const {
      orderNumber,
      customerName,
      customerEmail,
      customerPhone,
      shippingCity,
      shippingState,
      productName,
      originalAmount,
      reason,
      description,
      requestedProduct,
    } = req.body;

    // Required field check
    if (!orderNumber || !customerName || !customerEmail || !productName || !originalAmount || !reason || !requestedProduct) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: orderNumber, customerName, customerEmail, productName, originalAmount, reason, requestedProduct',
      });
    }

    const exchange = await Exchange.create({
      orderNumber,
      customerName,
      customerEmail,
      customerPhone: customerPhone || '',
      shippingCity: shippingCity || '',
      shippingState: shippingState || '',
      productName,
      originalAmount: Number(originalAmount),
      reason,
      description: description || '',
      requestedProduct,
    });

    res.status(201).json({
      success: true,
      data: exchange,
      message: 'Exchange request submitted successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get all exchange requests (Admin) with optional status & search
// @route   GET /api/exchanges
// @access  Public (Admin panel)
// ─────────────────────────────────────────────────────────────────────────────
const getAllExchanges = async (req, res) => {
  try {
    const { status, search } = req.query;
    const query = {};

    if (status && status !== 'All') {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { requestNumber: { $regex: search, $options: 'i' } },
        { orderNumber:   { $regex: search, $options: 'i' } },
        { customerName:  { $regex: search, $options: 'i' } },
        { customerEmail: { $regex: search, $options: 'i' } },
        { productName:   { $regex: search, $options: 'i' } },
        { reason:        { $regex: search, $options: 'i' } },
      ];
    }

    const exchanges = await Exchange.find(query).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: exchanges.length,
      data: exchanges,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get a single exchange request by ID or requestNumber
// @route   GET /api/exchanges/:id
// @access  Public
// ─────────────────────────────────────────────────────────────────────────────
const getExchangeById = async (req, res) => {
  try {
    let exchange;

    // Try MongoDB ObjectId first
    if (req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      exchange = await Exchange.findById(req.params.id);
    }

    // Fall back to requestNumber lookup
    if (!exchange) {
      exchange = await Exchange.findOne({ requestNumber: req.params.id.toUpperCase() });
    }

    if (!exchange) {
      return res.status(404).json({ success: false, message: 'Exchange request not found' });
    }

    res.json({ success: true, data: exchange });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Update exchange request status (Admin action)
// @route   PUT /api/exchanges/:id/status
// @access  Public (Admin panel)
// ─────────────────────────────────────────────────────────────────────────────
const updateExchangeStatus = async (req, res) => {
  try {
    const { status, adminNotes } = req.body;

    const allowed = ['Pending Review', 'Approved', 'Rejected', 'Exchanged'];
    if (!status || !allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed values: ${allowed.join(', ')}`,
      });
    }

    let exchange;
    if (req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      exchange = await Exchange.findById(req.params.id);
    }
    if (!exchange) {
      exchange = await Exchange.findOne({ requestNumber: req.params.id.toUpperCase() });
    }

    if (!exchange) {
      return res.status(404).json({ success: false, message: 'Exchange request not found' });
    }

    exchange.status = status;

    if (adminNotes !== undefined) {
      exchange.adminNotes = adminNotes;
    }

    // Set resolvedAt for terminal statuses
    if (terminalStatuses.includes(status) && !exchange.resolvedAt) {
      exchange.resolvedAt = new Date();
    }

    const updated = await exchange.save();

    res.json({
      success: true,
      data: updated,
      message: `Exchange request updated to "${status}"`,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Delete an exchange request (Admin only — for cleanup)
// @route   DELETE /api/exchanges/:id
// @access  Public (Admin panel)
// ─────────────────────────────────────────────────────────────────────────────
const deleteExchange = async (req, res) => {
  try {
    let exchange;
    if (req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      exchange = await Exchange.findById(req.params.id);
    }
    if (!exchange) {
      exchange = await Exchange.findOne({ requestNumber: req.params.id.toUpperCase() });
    }

    if (!exchange) {
      return res.status(404).json({ success: false, message: 'Exchange request not found' });
    }

    await exchange.deleteOne();

    res.json({
      success: true,
      message: `Exchange request ${exchange.requestNumber} deleted`,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// @desc    Get exchange stats summary (for dashboard)
// @route   GET /api/exchanges/stats
// @access  Public (Admin panel)
// ─────────────────────────────────────────────────────────────────────────────
const getExchangeStats = async (req, res) => {
  try {
    const [total, pending, approved, rejected, exchanged] = await Promise.all([
      Exchange.countDocuments(),
      Exchange.countDocuments({ status: 'Pending Review' }),
      Exchange.countDocuments({ status: 'Approved' }),
      Exchange.countDocuments({ status: 'Rejected' }),
      Exchange.countDocuments({ status: 'Exchanged' }),
    ]);

    res.json({
      success: true,
      data: { total, pending, approved, rejected, exchanged },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createExchange,
  getAllExchanges,
  getExchangeById,
  updateExchangeStatus,
  deleteExchange,
  getExchangeStats,
};

