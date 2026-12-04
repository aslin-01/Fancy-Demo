export const EXCHANGE_WINDOW_DAYS = 5;
const EXCHANGE_WINDOW_MS = EXCHANGE_WINDOW_DAYS * 24 * 60 * 60 * 1000;

export const EXCHANGE_REASONS = [
  "Size Issue",
  "Colour Mismatch",
  "Defective Product",
  "Wrong Item Delivered",
  "Wrong Size Delivered",
  "Damaged in Transit",
  "Other",
];

export const EXCHANGE_STEPS = [
  {
    key: "Pending Review",
    label: "Request Submitted",
    desc: "Waiting for admin to review your exchange request and either accept or reject it.",
  },
  {
    key: "Approved for Return",
    label: "Accepted — Return to Owner",
    desc: "Your exchange request was accepted. Send/hand over the saree back to the owner.",
  },
  {
    key: "Product Received",
    label: "Owner Inspection",
    desc: "Returned item reached the owner. Reason and physical condition are being checked.",
  },
  {
    key: "Selection Unlocked",
    label: "Verified — Select Replacement",
    desc: "Reason verified! Select a product of equal or higher price and pay any extra balance.",
  },
  {
    key: "Replacement Ordered",
    label: "Replacement Confirmed",
    desc: "Your replacement saree order has been confirmed and is being prepared for dispatch.",
  },
  {
    key: "Exchanged",
    label: "Exchanged & Delivered",
    desc: "Replacement saree delivered and your exchange is complete.",
  },
];

export function normalizeExchangeStatus(status) {
  if (status === "Approved") return "Approved for Return";
  return status || "Pending Review";
}

export function isExchangeRejected(status) {
  return status === "Rejected" || status === "Inspection Rejected";
}

export function isExchangeActionRequired(exchange) {
  return normalizeExchangeStatus(exchange?.status) === "Selection Unlocked";
}

function getOrderStatusSafe(order) {
  const raw = order?.orderStatus || order?.status || "Pending";
  return raw === "Confirmed" ? "Pending" : raw;
}

/**
 * Returns the Date when the order status changed to Delivered,
 * falling back to updatedAt/createdAt for previously delivered orders.
 */
export function getOrderDeliveredDate(order) {
  if (!order || getOrderStatusSafe(order) !== "Delivered") return null;
  const raw = order.deliveredAt || order.updatedAt || order.createdAt;
  if (!raw) return null;
  const dt = new Date(raw);
  return Number.isNaN(dt.getTime()) ? null : dt;
}

/**
 * Computes 5-day exchange window eligibility from the delivered date.
 */
export function getExchangeWindowInfo(order, nowMs = Date.now()) {
  const deliveredAt = getOrderDeliveredDate(order);
  if (!deliveredAt) {
    return {
      isDelivered: false,
      isEligible: false,
      isExpired: false,
      deliveredAt: null,
      expiresAt: null,
      daysRemaining: 0,
      hoursRemaining: 0,
    };
  }

  const expiresAt = new Date(deliveredAt.getTime() + EXCHANGE_WINDOW_MS);
  const diffMs = expiresAt.getTime() - nowMs;
  const isEligible = diffMs > 0;
  const daysRemaining = isEligible
    ? Math.max(1, Math.ceil(diffMs / (24 * 60 * 60 * 1000)))
    : 0;
  const hoursRemaining = isEligible
    ? Math.max(1, Math.ceil(diffMs / (60 * 60 * 1000)))
    : 0;

  return {
    isDelivered: true,
    isEligible,
    isExpired: !isEligible,
    deliveredAt,
    expiresAt,
    daysRemaining,
    hoursRemaining,
  };
}

export function getExchangeStatusBadgeClasses(status) {
  const normalized = normalizeExchangeStatus(status);
  switch (normalized) {
    case "Exchanged":
      return "bg-emerald-50 border-emerald-200 text-emerald-700";
    case "Replacement Ordered":
      return "bg-indigo-50 border-indigo-200 text-indigo-700";
    case "Selection Unlocked":
      return "bg-[#FAF7F2] border-[#B87D14] text-[#8B5E0B]";
    case "Product Received":
      return "bg-violet-50 border-violet-200 text-violet-700";
    case "Approved for Return":
      return "bg-sky-50 border-sky-200 text-sky-700";
    case "Rejected":
    case "Inspection Rejected":
      return "bg-rose-50 border-rose-200 text-rose-700";
    default:
      return "bg-amber-50 border-amber-200 text-amber-800";
  }
}

export function formatShortDate(dateInput) {
  if (!dateInput) return "—";
  const dt = new Date(dateInput);
  if (Number.isNaN(dt.getTime())) return "—";
  return dt.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
