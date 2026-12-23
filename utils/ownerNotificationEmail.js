const nodemailer = require('nodemailer');

const formatINR = (amount) =>
  `₹${Number(amount || 0).toLocaleString('en-IN')}`;

const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const formatIST = (dateInput = new Date()) => {
  try {
    return new Date(dateInput).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return new Date().toISOString();
  }
};

function getMailerConfig() {
  const smtpUser = String(process.env.SMTP_USER || '').trim();
  const smtpPass = String(process.env.SMTP_PASS || '').replace(/\s+/g, '');
  const ownerEmail = String(
    process.env.OWNER_NOTIFY_EMAIL ||
      process.env.OWNER_EMAIL ||
      'cfhandlooms@gmail.com'
  ).trim();
  return { smtpUser, smtpPass, ownerEmail };
}

function createTransporter(smtpUser, smtpPass) {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });
}

function buildItemsRowsHtml(items = []) {
  if (!Array.isArray(items) || items.length === 0) {
    return '<tr><td colspan="3" style="padding:10px;color:#6E5D47;">No line items recorded</td></tr>';
  }
  return items
    .map((item) => {
      const qty = Math.max(1, Number(item?.qty || 1));
      const unitPrice = Number(item?.price || 0);
      const lineTotal = unitPrice * qty;
      return `
        <tr>
          <td style="padding:8px 10px;border-bottom:1px solid #EFE4D0;color:#12100D;">
            ${escapeHtml(item?.name || 'Saree')}
            ${item?.sku ? `<span style="color:#6E5D47;font-size:11px;"> (${escapeHtml(item.sku)})</span>` : ''}
          </td>
          <td style="padding:8px 10px;border-bottom:1px solid #EFE4D0;text-align:center;color:#4A3E2D;">×${qty}</td>
          <td style="padding:8px 10px;border-bottom:1px solid #EFE4D0;text-align:right;font-weight:600;color:#12100D;">${escapeHtml(formatINR(lineTotal))}</td>
        </tr>
      `;
    })
    .join('');
}

function wrapOwnerEmail({ badge, heading, accentBg = '#FAF7F2', bodyHtml }) {
  return `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #E6D5B8;border-radius:12px;overflow:hidden;background:#FFFFFF;">
      <div style="background:${accentBg};padding:20px 24px;border-bottom:1px solid #E6D5B8;">
        <p style="margin:0 0 6px 0;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:#8B5E0B;font-weight:700;">
          ${escapeHtml(badge)}
        </p>
        <h2 style="margin:0;color:#12100D;font-size:20px;">${escapeHtml(heading)}</h2>
      </div>
      <div style="padding:22px 24px;color:#12100D;font-size:13px;line-height:1.6;">
        ${bodyHtml}
      </div>
      <div style="background:#FAF7F2;padding:12px 24px;border-top:1px solid #E6D5B8;font-size:11px;color:#6E5D47;">
        CF Handlooms • Arumanai • Automated Store Notification (${escapeHtml(formatIST())} IST)
      </div>
    </div>
  `;
}

/**
 * Sends a non-blocking Gmail notification to the store owner when an order is placed.
 */
async function notifyOwnerOrderPlaced(order, { exchange = null } = {}) {
  try {
    if (!order) return { sent: false, reason: 'missing-order' };
    const { smtpUser, smtpPass, ownerEmail } = getMailerConfig();
    if (!smtpUser || !smtpPass || !ownerEmail) {
      console.log(
        `[CF Handlooms Owner Notify] New Order ${order.orderNumber} (${formatINR(order.totalAmount)}) — set SMTP_USER & SMTP_PASS in .env`
      );
      return { sent: false, reason: 'smtp-unconfigured' };
    }

    const addr = order.shippingAddress || {};
    const formattedAddress = [addr.address, addr.city, addr.state, addr.pin]
      .filter(Boolean)
      .join(', ');

    const bodyHtml = `
      <p style="margin-top:0;">A customer has placed a new order on <strong>CF Handlooms</strong>.</p>
      <table style="width:100%;border-collapse:collapse;margin:12px 0;background:#FAF7F2;border:1px solid #E6D5B8;border-radius:8px;">
        <tr>
          <td style="padding:8px 12px;color:#6E5D47;">Order ID</td>
          <td style="padding:8px 12px;font-weight:700;text-align:right;">${escapeHtml(order.orderNumber)}</td>
        </tr>
        <tr>
          <td style="padding:8px 12px;color:#6E5D47;">Amount Paid</td>
          <td style="padding:8px 12px;font-weight:700;color:#8B5E0B;text-align:right;">${escapeHtml(formatINR(order.totalAmount))}</td>
        </tr>
        <tr>
          <td style="padding:8px 12px;color:#6E5D47;">Payment Method &amp; Status</td>
          <td style="padding:8px 12px;text-align:right;">${escapeHtml(String(order.paymentMethod || 'upi').toUpperCase())} — ${escapeHtml(order.paymentStatus || 'Paid')}</td>
        </tr>
        ${
          order.razorpayPaymentId
            ? `<tr><td style="padding:8px 12px;color:#6E5D47;">Razorpay Payment ID</td><td style="padding:8px 12px;text-align:right;font-family:monospace;">${escapeHtml(order.razorpayPaymentId)}</td></tr>`
            : ''
        }
        ${
          exchange?.exchangeId || order.exchangeId
            ? `<tr><td style="padding:8px 12px;color:#6E5D47;">Exchange ID Applied</td><td style="padding:8px 12px;text-align:right;">${escapeHtml(exchange?.exchangeId || order.exchangeId)} (-${escapeHtml(formatINR(order.exchangeCreditUsed || exchange?.originalAmount || 0))})</td></tr>`
            : ''
        }
      </table>

      <h3 style="margin:18px 0 8px 0;font-size:14px;color:#8B5E0B;">Customer &amp; Delivery Details</h3>
      <p style="margin:0 0 12px 0;">
        <strong>${escapeHtml(order.customerName)}</strong><br/>
        Email: ${escapeHtml(order.customerEmail)}<br/>
        Phone: ${escapeHtml(order.customerPhone)}<br/>
        Address: ${escapeHtml(formattedAddress || '—')}
      </p>

      <h3 style="margin:18px 0 8px 0;font-size:14px;color:#8B5E0B;">Ordered Sarees</h3>
      <table style="width:100%;border-collapse:collapse;border:1px solid #EFE4D0;">
        <thead>
          <tr style="background:#FAF7F2;color:#6E5D47;font-size:11px;text-transform:uppercase;">
            <th style="padding:8px 10px;text-align:left;">Product</th>
            <th style="padding:8px 10px;text-align:center;">Qty</th>
            <th style="padding:8px 10px;text-align:right;">Amount</th>
          </tr>
        </thead>
        <tbody>
          ${buildItemsRowsHtml(order.items)}
        </tbody>
      </table>
      <p style="margin:10px 0 0 0;font-size:12px;color:#6E5D47;text-align:right;">
        Subtotal: ${escapeHtml(formatINR(order.subtotal))} &bull; Shipping: ${Number(order.shippingFee || 0) === 0 ? 'Free' : escapeHtml(formatINR(order.shippingFee))}
      </p>
    `;

    const transporter = createTransporter(smtpUser, smtpPass);
    await transporter.sendMail({
      from: `"CF Handlooms Orders" <${smtpUser}>`,
      to: ownerEmail,
      subject: `New Order ${order.orderNumber} — ${formatINR(order.totalAmount)} (${order.customerName})`,
      html: wrapOwnerEmail({
        badge: 'CF Handlooms • New Order Notification',
        heading: `New Order Placed: ${order.orderNumber}`,
        bodyHtml,
      }),
    });

    return { sent: true };
  } catch (err) {
    console.error('[CF Handlooms Owner Order Email Error]:', err.message);
    return { sent: false, error: err.message };
  }
}

/**
 * Sends a non-blocking Gmail notification to the store owner when an order is cancelled.
 */
async function notifyOwnerOrderCancelled(order, { reason = '', exchange = null } = {}) {
  try {
    if (!order) return { sent: false, reason: 'missing-order' };
    const { smtpUser, smtpPass, ownerEmail } = getMailerConfig();
    if (!smtpUser || !smtpPass || !ownerEmail) {
      console.log(
        `[CF Handlooms Owner Notify] Order Cancelled ${order.orderNumber} — set SMTP_USER & SMTP_PASS in .env`
      );
      return { sent: false, reason: 'smtp-unconfigured' };
    }

    const totalValue =
      Number(order.totalAmount || 0) + Number(order.exchangeCreditUsed || 0);

    const bodyHtml = `
      <p style="margin-top:0;">An order has been <strong>cancelled</strong> before dispatch. Product stock has been automatically restored.</p>
      <table style="width:100%;border-collapse:collapse;margin:12px 0;background:#FFF5F5;border:1px solid #FECDD3;border-radius:8px;">
        <tr>
          <td style="padding:8px 12px;color:#6E5D47;">Cancelled Order ID</td>
          <td style="padding:8px 12px;font-weight:700;text-align:right;color:#BE123C;">${escapeHtml(order.orderNumber)}</td>
        </tr>
        <tr>
          <td style="padding:8px 12px;color:#6E5D47;">Order Amount</td>
          <td style="padding:8px 12px;font-weight:700;text-align:right;">${escapeHtml(formatINR(totalValue))}</td>
        </tr>
        <tr>
          <td style="padding:8px 12px;color:#6E5D47;">Cancellation Reason</td>
          <td style="padding:8px 12px;text-align:right;">${escapeHtml(reason || 'Not specified')}</td>
        </tr>
        ${
          exchange?.exchangeId || order.exchangeId
            ? `<tr><td style="padding:8px 12px;color:#6E5D47;">Auto-Generated Exchange ID</td><td style="padding:8px 12px;font-weight:700;color:#8B5E0B;text-align:right;font-family:monospace;">${escapeHtml(exchange?.exchangeId || order.exchangeId)} (${escapeHtml(formatINR(exchange?.originalAmount ?? totalValue))})</td></tr>`
            : ''
        }
      </table>

      <h3 style="margin:18px 0 8px 0;font-size:14px;color:#8B5E0B;">Customer Details</h3>
      <p style="margin:0 0 12px 0;">
        <strong>${escapeHtml(order.customerName)}</strong><br/>
        Email: ${escapeHtml(order.customerEmail)}<br/>
        Phone: ${escapeHtml(order.customerPhone)}
      </p>

      <h3 style="margin:18px 0 8px 0;font-size:14px;color:#8B5E0B;">Cancelled Items (Stock Restored)</h3>
      <table style="width:100%;border-collapse:collapse;border:1px solid #EFE4D0;">
        <thead>
          <tr style="background:#FAF7F2;color:#6E5D47;font-size:11px;text-transform:uppercase;">
            <th style="padding:8px 10px;text-align:left;">Product</th>
            <th style="padding:8px 10px;text-align:center;">Qty</th>
            <th style="padding:8px 10px;text-align:right;">Amount</th>
          </tr>
        </thead>
        <tbody>
          ${buildItemsRowsHtml(order.items)}
        </tbody>
      </table>
    `;

    const transporter = createTransporter(smtpUser, smtpPass);
    await transporter.sendMail({
      from: `"CF Handlooms Orders" <${smtpUser}>`,
      to: ownerEmail,
      subject: `Order Cancelled: ${order.orderNumber} — ${formatINR(totalValue)} (${order.customerName})`,
      html: wrapOwnerEmail({
        badge: 'CF Handlooms • Order Cancelled Notification',
        heading: `Order Cancelled: ${order.orderNumber}`,
        accentBg: '#FFF1F2',
        bodyHtml,
      }),
    });

    return { sent: true };
  } catch (err) {
    console.error('[CF Handlooms Owner Cancel Email Error]:', err.message);
    return { sent: false, error: err.message };
  }
}

module.exports = {
  notifyOwnerOrderPlaced,
  notifyOwnerOrderCancelled,
};
