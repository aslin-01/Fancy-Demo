export const PAYMENT_METHODS = [
  {
    value: "upi",
    label: "UPI",
    desc: "GPay, PhonePe, Paytm, BHIM",
    cta: (totalFormatted) => `Pay ${totalFormatted} via UPI`,
  },
  {
    value: "card",
    label: "Credit / Debit Card",
    desc: "Visa, Mastercard, RuPay, Amex",
    cta: (totalFormatted) => `Pay ${totalFormatted} via Card`,
  },
  {
    value: "netbanking",
    label: "Net Banking",
    desc: "All major Indian banks",
    cta: (totalFormatted) => `Continue to Bank (${totalFormatted})`,
  },
];

export const UPI_APPS = [
  { id: "gpay", name: "Google Pay", handle: "@okicici", short: "GPay" },
  { id: "phonepe", name: "PhonePe", handle: "@ybl", short: "Pe" },
  { id: "paytm", name: "Paytm", handle: "@paytm", short: "Paytm" },
  { id: "bhim", name: "BHIM UPI", handle: "@upi", short: "BHIM" },
];

export const POPULAR_BANKS = [
  { code: "SBI", name: "State Bank of India", short: "SBI" },
  { code: "HDFC", name: "HDFC Bank", short: "HDFC" },
  { code: "ICICI", name: "ICICI Bank", short: "ICICI" },
  { code: "AXIS", name: "Axis Bank", short: "AXIS" },
  { code: "KOTAK", name: "Kotak Mahindra Bank", short: "KOTAK" },
  { code: "INDIAN", name: "Indian Bank", short: "IB" },
];

export const OTHER_BANKS = [
  "Bank of Baroda",
  "Bank of India",
  "Canara Bank",
  "Federal Bank",
  "IDBI Bank",
  "IDFC First Bank",
  "IndusInd Bank",
  "Karnataka Bank",
  "Punjab National Bank",
  "South Indian Bank",
  "Tamilnad Mercantile Bank",
  "Union Bank of India",
  "Yes Bank",
];

export function detectCardNetwork(rawDigits) {
  const digits = String(rawDigits || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("4")) return "Visa";
  if (/^(34|37)/.test(digits)) return "Amex";
  if (/^(5[1-5]|222[1-9]|22[3-9]|2[3-6]|27[01]|2720)/.test(digits)) return "Mastercard";
  if (/^(60|65|81|82|508)/.test(digits)) return "RuPay";
  return "";
}

export function formatCardNumber(rawValue) {
  const digits = String(rawValue || "").replace(/\D/g, "");
  const isAmex = /^(34|37)/.test(digits);
  const clipped = digits.slice(0, isAmex ? 15 : 16);
  if (isAmex) {
    const p1 = clipped.slice(0, 4);
    const p2 = clipped.slice(4, 10);
    const p3 = clipped.slice(10, 15);
    return [p1, p2, p3].filter(Boolean).join(" ");
  }
  return clipped.replace(/(\d{4})(?=\d)/g, "$1 ");
}

export function formatExpiryInput(rawValue) {
  const digits = String(rawValue || "").replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function validateCardExpiry(mmYy) {
  const match = /^(\d{2})\/(\d{2})$/.exec(String(mmYy || "").trim());
  if (!match) return "Enter expiry as MM/YY.";
  const month = parseInt(match[1], 10);
  const year = 2000 + parseInt(match[2], 10);
  if (month < 1 || month > 12) return "Enter a valid month (01–12).";

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  if (year < currentYear || (year === currentYear && month < currentMonth)) {
    return "Card has expired.";
  }
  return "";
}

export function validateUpiId(vpa) {
  const trimmed = String(vpa || "").trim().toLowerCase();
  if (!trimmed) return "Enter your UPI ID (e.g. name@okicici).";
  if (!/^[a-z0-9._-]{2,}@[a-z]{2,}$/.test(trimmed)) {
    return "Enter a valid UPI ID like name@okicici or 9876543210@ybl.";
  }
  return "";
}

export function validatePaymentState(payment, state, hasSavedAddress) {
  const errors = {};

  if (!hasSavedAddress) {
    errors.address = "Save your personal delivery address first.";
  }

  if (payment === "upi") {
    if (state.upiMode === "id") {
      if (!String(state.upiApp || "").trim()) {
        errors.upiApp = "Select a UPI app to continue.";
      }
      const upiErr = validateUpiId(state.upiId);
      if (upiErr) errors.upiId = upiErr;
    } else if (state.upiMode === "qr") {
      const utrDigits = String(state.upiUtr || "").replace(/\D/g, "");
      if (utrDigits.length !== 12) {
        errors.upiUtr = "Enter the 12-digit numeric UTR reference number.";
      }
    }
    return errors;
  }

  if (payment === "card") {
    const digits = String(state.cardNumber || "").replace(/\D/g, "");
    const isAmex = /^(34|37)/.test(digits);
    const expectedLen = isAmex ? 15 : 16;
    if (digits.length !== expectedLen) {
      errors.cardNumber = `Enter a valid ${expectedLen}-digit card number.`;
    }
    if (!String(state.cardName || "").trim() || String(state.cardName || "").trim().length < 2) {
      errors.cardName = "Enter the name printed on your card.";
    }
    const expErr = validateCardExpiry(state.cardExpiry);
    if (expErr) errors.cardExpiry = expErr;

    const cvvDigits = String(state.cardCvv || "").replace(/\D/g, "");
    const cvvLen = isAmex ? 4 : 3;
    if (cvvDigits.length !== cvvLen) {
      errors.cardCvv = `Enter a valid ${cvvLen}-digit CVV.`;
    }
    return errors;
  }

  if (payment === "netbanking") {
    if (!String(state.selectedBank || "").trim()) {
      errors.selectedBank = "Select your bank to continue with Net Banking.";
    }
    return errors;
  }

  return errors;
}

export function getPaymentSummary(payment, state, refId = "") {
  if (payment === "upi") {
    const detail =
      state.upiMode === "qr"
        ? `UPI QR • UTR ${String(state.upiUtr || "").trim()}`
        : `${state.upiApp || "UPI"} (${String(state.upiId || "").trim().toLowerCase()})`;
    return {
      method: "upi",
      label: "UPI",
      detail,
      status: "Paid",
      ref: refId || state.upiUtr || "",
    };
  }
  if (payment === "card") {
    const digits = String(state.cardNumber || "").replace(/\D/g, "");
    const network = detectCardNetwork(digits) || "Card";
    const last4 = digits.slice(-4) || "XXXX";
    return {
      method: "card",
      label: "Credit / Debit Card",
      detail: `${network} ending in •••• ${last4}`,
      status: "Paid",
      ref: refId,
    };
  }
  return {
    method: "netbanking",
    label: "Net Banking",
    detail: state.selectedBank || "Internet Banking",
    status: "Paid",
    ref: refId,
  };
}
