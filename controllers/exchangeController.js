const Exchange = require('../models/Exchange');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { notifyOwnerOrderPlaced } = require('../utils/ownerNotificationEmail');

const EXCHANGE_WINDOW_MS = 5 * 24 * 60 * 60 * 1000; // 5 days from delivery
const TERMINAL_STATUSES = ['Rejected', 'Inspection Rejected', 'Exchanged'];
const ALLOWED_STATUSES = [
  'Pending Review',
  'Approved',
  'Approved for Return',
  'Product Received',
  'Selection Unlocked',
  'Replacement Ordered',
  'Exchanged',
  'Rejected',
  'Inspection Rejected',
];

async function generateUniqueExchangeId() {
  for (let i = 0; i < 12; i += 1) {
    const candidate = `EXID-${Math.floor(100000 + Math.random() * 900000)}`;
    const exists = await Exchange.exists({ exchangeId: candidate });
    if (!exists) return candidate;
  }
  return `EXID-${Date.now().toString().slice(-6)}`;
}

async function findExchangeByIdentifier(idOrReq) {
  let exchange = null;
  if (idOrReq && String(idOrReq).match(/^[0-9a-fA-F]{24}$/)) {
    exchange = await Exchange.findById(idOrReq);
  }
  if (!exchange && idOrReq) {
    const clean = String(idOrReq).trim().toUpperCase();
    exchange = await Exchange.findOne({
      $or: [{ requestNumber: clean }, { exchangeId: clean }],
    });
  }
  return exchange;
}

// @desc    Create a new exchange request (within 5 days of Delivered status)
// @route   POST /api/exchanges
// @access  Public
const createExchange = async (req, res) => {
  try {
    const {
      orderNumber,
      customerName,
      customerEmail,
      customerPhone,
      shippingCity,
      shippingState,
      originalProductId,
      productName,
      itemImage,
      qty,
      originalAmount,
      selectedItems,
      deliveredAt: clientDeliveredAt,
      reason,
      description,
      proofImage,
    } = req.body;

    if (
      !orderNumber ||
      !customerName ||
      !customerEmail ||
      !productName ||
      originalAmount === undefined ||
      !reason
    ) {
      return res.status(400).json({
        success: false,
        message:
          'Missing required fields: orderNumber, customerName, customerEmail, productName, originalAmount, reason',
      });
    }

    const cleanOrderNumber = String(orderNumber).trim().toUpperCase();
    const normalizedItems = Array.isArray(selectedItems)
      ? selectedItems.map((it) => ({
          productId: String(it.productId || ''),
          productName: String(it.productName || '').trim(),
          itemImage: String(it.itemImage || ''),
          qty: Math.max(1, Number(it.qty || 1)),
          unitPrice: Number(it.unitPrice || 0),
          lineTotal: Number(it.lineTotal || Number(it.unitPrice || 0) * Math.max(1, Number(it.qty || 1))),
        }))
      : [];

    const requestedNames = normalizedItems.length
      ? normalizedItems.map((it) => it.productName).filter(Boolean)
      : [String(productName).trim()];

    // Prevent duplicate exchange requests for any item already in an exchange
    const existingExchanges = await Exchange.find({ orderNumber: cleanOrderNumber });
    for (const ex of existingExchanges) {
      const existingNames =
        Array.isArray(ex.selectedItems) && ex.selectedItems.length > 0
          ? ex.selectedItems.map((it) => String(it.productName || '').trim())
          : [String(ex.productName || '').trim()];
      const overlap = requestedNames.find((name) => existingNames.includes(name));
      if (overlap) {
        return res.status(400).json({
          success: false,
          message: `An exchange request (${ex.requestNumber}) already exists for "${overlap}" in this order.`,
        });
      }
    }

    const order = await Order.findOne({ orderNumber: cleanOrderNumber });
    let resolvedDeliveredAt = clientDeliveredAt ? new Date(clientDeliveredAt) : null;

    if (order) {
      if (order.orderStatus !== 'Delivered') {
        return res.status(400).json({
          success: false,
          message: `Exchange is only available once the order is Delivered (current status: ${order.orderStatus}).`,
        });
      }
      resolvedDeliveredAt = order.deliveredAt || order.updatedAt || order.createdAt;
      if (Date.now() > new Date(resolvedDeliveredAt).getTime() + EXCHANGE_WINDOW_MS) {
        return res.status(400).json({
          success: false,
          message: 'The 5-day exchange window from delivery has expired for this order.',
        });
      }
    }

    const exchange = await Exchange.create({
      order: order ? order._id : undefined,
      orderNumber: cleanOrderNumber,
      customerName,
      customerEmail,
      customerPhone: customerPhone || order?.customerPhone || '',
      shippingCity: shippingCity || order?.shippingAddress?.city || '',
      shippingState: shippingState || order?.shippingAddress?.state || '',
      originalProductId: originalProductId || '',
      productName: String(productName).trim(),
      itemImage: itemImage || '',
      qty: Number(qty || 1),
      originalAmount: Number(originalAmount),
      selectedItems: normalizedItems,
      deliveredAt: resolvedDeliveredAt,
      reason,
      description: description || '',
      proofImage: proofImage || '',
      requestedProduct: '',
      status: 'Pending Review',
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

// @desc    Get all exchange requests (Admin + Storefront filter)
// @route   GET /api/exchanges
// @access  Public
const getAllExchanges = async (req, res) => {
  try {
    const { status, search, orderNumber } = req.query;
    const query = {};

    if (status && status !== 'All') {
      query.status = status;
    }

    if (orderNumber) {
      query.orderNumber = String(orderNumber).trim().toUpperCase();
    }

    if (search) {
      query.$or = [
        { requestNumber: { $regex: search, $options: 'i' } },
        { exchangeId: { $regex: search, $options: 'i' } },
        { orderNumber: { $regex: search, $options: 'i' } },
        { customerName: { $regex: search, $options: 'i' } },
        { customerEmail: { $regex: search, $options: 'i' } },
        { productName: { $regex: search, $options: 'i' } },
        { replacementProductName: { $regex: search, $options: 'i' } },
        { reason: { $regex: search, $options: 'i' } },
      ];
    }

    const exchanges = await Exchange.find(query).sort({ createdAt: -1 });

    // Backfill exchangeId for any legacy unlocked/completed records that predate voucher generation
    for (const ex of exchanges) {
      if (
        ['Selection Unlocked', 'Replacement Ordered', 'Exchanged'].includes(ex.status) &&
        !ex.exchangeId
      ) {
        ex.exchangeId = await generateUniqueExchangeId();
        await ex.save();
      }
    }

    res.json({
      success: true,
      count: exchanges.length,
      data: exchanges,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single exchange request by _id or requestNumber
// @route   GET /api/exchanges/:id
// @access  Public
const getExchangeById = async (req, res) => {
  try {
    const exchange = await findExchangeByIdentifier(req.params.id);
    if (!exchange) {
      return res.status(404).json({ success: false, message: 'Exchange request not found' });
    }
    if (
      ['Selection Unlocked', 'Replacement Ordered', 'Exchanged'].includes(exchange.status) &&
      !exchange.exchangeId
    ) {
      exchange.exchangeId = await generateUniqueExchangeId();
      await exchange.save();
    }
    res.json({ success: true, data: exchange });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update exchange request status (Admin inspection & fulfillment steps)
// @route   PUT /api/exchanges/:id/status
// @access  Public (Admin panel)
const updateExchangeStatus = async (req, res) => {
  try {
    const { status, adminNotes, replacementTrackingNumber } = req.body;

    if (!status || !ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed values: ${ALLOWED_STATUSES.join(', ')}`,
      });
    }

    const exchange = await findExchangeByIdentifier(req.params.id);
    if (!exchange) {
      return res.status(404).json({ success: false, message: 'Exchange request not found' });
    }

    const now = new Date();
    exchange.status = status;

    if (adminNotes !== undefined) {
      exchange.adminNotes = String(adminNotes);
    }
    if (replacementTrackingNumber !== undefined) {
      exchange.replacementTrackingNumber = String(replacementTrackingNumber);
    }

    if ((status === 'Approved for Return' || status === 'Approved') && !exchange.approvedAt) {
      exchange.approvedAt = now;
    }
    if (status === 'Product Received' && !exchange.returnedAt) {
      exchange.returnedAt = now;
    }
    if (status === 'Selection Unlocked') {
      if (!exchange.verifiedAt) exchange.verifiedAt = now;
      if (!exchange.exchangeId) {
        exchange.exchangeId = await generateUniqueExchangeId();
      }
    }
    if (TERMINAL_STATUSES.includes(status) && !exchange.resolvedAt) {
      exchange.resolvedAt = now;
    }

    const updated = await exchange.save();

    if (createdReplacementOrder) {
      notifyOwnerOrderPlaced(createdReplacementOrder, { exchange: updated }).catch(() => {});
    }

    res.json({
      success: true,
      data: updated,
      message: `Exchange request updated to "${status}"`,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Customer selects replacement product (>= originalAmount) and pays extra balance if higher
// @route   PUT /api/exchanges/:id/select-replacement
// @access  Public (Customer after owner verification unlocks selection)
const selectReplacementProduct = async (req, res) => {
  try {
    const exchange = await findExchangeByIdentifier(req.params.id);
    if (!exchange) {
      return res.status(404).json({ success: false, message: 'Exchange request not found' });
    }

    if (exchange.status !== 'Selection Unlocked') {
      return res.status(400).json({
        success: false,
        message: `Replacement product selection is only available once your returned product reason has been verified by the owner (current status: ${exchange.status}).`,
      });
    }

    const {
      replacementProductId,
      replacementProductName,
      replacementProductImage,
      replacementAmount,
      paymentMethod,
      paymentRef,
    } = req.body;

    if (!replacementProductName || replacementAmount === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Replacement product name and price are required.',
      });
    }

    // Look up product price from DB if ObjectId exists; otherwise trust validated amount >= originalAmount
    let authoritativePrice = Number(replacementAmount);
    let matchedProduct = null;
    if (replacementProductId && String(replacementProductId).match(/^[0-9a-fA-F]{24}$/)) {
      matchedProduct = await Product.findById(replacementProductId);
      if (matchedProduct) {
        if (matchedProduct.inStock === false || matchedProduct.stockCount <= 0) {
          return res.status(400).json({
            success: false,
            message: `${matchedProduct.name} is currently out of stock.`,
          });
        }
        authoritativePrice = Number(matchedProduct.price);
      }
    }

    const originalCredit = Number(exchange.originalAmount || 0);
    if (authoritativePrice < originalCredit) {
      return res.status(400).json({
        success: false,
        message: `Replacement product price (₹${authoritativePrice}) cannot be lower than your original product value (₹${originalCredit}). Please choose a product of equal or higher price.`,
      });
    }

    const extraAmount = Math.max(0, authoritativePrice - originalCredit);

    if (extraAmount > 0 && !['upi', 'card', 'netbanking'].includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: 'Please complete payment for the extra balance amount via UPI, Card, or Net Banking.',
      });
    }

    // Create replacement order record linked to original order if available
    let replacementOrderNumber = `VK-EX-${Math.floor(100000 + Math.random() * 900000)}`;
    let createdReplacementOrder = null;
    if (exchange.order) {
      const originalOrder = await Order.findById(exchange.order);
      if (originalOrder) {
        const repOrder = await Order.create({
          orderNumber: replacementOrderNumber,
          user: originalOrder.user || null,
          customerName: originalOrder.customerName,
          customerEmail: originalOrder.customerEmail,
          customerPhone: originalOrder.customerPhone,
          shippingAddress: originalOrder.shippingAddress,
          items: [
            {
              product: matchedProduct ? matchedProduct._id : undefined,
              productId: String(replacementProductId || matchedProduct?._id || 'exchange-replacement'),
              name: String(replacementProductName).trim(),
              price: authoritativePrice,
              qty: 1,
              image: replacementProductImage || matchedProduct?.image || '',
            },
          ],
          subtotal: authoritativePrice,
          shippingFee: 0,
          totalAmount: extraAmount,
          paymentMethod: extraAmount > 0 ? paymentMethod : originalOrder.paymentMethod || 'upi',
          paymentStatus: 'Paid',
          orderStatus: 'Processing',
          notes: `Replacement order for Exchange ${exchange.requestNumber} (Original order ${exchange.orderNumber}, Credit ₹${originalCredit}, Extra paid ₹${extraAmount})`,
        });
        replacementOrderNumber = repOrder.orderNumber;
        createdReplacementOrder = repOrder;
      }
    }

    if (matchedProduct) {
      await Product.findByIdAndUpdate(matchedProduct._id, {
        $inc: { stockCount: -1 },
      });
    }

    exchange.replacementProductId = String(replacementProductId || '');
    exchange.replacementProductName = String(replacementProductName).trim();
    exchange.replacementProductImage = String(replacementProductImage || '');
    exchange.replacementAmount = authoritativePrice;
    exchange.requestedProduct = `${exchange.replacementProductName} (₹${authoritativePrice.toLocaleString('en-IN')})`;
    exchange.extraAmountPaid = extraAmount;
    exchange.extraPaymentMethod = extraAmount > 0 ? paymentMethod : '';
    exchange.extraPaymentStatus = extraAmount > 0 ? 'Paid' : 'Not Required';
    exchange.extraPaymentRef = extraAmount > 0 ? String(paymentRef || `EX${Date.now().toString().slice(-8)}`) : '';
    exchange.replacementOrderNumber = replacementOrderNumber;
    exchange.replacementSelectedAt = new Date();
    exchange.status = 'Replacement Ordered';

    const updated = await exchange.save();

    if (createdReplacementOrder) {
      notifyOwnerOrderPlaced(createdReplacementOrder, { exchange: updated }).catch(() => {});
    }

    res.json({
      success: true,
      data: updated,
      message:
        extraAmount > 0
          ? `Paid ₹${extraAmount.toLocaleString('en-IN')} difference and confirmed replacement product!`
          : 'Replacement product confirmed cleanly with zero extra charge!',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete an exchange request (Admin cleanup)
// @route   DELETE /api/exchanges/:id
// @access  Public
const deleteExchange = async (req, res) => {
  try {
    const exchange = await findExchangeByIdentifier(req.params.id);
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

// @desc    Get exchange stats summary (Admin dashboard)
// @route   GET /api/exchanges/stats
// @access  Public
const getExchangeStats = async (req, res) => {
  try {
    const [total, pending, approved, received, unlocked, ordered, exchanged, rejected] =
      await Promise.all([
        Exchange.countDocuments(),
        Exchange.countDocuments({ status: 'Pending Review' }),
        Exchange.countDocuments({ status: { $in: ['Approved for Return', 'Approved'] } }),
        Exchange.countDocuments({ status: 'Product Received' }),
        Exchange.countDocuments({ status: 'Selection Unlocked' }),
        Exchange.countDocuments({ status: 'Replacement Ordered' }),
        Exchange.countDocuments({ status: 'Exchanged' }),
        Exchange.countDocuments({ status: { $in: ['Rejected', 'Inspection Rejected'] } }),
      ]);

    res.json({
      success: true,
      data: { total, pending, approved, received, unlocked, ordered, exchanged, rejected },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Verify an Exchange ID code for checkout bill reduction
// @route   GET /api/exchanges/code/:code
// @access  Public
const verifyExchangeCode = async (req, res) => {
  try {
    const cleanCode = String(req.params.code || '').trim().toUpperCase();
    if (!cleanCode) {
      return res.status(400).json({ success: false, message: 'Please enter an Exchange ID.' });
    }

    const exchange = await Exchange.findOne({ exchangeId: cleanCode });
    if (!exchange) {
      return res.status(404).json({
        success: false,
        message: `Exchange ID "${cleanCode}" was not found. Please check your Exchange Timeline.`,
      });
    }

    if (['Replacement Ordered', 'Exchanged'].includes(exchange.status)) {
      return res.status(400).json({
        success: false,
        message: `Exchange ID "${cleanCode}" has already been used on order ${exchange.replacementOrderNumber || ''}.`,
      });
    }

    if (exchange.status !== 'Selection Unlocked') {
      return res.status(400).json({
        success: false,
        message: `Exchange ID "${cleanCode}" is not unlocked for checkout yet (status: ${exchange.status}).`,
      });
    }

    const cartSubtotal = Number(req.query.subtotal || 0);
    const minAmount = Number(exchange.originalAmount || 0);
    if (req.query.subtotal !== undefined && cartSubtotal < minAmount) {
      const shortfall = Math.max(0, minAmount - cartSubtotal);
      return res.status(400).json({
        success: false,
        message: `Order amount ₹${cartSubtotal.toLocaleString('en-IN')} is below your Exchange amount ₹${minAmount.toLocaleString('en-IN')}. Add ₹${shortfall.toLocaleString('en-IN')} more in products or quantity.`,
      });
    }

    res.json({
      success: true,
      data: exchange,
      message: `Exchange ID ${cleanCode} verified — ₹${minAmount.toLocaleString('en-IN')} credit available!`,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createExchange,
  getAllExchanges,
  getExchangeById,
  verifyExchangeCode,
  updateExchangeStatus,
  selectReplacementProduct,
  deleteExchange,
  getExchangeStats,
};
