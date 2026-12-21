const API_BASE = "http://localhost:5000/api";

let razorpayScriptPromise = null;

/**
 * Lazily injects Razorpay's official hosted checkout script only when needed.
 */
export function loadRazorpayScript() {
  if (typeof window === "undefined") {
    return Promise.resolve(false);
  }
  if (window.Razorpay) {
    return Promise.resolve(true);
  }
  if (razorpayScriptPromise) {
    return razorpayScriptPromise;
  }

  razorpayScriptPromise = new Promise((resolve) => {
    const existing = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(Boolean(window.Razorpay)), {
        once: true,
      });
      existing.addEventListener("error", () => resolve(false), { once: true });
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => {
      razorpayScriptPromise = null;
      resolve(false);
    };
    document.body.appendChild(script);
  });

  return razorpayScriptPromise;
}

/**
 * Queries backend for active Razorpay configuration without failing if offline.
 */
export async function getRazorpayConfig() {
  try {
    const res = await fetch(`${API_BASE}/payments/config`, {
      cache: "no-store",
      credentials: "include",
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return { enabled: false, keyId: "", currency: "INR" };
    const data = await res.json();
    return {
      enabled: Boolean(data?.enabled && data?.keyId),
      keyId: data?.keyId || "",
      currency: data?.currency || "INR",
    };
  } catch {
    return { enabled: false, keyId: "", currency: "INR" };
  }
}

/**
 * Opens Razorpay's hosted payment modal and resolves with handler verification IDs,
 * rejecting only on payment failure or user cancellation.
 */
export async function openRazorpayCheckout({
  keyId,
  razorpayOrderId,
  amount,
  currency = "INR",
  description = "CF Handlooms — Saree Purchase",
  prefill = {},
  notes = {},
  methodHint = "",
}) {
  const loaded = await loadRazorpayScript();
  if (!loaded || !window.Razorpay) {
    throw new Error(
      "Could not load Razorpay Checkout. Please check your internet connection and try again."
    );
  }

  return new Promise((resolve, reject) => {
    const options = {
      key: keyId,
      amount,
      currency,
      name: "CF Handlooms",
      description,
      image: "/Golden%20Handlooms%20Heritage%20Emblem.png",
      order_id: razorpayOrderId,
      prefill: {
        name: prefill.name || "",
        email: prefill.email || "",
        contact: prefill.contact || "",
      },
      notes,
      theme: {
        color: "#B87D14",
      },
      ...(methodHint ? { config: { display: { preferences: { show_default_blocks: true } } } } : {}),
      modal: {
        ondismiss: () => {
          const cancelled = new Error("Payment cancelled before completion.");
          cancelled.code = "PAYMENT_CANCELLED";
          reject(cancelled);
        },
      },
      handler: (response) => {
        resolve({
          razorpay_order_id: response.razorpay_order_id,
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_signature: response.razorpay_signature,
        });
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.on("payment.failed", (failure) => {
      const desc =
        failure?.error?.description ||
        failure?.error?.reason ||
        "Payment failed in Razorpay. Please try again.";
      reject(new Error(desc));
    });
    rzp.open();
  });
}
