const Order = require('../models/Order');
const Product = require('../models/Product');
const Exchange = require('../models/Exchange');
const {
  notifyOwnerOrderPlaced,
  notifyOwnerOrderCancelled,
} = require('../utils/ownerNotificationEmail');

// @desc    Create new order (from website checkout or admin)
// @route   POST /api/orders
// @access  Public
const createOrder = async (req, res) => {
  try {
    const {
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      items,
      subtotal,
      shippingFee,
      totalAmount,
      paymentMethod,
      paymentStatus,
      exchangeId,
      notes,
    } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Order must contain at least one item' });
    }

    const numericSubtotal = Number(subtotal || 0);
    let numericShipping = Number(shippingFee || 0);
    let finalTotal = Number(totalAmount || 0);
    let appliedExchange = null;
    let exchangeCreditUsed = 0;

    if (exchangeId) {
      const cleanCode = String(exchangeId).trim().toUpperCase();
      appliedExchange = await Exchange.findOne({ exchangeId: cleanCode });
      if (!appliedExchange) {
        return res.status(404).json({
          success: false,
          message: `Exchange ID "${cleanCode}" not found.`,
        });
      }
      if (appliedExchange.status !== 'Selection Unlocked') {
        return res.status(400).json({
          success: false,
          message: `Exchange ID "${cleanCode}" cannot be applied (status: ${appliedExchange.status}).`,
        });
      }
      const credit = Number(appliedExchange.originalAmount || 0);
      if (numericSubtotal < credit) {
        return res.status(400).json({
          success: false,
          message: `Order items total (₹${numericSubtotal}) must be at least ₹${credit} to redeem Exchange ID ${cleanCode}.`,
        });
      }
      exchangeCreditUsed = credit;
      numericShipping = 0;
      finalTotal = Math.max(0, numericSubtotal - credit);
    }

    // Generate unique order number (e.g. VK-83749201)
    const orderNumber = 'VK-' + Math.floor(10000000 + Math.random() * 90000000);

    const order = await Order.create({
      orderNumber,
      user: req.customer?._id || (req.user ? req.user._id : null),
      customerName,
      customerEmail: req.customer?.email || customerEmail,
      customerPhone,
      shippingAddress,
      items,
      subtotal: numericSubtotal,
      shippingFee: numericShipping,
      totalAmount: finalTotal,
      exchangeId: appliedExchange ? appliedExchange.exchangeId : '',
      exchangeCreditUsed,
      paymentMethod: paymentMethod || 'upi',
      paymentStatus:
        finalTotal === 0
          ? 'Paid'
          : paymentStatus && ['Pending', 'Paid', 'Failed'].includes(paymentStatus)
            ? paymentStatus
            : paymentMethod === 'cod'
              ? 'Pending'
              : 'Paid',
      orderStatus: appliedExchange ? 'Processing' : 'Pending',
      notes: appliedExchange
        ? `${notes ? `${notes} | ` : ''}Exchange ID ${appliedExchange.exchangeId} redeemed (-₹${exchangeCreditUsed.toLocaleString('en-IN')})`
        : notes || '',
    });

    // Decrement product stock
    for (const item of items) {
      if (item.product) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stockCount: -item.qty },
        });
      }
    }

    let updatedExchange = null;
    if (appliedExchange) {
      const replacementSummary = items
        .map((it) => `${it.name} (×${it.qty || 1})`)
        .join(', ');
      appliedExchange.status = 'Replacement Ordered';
      appliedExchange.replacementOrderNumber = order.orderNumber;
      appliedExchange.replacementProductId = String(items[0]?.productId || '');
      appliedExchange.replacementProductName = replacementSummary;
      appliedExchange.replacementProductImage = String(items[0]?.image || '');
      appliedExchange.replacementAmount = numericSubtotal;
      appliedExchange.requestedProduct = `${replacementSummary} (₹${numericSubtotal.toLocaleString('en-IN')})`;
      appliedExchange.extraAmountPaid = finalTotal;
      appliedExchange.extraPaymentMethod = finalTotal > 0 ? (paymentMethod || 'upi') : '';
      appliedExchange.extraPaymentStatus = finalTotal > 0 ? 'Paid' : 'Not Required';
      appliedExchange.extraPaymentRef = finalTotal > 0 ? (notes || order.orderNumber) : order.orderNumber;
      appliedExchange.replacementSelectedAt = new Date();
      updatedExchange = await appliedExchange.save();
    }

    notifyOwnerOrderPlaced(order, { exchange: updatedExchange }).catch(() => {});

    res.status(201).json({
      success: true,
      data: order,
      exchange: updatedExchange,
      message: appliedExchange
        ? `Exchange order placed with ${appliedExchange.exchangeId}!`
        : 'Order placed successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all orders (Admin only) with search & status filter
// @route   GET /api/orders
// @access  Private/Admin
const getAllOrders = async (req, res) => {
  try {
    const { status, search } = req.query;
    const query = {};

    if (status && status !== 'All') {
      query.orderStatus = status;
    }

    if (search) {
      query.$or = [
        { orderNumber: { $regex: search, $options: 'i' } },
        { customerName: { $regex: search, $options: 'i' } },
        { customerEmail: { $regex: search, $options: 'i' } },
        { customerPhone: { $regex: search, $options: 'i' } },
      ];
    }

    const orders = await Order.find(query).sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Public / Private
const getOrderById = async (req, res) => {
  try {
    let order;
    if (req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      order = await Order.findById(req.params.id);
    }
    if (!order) {
      order = await Order.findOne({ orderNumber: req.params.id.toUpperCase() });
    }

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update order status & tracking (Admin only)
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus, trackingNumber, paymentStatus } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (orderStatus) {
      if (orderStatus === 'Delivered' && (order.orderStatus !== 'Delivered' || !order.deliveredAt)) {
        order.deliveredAt = new Date();
      }
      order.orderStatus = orderStatus;
    }
    if (trackingNumber !== undefined) order.trackingNumber = trackingNumber;
    if (paymentStatus) order.paymentStatus = paymentStatus;

    const updatedOrder = await order.save();

    notifyOwnerOrderCancelled(updatedOrder, {
      reason,
      exchange: createdExchange,
    }).catch(() => {});

    res.json({
      success: true,
      data: updatedOrder,
      message: `Order status updated to ${order.orderStatus}`,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Cancel an order (Customer / Admin) if not shipped or delivered
// @route   PUT /api/orders/:id/cancel
// @access  Public / Private
const cancelOrder = async (req, res) => {
  try {
    let order;
    if (req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      order = await Order.findById(req.params.id);
    }
    if (!order) {
      order = await Order.findOne({ orderNumber: req.params.id.toUpperCase() });
    }

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (['Shipped', 'Delivered'].includes(order.orderStatus)) {
      return res.status(400).json({
        success: false,
        message: `Order cannot be cancelled because it is already ${order.orderStatus}.`,
      });
    }

    if (order.orderStatus === 'Cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Order is already cancelled.',
      });
    }

    const reason = String(req.body?.reason || '').trim();
    const creditAmount =
      Number(order.totalAmount || 0) + Number(order.exchangeCreditUsed || 0);
    const shouldIssueExchangeCredit =
      order.paymentStatus === 'Paid' && creditAmount > 0;

    order.orderStatus = 'Cancelled';
    let createdExchange = null;

    if (shouldIssueExchangeCredit) {
      // Keep paymentStatus as Paid (full paid amount becomes Exchange ID credit)
      let exchangeId = '';
      for (let i = 0; i < 12; i += 1) {
        const candidate = `EXID-${Math.floor(100000 + Math.random() * 900000)}`;
        const exists = await Exchange.exists({ exchangeId: candidate });
        if (!exists) {
          exchangeId = candidate;
          break;
        }
      }
      if (!exchangeId) {
        exchangeId = `EXID-${Date.now().toString().slice(-6)}`;
      }

      const items = Array.isArray(order.items) ? order.items : [];
      const firstItem = items[0] || {};
      const totalQty = items.reduce((sum, it) => sum + Math.max(1, Number(it.qty || 1)), 0) || 1;
      const summaryName =
        items.length > 0
          ? items.map((it) => `${it.name}${Number(it.qty || 1) > 1 ? ` (×${it.qty})` : ''}`).join(', ')
          : `Cancelled Order ${order.orderNumber}`;

      createdExchange = await Exchange.create({
        exchangeId,
        order: order._id,
        orderNumber: order.orderNumber,
        customerName: order.customerName,
        customerEmail: order.customerEmail,
        customerPhone: order.customerPhone || '',
        shippingCity: order.shippingAddress?.city || '',
        shippingState: order.shippingAddress?.state || '',
        originalProductId: String(firstItem.productId || firstItem.product || ''),
        productName: summaryName,
        itemImage: firstItem.image || '',
        qty: totalQty,
        originalAmount: creditAmount,
        selectedItems: items.map((it) => {
          const qty = Math.max(1, Number(it.qty || 1));
          const unitPrice = Number(it.price || 0);
          return {
            productId: String(it.productId || it.product || ''),
            productName: String(it.name || 'Saree').trim(),
            itemImage: String(it.image || ''),
            qty,
            unitPrice,
            lineTotal: unitPrice * qty,
          };
        }),
        reason: 'Other',
        description: reason
          ? `Auto-generated Exchange ID on order cancellation: ${reason}`
          : 'Auto-generated Exchange ID on order cancellation.',
        adminNotes: `Full paid credit (₹${creditAmount.toLocaleString('en-IN')}) issued automatically upon pre-dispatch cancellation of order ${order.orderNumber}.`,
        status: 'Selection Unlocked',
        verifiedAt: new Date(),
      });

      order.exchangeId = createdExchange.exchangeId;
    }

    if (reason) {
      order.notes = order.notes
        ? `${order.notes} | Cancelled: ${reason}`
        : `Cancelled: ${reason}`;
    }
    if (createdExchange) {
      order.notes = order.notes
        ? `${order.notes} | Exchange ID Issued: ${createdExchange.exchangeId} (₹${creditAmount.toLocaleString('en-IN')})`
        : `Exchange ID Issued: ${createdExchange.exchangeId} (₹${creditAmount.toLocaleString('en-IN')})`;
    }

    // Restore product stock if product ObjectIds were stored
    for (const item of order.items || []) {
      if (item.product) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stockCount: item.qty || 1 },
        });
      }
    }

    const updatedOrder = await order.save();

    notifyOwnerOrderCancelled(updatedOrder, {
      reason,
      exchange: createdExchange,
    }).catch(() => {});

    res.json({
      success: true,
      data: updatedOrder,
      exchange: createdExchange,
      message: createdExchange
        ? `Order cancelled. Exchange ID ${createdExchange.exchangeId} issued for ₹${creditAmount.toLocaleString('en-IN')}.`
        : 'Order cancelled successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get logged in user orders
// @route   GET /api/orders/myorders
// @access  Private
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      $or: [{ user: req.user._id }, { customerEmail: req.user.email }],
    }).sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder,
  getMyOrders,
};
