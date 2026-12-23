const crypto = require('crypto');
const Razorpay = require('razorpay');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Exchange = require('../models/Exchange');
const { notifyOwnerOrderPlaced } = require('../utils/ownerNotificationEmail');

const FREE_SHIPPING_THRESHOLD = 5000;
const STANDARD_SHIPPING_FEE = 149;

function getRazorpayCredentials() {
  const keyId = String(process.env.RAZORPAY_KEY_ID || '').trim();
  const keySecret = String(process.env.RAZORPAY_KEY_SECRET || '').trim();
  return { keyId, keySecret };
}

function getRazorpayClient() {
  const { keyId, keySecret } = getRazorpayCredentials();
  if (!keyId || !keySecret) return null;
  return {
    keyId,
    keySecret,
    client: new Razorpay({ key_id: keyId, key_secret: keySecret }),
  };
}

function timingSafeEqualHex(a, b) {
  const strA = String(a || '').trim().toLowerCase();
  const strB = String(b || '').trim().toLowerCase();
  if (!strA || !strB || strA.length !== strB.length) return false;
  return crypto.timingSafeEqual(Buffer.from(strA, 'utf8'), Buffer.from(strB, 'utf8'));
}

function verifyCheckoutSignature(orderId, paymentId, signature, keySecret) {
  const expected = crypto
    .createHmac('sha256', keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  return timingSafeEqualHex(expected, signature);
}

function normalizePaymentMethod(method, fallback = 'upi') {
  const normalized = String(method || '').trim().toLowerCase();
  if (['upi', 'card', 'netbanking'].includes(normalized)) return normalized;
  return ['upi', 'card', 'netbanking'].includes(fallback) ? fallback : 'upi';
}

async function resolveAuthoritativeOrderSummary(rawItems, exchangeId = '') {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    const err = new Error('Order must contain at least one item.');
    err.statusCode = 400;
    throw err;
  }

  const resolvedItems = [];
  let subtotal = 0;

  for (const item of rawItems) {
    const qty = Math.max(1, parseInt(item?.qty, 10) || 1);
    const rawId = String(item?.productId || item?._id || item?.id || '').trim();
    const rawSku = String(item?.sku || '').trim().toUpperCase();

    let dbProduct = null;
    if (rawId && /^[0-9a-fA-F]{24}$/.test(rawId)) {
      dbProduct = await Product.findById(rawId);
    }
    if (!dbProduct && rawSku) {
      dbProduct = await Product.findOne({ sku: rawSku });
    }
    if (!dbProduct && rawId) {
      dbProduct = await Product.findOne({ sku: rawId.toUpperCase() });
    }

    if (dbProduct) {
      if (dbProduct.inStock === false || Number(dbProduct.stockCount || 0) < qty) {
        const err = new Error(`${dbProduct.name} does not have enough stock available.`);
        err.statusCode = 400;
        throw err;
      }
      const unitPrice = Number(dbProduct.price || 0);
      subtotal += unitPrice * qty;
      resolvedItems.push({
        product: dbProduct._id,
        productId: String(rawId || dbProduct._id),
        name: dbProduct.name,
        image: item?.image || dbProduct.image || '',
        price: unitPrice,
        qty,
        sku: dbProduct.sku || rawSku,
      });
    } else {
      const unitPrice = Number(item?.price || 0);
      if (unitPrice <= 0) {
        const err = new Error(`Unable to verify price for "${item?.name || 'item'}".`);
        err.statusCode = 400;
        throw err;
      }
      subtotal += unitPrice * qty;
      resolvedItems.push({
        productId: rawId || rawSku || 'item',
        name: String(item?.name || 'Saree').trim(),
        image: String(item?.image || ''),
        price: unitPrice,
        qty,
        sku: rawSku,
      });
    }
  }

  let appliedExchange = null;
  let exchangeCreditUsed = 0;

  if (exchangeId) {
    const cleanCode = String(exchangeId).trim().toUpperCase();
    appliedExchange = await Exchange.findOne({ exchangeId: cleanCode });
    if (!appliedExchange) {
      const err = new Error(`Exchange ID "${cleanCode}" not found.`);
      err.statusCode = 404;
      throw err;
    }
    if (appliedExchange.status !== 'Selection Unlocked') {
      const err = new Error(
        `Exchange ID "${cleanCode}" cannot be applied (status: ${appliedExchange.status}).`
      );
      err.statusCode = 400;
      throw err;
    }
    const credit = Number(appliedExchange.originalAmount || 0);
    if (subtotal < credit) {
      const err = new Error(
        `Order items total (₹${subtotal}) must be at least ₹${credit} to redeem Exchange ID ${cleanCode}.`
      );
      err.statusCode = 400;
      throw err;
    }
    exchangeCreditUsed = credit;
  }

  const shippingFee =
    subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 || Boolean(appliedExchange)
      ? 0
      : STANDARD_SHIPPING_FEE;

  const finalTotal = Math.max(0, subtotal + shippingFee - exchangeCreditUsed);

  return {
    resolvedItems,
    subtotal,
    shippingFee,
    exchangeCreditUsed,
    finalTotal,
    appliedExchange,
  };
}

async function findExchangeByIdentifier(identifier) {
  const raw = String(identifier || '').trim();
  if (!raw) return null;
  if (/^[0-9a-fA-F]{24}$/.test(raw)) {
    const byId = await Exchange.findById(raw);
    if (byId) return byId;
  }
  const upper = raw.toUpperCase();
  return (
    (await Exchange.findOne({ requestNumber: upper })) ||
    (await Exchange.findOne({ exchangeId: upper }))
  );
}

// @desc    Return whether Razorpay live/test checkout is configured
// @route   GET /api/payments/config
// @access  Public
const getPaymentConfig = (req, res) => {
  res.set('Cache-Control', 'no-store');
  const { keyId, keySecret } = getRazorpayCredentials();
  const enabled = Boolean(keyId && keySecret);
  return res.json({
    success: true,
    enabled,
    keyId: enabled ? keyId : '',
    currency: 'INR',
  });
};

// @desc    Create a server-verified Razorpay order for Cart / Buy Now Checkout
// @route   POST /api/payments/create-order
// @access  Public / Optional Customer Auth
const createRazorpayOrder = async (req, res) => {
  try {
    const rzp = getRazorpayClient();
    if (!rzp) {
      return res.status(503).json({
        success: false,
        message: 'Razorpay is not configured on the server yet.',
      });
    }

    const { items, exchangeId, customerEmail } = req.body || {};
    const summary = await resolveAuthoritativeOrderSummary(items, exchangeId);

    if (summary.finalTotal <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Order total is ₹0; place this exchange order without online payment.',
      });
    }

    const amountPaise = Math.round(summary.finalTotal * 100);
    const receipt = `cf_ord_${Date.now()}`.slice(0, 40);

    const razorpayOrder = await rzp.client.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt,
      notes: {
        customerEmail: String(req.customer?.email || customerEmail || ''),
        exchangeId: summary.appliedExchange?.exchangeId || '',
      },
    });

    return res.status(201).json({
      success: true,
      data: {
        razorpayOrderId: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        keyId: rzp.keyId,
        subtotal: summary.subtotal,
        shippingFee: summary.shippingFee,
        exchangeCreditUsed: summary.exchangeCreditUsed,
        finalTotal: summary.finalTotal,
      },
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Could not initialize Razorpay order.',
    });
  }
};

// @desc    Verify Razorpay checkout signature, confirm payment, and create MongoDB Order
// @route   POST /api/payments/verify
// @access  Public / Optional Customer Auth
const verifyRazorpayPayment = async (req, res) => {
  try {
    const rzp = getRazorpayClient();
    if (!rzp) {
      return res.status(503).json({
        success: false,
        message: 'Razorpay is not configured on the server yet.',
      });
    }

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      items,
      exchangeId,
      paymentMethod,
      notes,
    } = req.body || {};

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: 'Missing Razorpay payment verification parameters.',
      });
    }

    // Idempotency guard so retries never duplicate orders or stock deductions
    const existingOrder = await Order.findOne({ razorpayPaymentId: razorpay_payment_id });
    if (existingOrder) {
      return res.json({
        success: true,
        duplicate: true,
        data: existingOrder,
        message: 'Payment already verified.',
      });
    }

    if (!verifyCheckoutSignature(razorpay_order_id, razorpay_payment_id, razorpay_signature, rzp.keySecret)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Razorpay payment signature.',
      });
    }

    const summary = await resolveAuthoritativeOrderSummary(items, exchangeId);
    const expectedPaise = Math.round(summary.finalTotal * 100);

    // Fetch live Razorpay payment state to confirm amount & capture status
    const fetchedPayment = await rzp.client.payments.fetch(razorpay_payment_id);
    if (
      !fetchedPayment ||
      fetchedPayment.order_id !== razorpay_order_id ||
      !['captured', 'authorized'].includes(fetchedPayment.status) ||
      Number(fetchedPayment.amount) !== expectedPaise
    ) {
      return res.status(400).json({
        success: false,
        message: 'Razorpay payment verification failed or amount mismatched.',
      });
    }

    const resolvedMethod = normalizePaymentMethod(fetchedPayment.method, paymentMethod);
    const orderNumber = 'VK-' + Math.floor(10000000 + Math.random() * 90000000);
    const orderNotes = [
      notes ? String(notes).trim() : '',
      `Razorpay (${resolvedMethod.toUpperCase()}) Ref: ${razorpay_payment_id}`,
      summary.appliedExchange
        ? `Exchange ID ${summary.appliedExchange.exchangeId} redeemed (-₹${summary.exchangeCreditUsed.toLocaleString('en-IN')})`
        : '',
    ]
      .filter(Boolean)
      .join(' | ');

    const order = await Order.create({
      orderNumber,
      user: req.customer?._id || (req.user ? req.user._id : null),
      customerName,
      customerEmail: req.customer?.email || customerEmail,
      customerPhone,
      shippingAddress,
      items: summary.resolvedItems,
      subtotal: summary.subtotal,
      shippingFee: summary.shippingFee,
      totalAmount: summary.finalTotal,
      exchangeId: summary.appliedExchange ? summary.appliedExchange.exchangeId : '',
      exchangeCreditUsed: summary.exchangeCreditUsed,
      paymentMethod: resolvedMethod,
      paymentStatus: 'Paid',
      orderStatus: summary.appliedExchange ? 'Processing' : 'Pending',
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
      notes: orderNotes,
    });

    for (const item of summary.resolvedItems) {
      if (item.product) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stockCount: -item.qty },
        });
      }
    }

    let updatedExchange = null;
    if (summary.appliedExchange) {
      const replacementSummary = summary.resolvedItems
        .map((it) => `${it.name} (×${it.qty || 1})`)
        .join(', ');
      const ex = summary.appliedExchange;
      ex.status = 'Replacement Ordered';
      ex.replacementOrderNumber = order.orderNumber;
      ex.replacementProductId = String(summary.resolvedItems[0]?.productId || '');
      ex.replacementProductName = replacementSummary;
      ex.replacementProductImage = String(summary.resolvedItems[0]?.image || '');
      ex.replacementAmount = summary.subtotal;
      ex.requestedProduct = `${replacementSummary} (₹${summary.subtotal.toLocaleString('en-IN')})`;
      ex.extraAmountPaid = summary.finalTotal;
      ex.extraPaymentMethod = resolvedMethod;
      ex.extraPaymentStatus = 'Paid';
      ex.extraPaymentRef = razorpay_payment_id;
      ex.replacementSelectedAt = new Date();
      updatedExchange = await ex.save();
    }

    notifyOwnerOrderPlaced(order, { exchange: updatedExchange }).catch(() => {});

    return res.status(201).json({
      success: true,
      data: order,
      exchange: updatedExchange,
      paymentMethod: resolvedMethod,
      message: summary.appliedExchange
        ? `Exchange order placed & paid via Razorpay (${summary.appliedExchange.exchangeId})!`
        : 'Payment verified and order placed successfully!',
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Could not verify Razorpay payment.',
    });
  }
};

// @desc    Create a server-verified Razorpay order for Exchange extra balance
// @route   POST /api/payments/create-exchange-order
// @access  Public / Optional Customer Auth
const createExchangeRazorpayOrder = async (req, res) => {
  try {
    const rzp = getRazorpayClient();
    if (!rzp) {
      return res.status(503).json({
        success: false,
        message: 'Razorpay is not configured on the server yet.',
      });
    }

    const { exchangeIdentifier, replacementProductId, replacementAmount } = req.body || {};
    const exchange = await findExchangeByIdentifier(exchangeIdentifier);
    if (!exchange) {
      return res.status(404).json({ success: false, message: 'Exchange request not found.' });
    }
    if (exchange.status !== 'Selection Unlocked') {
      return res.status(400).json({
        success: false,
        message: `Replacement payment is unavailable in status "${exchange.status}".`,
      });
    }

    let authoritativePrice = Number(replacementAmount || 0);
    if (replacementProductId && /^[0-9a-fA-F]{24}$/.test(String(replacementProductId))) {
      const matched = await Product.findById(replacementProductId);
      if (matched) {
        if (matched.inStock === false || Number(matched.stockCount || 0) <= 0) {
          return res.status(400).json({
            success: false,
            message: `${matched.name} is currently out of stock.`,
          });
        }
        authoritativePrice = Number(matched.price || 0);
      }
    }

    const originalCredit = Number(exchange.originalAmount || 0);
    const extraAmount = Math.max(0, authoritativePrice - originalCredit);
    if (extraAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'No extra balance is required for this replacement product.',
      });
    }

    const razorpayOrder = await rzp.client.orders.create({
      amount: Math.round(extraAmount * 100),
      currency: 'INR',
      receipt: `cf_ex_${Date.now()}`.slice(0, 40),
      notes: {
        exchangeRequest: exchange.requestNumber,
        exchangeId: exchange.exchangeId || '',
      },
    });

    return res.status(201).json({
      success: true,
      data: {
        razorpayOrderId: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        keyId: rzp.keyId,
        extraAmount,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Could not initialize exchange Razorpay order.',
    });
  }
};

// @desc    Verify Razorpay payment for Exchange extra balance and finalize replacement
// @route   POST /api/payments/verify-exchange
// @access  Public / Optional Customer Auth
const verifyExchangeRazorpayPayment = async (req, res) => {
  try {
    const rzp = getRazorpayClient();
    if (!rzp) {
      return res.status(503).json({
        success: false,
        message: 'Razorpay is not configured on the server yet.',
      });
    }

    const {
      exchangeIdentifier,
      replacementProductId,
      replacementProductName,
      replacementProductImage,
      replacementAmount,
      paymentMethod,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body || {};

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: 'Missing Razorpay verification fields.',
      });
    }

    const exchange = await findExchangeByIdentifier(exchangeIdentifier);
    if (!exchange) {
      return res.status(404).json({ success: false, message: 'Exchange request not found.' });
    }
    if (exchange.extraPaymentRef === razorpay_payment_id) {
      return res.json({ success: true, duplicate: true, data: exchange });
    }
    if (exchange.status !== 'Selection Unlocked') {
      return res.status(400).json({
        success: false,
        message: `Replacement product selection is unavailable (status: ${exchange.status}).`,
      });
    }

    if (!verifyCheckoutSignature(razorpay_order_id, razorpay_payment_id, razorpay_signature, rzp.keySecret)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid Razorpay signature for exchange balance.',
      });
    }

    let authoritativePrice = Number(replacementAmount || 0);
    let matchedProduct = null;
    if (replacementProductId && /^[0-9a-fA-F]{24}$/.test(String(replacementProductId))) {
      matchedProduct = await Product.findById(replacementProductId);
      if (matchedProduct) {
        if (matchedProduct.inStock === false || Number(matchedProduct.stockCount || 0) <= 0) {
          return res.status(400).json({
            success: false,
            message: `${matchedProduct.name} is currently out of stock.`,
          });
        }
        authoritativePrice = Number(matchedProduct.price || 0);
      }
    }

    const originalCredit = Number(exchange.originalAmount || 0);
    if (authoritativePrice < originalCredit) {
      return res.status(400).json({
        success: false,
        message: `Replacement product price (₹${authoritativePrice}) cannot be lower than ₹${originalCredit}.`,
      });
    }

    const extraAmount = Math.max(0, authoritativePrice - originalCredit);
    const expectedPaise = Math.round(extraAmount * 100);

    const fetchedPayment = await rzp.client.payments.fetch(razorpay_payment_id);
    if (
      !fetchedPayment ||
      fetchedPayment.order_id !== razorpay_order_id ||
      !['captured', 'authorized'].includes(fetchedPayment.status) ||
      Number(fetchedPayment.amount) !== expectedPaise
    ) {
      return res.status(400).json({
        success: false,
        message: 'Razorpay payment verification failed or amount mismatched.',
      });
    }

    const resolvedMethod = normalizePaymentMethod(fetchedPayment.method, paymentMethod);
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
              name: String(replacementProductName || matchedProduct?.name || 'Replacement Saree').trim(),
              price: authoritativePrice,
              qty: 1,
              image: replacementProductImage || matchedProduct?.image || '',
            },
          ],
          subtotal: authoritativePrice,
          shippingFee: 0,
          totalAmount: extraAmount,
          paymentMethod: resolvedMethod,
          paymentStatus: 'Paid',
          orderStatus: 'Processing',
          razorpayOrderId: razorpay_order_id,
          razorpayPaymentId: razorpay_payment_id,
          razorpaySignature: razorpay_signature,
          notes: `Replacement order for Exchange ${exchange.requestNumber} (Original order ${exchange.orderNumber}, Credit ₹${originalCredit}, Extra paid ₹${extraAmount}, Razorpay Ref: ${razorpay_payment_id})`,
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
    exchange.replacementProductName = String(replacementProductName || matchedProduct?.name || '').trim();
    exchange.replacementProductImage = String(replacementProductImage || matchedProduct?.image || '');
    exchange.replacementAmount = authoritativePrice;
    exchange.requestedProduct = `${exchange.replacementProductName} (₹${authoritativePrice.toLocaleString('en-IN')})`;
    exchange.extraAmountPaid = extraAmount;
    exchange.extraPaymentMethod = resolvedMethod;
    exchange.extraPaymentStatus = 'Paid';
    exchange.extraPaymentRef = razorpay_payment_id;
    exchange.replacementOrderNumber = replacementOrderNumber;
    exchange.replacementSelectedAt = new Date();
    exchange.status = 'Replacement Ordered';

    const updated = await exchange.save();

    if (createdReplacementOrder) {
      notifyOwnerOrderPlaced(createdReplacementOrder, { exchange: updated }).catch(() => {});
    }

    return res.json({
      success: true,
      data: updated,
      message: `Paid ₹${extraAmount.toLocaleString('en-IN')} via Razorpay and confirmed replacement order!`,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Could not verify exchange Razorpay payment.',
    });
  }
};

// @desc    Razorpay server-to-server webhook for payment reconciliation
// @route   POST /api/payments/webhook
// @access  Public (verified via X-Razorpay-Signature)
const handleRazorpayWebhook = async (req, res) => {
  try {
    const webhookSecret = String(process.env.RAZORPAY_WEBHOOK_SECRET || '').trim();
    if (!webhookSecret) {
      return res.status(503).json({ success: false, message: 'Webhook secret not configured.' });
    }

    const signature = req.headers['x-razorpay-signature'];
    const rawBody = req.rawBody ? req.rawBody.toString('utf8') : JSON.stringify(req.body || {});
    const expected = crypto
      .createHmac('sha256', webhookSecret)
      .update(rawBody)
      .digest('hex');

    if (!timingSafeEqualHex(expected, signature)) {
      return res.status(400).json({ success: false, message: 'Invalid webhook signature.' });
    }

    const event = req.body?.event;
    const paymentEntity = req.body?.payload?.payment?.entity;

    if (paymentEntity?.order_id) {
      if (event === 'payment.captured') {
        await Order.updateMany(
          { razorpayOrderId: paymentEntity.order_id },
          {
            $set: {
              paymentStatus: 'Paid',
              razorpayPaymentId: paymentEntity.id || '',
            },
          }
        );
      } else if (event === 'payment.failed') {
        await Order.updateMany(
          { razorpayOrderId: paymentEntity.order_id, paymentStatus: 'Pending' },
          { $set: { paymentStatus: 'Failed' } }
        );
      }
    }

    return res.json({ received: true });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getPaymentConfig,
  createRazorpayOrder,
  verifyRazorpayPayment,
  createExchangeRazorpayOrder,
  verifyExchangeRazorpayPayment,
  handleRazorpayWebhook,
};
