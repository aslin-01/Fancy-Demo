
import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeftRight,
  ArrowRight,
  CheckCircle2,
  Edit3,
  Loader2,
  MapPin,
  ShieldCheck,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { formatINR } from "@/lib/utils";
import { useStore } from "@/lib/store";
import {
  PAYMENT_METHODS,
  getPaymentSummary,
  validatePaymentState,
} from "@/lib/paymentUtils";
import { PaymentSection } from "@/components/checkout/PaymentSection";
import { PaymentGatewayModal } from "@/components/checkout/PaymentGatewayModal";
import { CustomerAuthGate } from "@/components/auth/CustomerAuthGate";
import { getRazorpayConfig, openRazorpayCheckout } from "@/lib/razorpay";
import { theme } from "@/theme";

export function CheckoutPage() {
  const {
    cart,
    subtotal,
    clearCart,
    products,
    allProducts,
    customerProfile,
    hasSavedAddress,
    addCustomerOrder,
    customerExchanges,
    verifyExchangeCode,
    markExchangeRedeemed,
    isCustomerLoggedIn,
    customerToken,
  } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [payment, setPayment] = useState("upi");
  const [paymentState, setPaymentState] = useState({
    upiMode: "id",
    upiApp: "",
    upiId: "",
    upiUtr: "",
    upiVerified: false,
    cardNumber: "",
    cardName: "",
    cardExpiry: "",
    cardCvv: "",
    selectedBank: "",
  });
  const [paymentErrors, setPaymentErrors] = useState({});
  const [gatewayOpen, setGatewayOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [razorpayEnabled, setRazorpayEnabled] = useState(false);

  useEffect(() => {
    let active = true;
    getRazorpayConfig().then((cfg) => {
      if (active) setRazorpayEnabled(Boolean(cfg.enabled));
    });
    return () => {
      active = false;
    };
  }, []);

  const buyNowId = searchParams.get("buyNow") || "";
  const buyNowQty = Math.max(1, parseInt(searchParams.get("qty") || "1", 10) || 1);
  const initialExchangeCode = (searchParams.get("exchangeId") || "").trim().toUpperCase();
  const catalog = allProducts || products;

  const [exchangeCodeInput, setExchangeCodeInput] = useState(initialExchangeCode);
  const [appliedExchange, setAppliedExchange] = useState(null);
  const [applyingExchange, setApplyingExchange] = useState(false);
  const [exchangeError, setExchangeError] = useState("");

  const availableExchangeCodes = useMemo(
    () =>
      (customerExchanges || []).filter(
        (ex) => ex.status === "Selection Unlocked" && ex.exchangeId
      ),
    [customerExchanges]
  );

  const lines = buyNowId
    ? (() => {
      const p = catalog.find(
        (item) => String(item.id) === String(buyNowId) || String(item._id) === String(buyNowId)
      );
      return p ? [{ productId: buyNowId, qty: buyNowQty, product: p }] : [];
    })()
    : cart
      .map((l) => ({
        ...l,
        product: products.find((p) => String(p.id) === String(l.productId) || String(p._id) === String(l.productId)),
      }))
      .filter((l) => l.product);

  const orderSubtotal = buyNowId
    ? lines.reduce((s, l) => s + l.product.price * l.qty, 0)
    : subtotal;
  const exchangeCredit = appliedExchange
    ? Number(appliedExchange.originalAmount || 0)
    : 0;
  const shipping =
    orderSubtotal >= 5000 || orderSubtotal === 0 || Boolean(appliedExchange)
      ? 0
      : 149;
  const total = Math.max(0, orderSubtotal + shipping - exchangeCredit);
  const exchangeRangeMismatch =
    Boolean(appliedExchange) && orderSubtotal < exchangeCredit;
  const returnUrl = encodeURIComponent(location.pathname + location.search);

  const handleApplyExchangeCode = async (overrideCode) => {
    const codeToVerify = String(
      overrideCode !== undefined ? overrideCode : exchangeCodeInput
    )
      .trim()
      .toUpperCase();
    if (!codeToVerify) {
      setExchangeError("Please enter your Exchange Product ID.");
      return;
    }
    setApplyingExchange(true);
    setExchangeError("");
    try {
      const verified = await verifyExchangeCode(codeToVerify, orderSubtotal);
      setAppliedExchange(verified);
      setExchangeCodeInput(verified.exchangeId || codeToVerify);
      toast.success(
        `Exchange ID ${verified.exchangeId || codeToVerify} applied! − ${formatINR(
          verified.originalAmount || 0
        )} reduced from your bill.`
      );
    } catch (err) {
      setAppliedExchange(null);
      setExchangeError(err.message || "Unable to verify Exchange Product ID.");
      toast.error(err.message || "Unable to verify Exchange Product ID.");
    } finally {
      setApplyingExchange(false);
    }
  };

  useEffect(() => {
    if (initialExchangeCode && lines.length > 0 && !appliedExchange) {
      handleApplyExchangeCode(initialExchangeCode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialExchangeCode, lines.length]);

  const handleSelectPayment = (nextMethod) => {
    setPayment(nextMethod);
    setPaymentErrors({});
  };

  const handlePaymentStateChange = (patch) => {
    setPaymentState((prev) => ({ ...prev, ...patch }));
  };

  const handleClearPaymentError = (field, explicitMessage = "") => {
    setPaymentErrors((prev) => {
      const next = { ...prev };
      if (explicitMessage) {
        next[field] = explicitMessage;
      } else {
        delete next[field];
      }
      return next;
    });
  };

  const completeOrder = async (refId = "") => {
    if (submitting) return;
    setSubmitting(true);

    const isZeroBalanceExchange = Boolean(appliedExchange) && total === 0;
    const summary = isZeroBalanceExchange
      ? {
          method: "upi",
          label: `Exchange Credit (${appliedExchange.exchangeId})`,
          detail: `Fully covered by Exchange ID ${appliedExchange.exchangeId}`,
          status: "Paid",
          ref: refId || appliedExchange.exchangeId,
        }
      : getPaymentSummary(payment, paymentState, refId);
    const notesText = `${summary.label} — ${summary.detail}${
      summary.ref ? ` (Ref: ${summary.ref})` : ""
    }`;

    const orderPayload = {
      customerName: customerProfile.name,
      customerEmail: customerProfile.email,
      customerPhone: customerProfile.phone,
      shippingAddress: {
        address: customerProfile.address,
        city: customerProfile.city,
        state: customerProfile.state,
        pin: customerProfile.pin,
      },
      items: lines.map((l) => ({
        productId: l.product.id || l.product.sku,
        name: l.product.name,
        image: l.product.image,
        price: l.product.price,
        qty: l.qty,
        sku: l.product.sku,
      })),
      subtotal: orderSubtotal,
      shippingFee: shipping,
      totalAmount: total,
      exchangeId: appliedExchange ? appliedExchange.exchangeId : "",
      exchangeCreditUsed: exchangeCredit,
      paymentMethod: summary.method,
      paymentStatus: summary.status,
      notes: notesText,
    };

    let orderId = "MF" + Date.now().toString().slice(-8);
    let redeemedExchangeDoc = null;

    try {
      const headers = { "Content-Type": "application/json" };
      if (customerToken) {
        headers.Authorization = `Bearer ${customerToken}`;
      }
      const response = await fetch("http://localhost:5000/api/orders", {
        method: "POST",
        credentials: "include",
        headers,
        body: JSON.stringify(orderPayload),
      });
      const data = await response.json();
      if (!response.ok) {
        setSubmitting(false);
        toast.error(data.message || "Could not place order.");
        return;
      }
      if (data.success && data.data?.orderNumber) {
        orderId = data.data.orderNumber;
      }
      if (data.exchange) {
        redeemedExchangeDoc = data.exchange;
      }
    } catch (err) {
      console.warn("Backend order sync fallback:", err);
    }

    if (appliedExchange) {
      const replacementSummary = lines
        .map((l) => `${l.product.name} (×${l.qty})`)
        .join(", ");
      markExchangeRedeemed(
        redeemedExchangeDoc || appliedExchange.exchangeId,
        {
          orderId,
          subtotal: orderSubtotal,
          totalAmount: total,
          replacementSummary,
        }
      );
    }

    addCustomerOrder({
      orderId,
      ...orderPayload,
      paymentLabel: summary.label,
      paymentDetail: summary.detail,
      paymentRef: summary.ref,
      items: lines.map((l) => ({
        productId: l.product.id || l.product.sku,
        name: l.product.name,
        image: l.product.image,
        price: l.product.price,
        qty: l.qty,
      })),
      createdAt: new Date().toISOString(),
      orderStatus: appliedExchange ? "Processing" : "Pending",
      status: appliedExchange ? "Processing" : "Confirmed",
    });

    if (!buyNowId) {
      clearCart();
    }
    setSubmitting(false);
    navigate(
      `/order-success?order=${orderId}&total=${total}&method=${summary.method}&status=${encodeURIComponent(
        summary.status
      )}&detail=${encodeURIComponent(summary.detail)}&exchangeId=${encodeURIComponent(
        appliedExchange?.exchangeId || ""
      )}&credit=${exchangeCredit}`
    );
  };

  const startRazorpayCheckout = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const headers = { "Content-Type": "application/json" };
      if (customerToken) {
        headers.Authorization = `Bearer ${customerToken}`;
      }

      const itemsPayload = lines.map((l) => ({
        productId: l.product._id || l.product.id || l.product.sku,
        name: l.product.name,
        image: l.product.image,
        price: l.product.price,
        qty: l.qty,
        sku: l.product.sku,
      }));

      const createRes = await fetch("http://localhost:5000/api/payments/create-order", {
        method: "POST",
        credentials: "include",
        headers,
        body: JSON.stringify({
          items: itemsPayload,
          exchangeId: appliedExchange ? appliedExchange.exchangeId : "",
          customerEmail: customerProfile.email,
        }),
      });
      const createData = await createRes.json();
      if (!createRes.ok || !createData?.success) {
        toast.error(createData?.message || "Could not initialize Razorpay checkout.");
        setSubmitting(false);
        return;
      }

      const rzpOrder = createData.data;
      const rzpResponse = await openRazorpayCheckout({
        keyId: rzpOrder.keyId,
        razorpayOrderId: rzpOrder.razorpayOrderId,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency || "INR",
        description: `CF Handlooms — ${lines.length} Saree Item(s)`,
        prefill: {
          name: customerProfile.name,
          email: customerProfile.email,
          contact: customerProfile.phone,
        },
        methodHint: payment,
      });

      const verifyRes = await fetch("http://localhost:5000/api/payments/verify", {
        method: "POST",
        credentials: "include",
        headers,
        body: JSON.stringify({
          ...rzpResponse,
          customerName: customerProfile.name,
          customerEmail: customerProfile.email,
          customerPhone: customerProfile.phone,
          shippingAddress: {
            address: customerProfile.address,
            city: customerProfile.city,
            state: customerProfile.state,
            pin: customerProfile.pin,
          },
          items: itemsPayload,
          exchangeId: appliedExchange ? appliedExchange.exchangeId : "",
          paymentMethod: payment,
        }),
      });
      const verifyData = await verifyRes.json();
      if (!verifyRes.ok || !verifyData?.success) {
        toast.error(verifyData?.message || "Razorpay payment verification failed.");
        setSubmitting(false);
        return;
      }

      const savedOrder = verifyData.data || {};
      const finalOrderId = savedOrder.orderNumber || "VK" + Date.now().toString().slice(-8);
      const resolvedMethod = verifyData.paymentMethod || savedOrder.paymentMethod || payment;

      if (appliedExchange) {
        const replacementSummary = lines
          .map((l) => `${l.product.name} (×${l.qty})`)
          .join(", ");
        markExchangeRedeemed(
          verifyData.exchange || appliedExchange.exchangeId,
          {
            orderId: finalOrderId,
            subtotal: orderSubtotal,
            totalAmount: total,
            replacementSummary,
          }
        );
      }

      addCustomerOrder({
        orderId: finalOrderId,
        customerName: customerProfile.name,
        customerEmail: customerProfile.email,
        customerPhone: customerProfile.phone,
        shippingAddress: {
          address: customerProfile.address,
          city: customerProfile.city,
          state: customerProfile.state,
          pin: customerProfile.pin,
        },
        items: lines.map((l) => ({
          productId: l.product.id || l.product.sku,
          name: l.product.name,
          image: l.product.image,
          price: l.product.price,
          qty: l.qty,
        })),
        subtotal: orderSubtotal,
        shippingFee: shipping,
        totalAmount: total,
        exchangeId: appliedExchange ? appliedExchange.exchangeId : "",
        exchangeCreditUsed: exchangeCredit,
        paymentMethod: resolvedMethod,
        paymentStatus: "Paid",
        paymentLabel: `Razorpay (${resolvedMethod.toUpperCase()})`,
        paymentDetail: `Verified online payment (${rzpResponse.razorpay_payment_id})`,
        paymentRef: rzpResponse.razorpay_payment_id,
        notes: savedOrder.notes || "",
        createdAt: savedOrder.createdAt || new Date().toISOString(),
        orderStatus: appliedExchange ? "Processing" : "Pending",
        status: appliedExchange ? "Processing" : "Confirmed",
      });

      if (!buyNowId) {
        clearCart();
      }
      setSubmitting(false);
      navigate(
        `/order-success?order=${finalOrderId}&total=${total}&method=${resolvedMethod}&status=Paid&detail=${encodeURIComponent(
          `Razorpay Ref: ${rzpResponse.razorpay_payment_id}`
        )}&exchangeId=${encodeURIComponent(
          appliedExchange?.exchangeId || ""
        )}&credit=${exchangeCredit}`
      );
    } catch (err) {
      if (err?.code === "PAYMENT_CANCELLED") {
        toast.info("Payment cancelled. Your cart is still saved.");
      } else {
        toast.error(err?.message || "Could not complete Razorpay payment.");
      }
      setSubmitting(false);
    }
  };

  const placeOrder = async (e) => {
    e.preventDefault();
    if (!hasSavedAddress) {
      toast.error("Please add your personal delivery address first.");
      navigate(`/profile?return=${returnUrl}`);
      return;
    }

    if (exchangeRangeMismatch) {
      toast.error(
        `Add products worth at least ${formatINR(exchangeCredit)} to use Exchange ID ${appliedExchange.exchangeId}.`
      );
      return;
    }

    if (total === 0 && appliedExchange) {
      await completeOrder(appliedExchange.exchangeId);
      return;
    }

    if (razorpayEnabled) {
      await startRazorpayCheckout();
      return;
    }

    const errors = validatePaymentState(payment, paymentState, hasSavedAddress);
    if (Object.keys(errors).length > 0) {
      setPaymentErrors(errors);
      const firstError = Object.values(errors)[0];
      toast.error(firstError);
      return;
    }

    setGatewayOpen(true);
  };

  const activeMethodConfig = PAYMENT_METHODS.find((m) => m.value === payment);
  const submitLabel =
    total === 0 && appliedExchange
      ? "Place Exchange Order (₹0 Extra)"
      : activeMethodConfig
        ? activeMethodConfig.cta(formatINR(total))
        : "Place Order";
  const liveValidationErrors =
    (total === 0 && appliedExchange) || razorpayEnabled
      ? hasSavedAddress
        ? {}
        : { address: "Save your personal delivery address first." }
      : validatePaymentState(payment, paymentState, hasSavedAddress);
  const missingRequirement = Object.values(liveValidationErrors)[0] || "";
  const canProceed =
    hasSavedAddress && !missingRequirement && !exchangeRangeMismatch;

  if (!isCustomerLoggedIn) {
    return (
      <CustomerAuthGate
        title="Sign In to Checkout"
        description="Verify your Gmail with a 6-digit OTP to place your order and keep track of your order history."
        reason="Sign in with your Gmail OTP to complete your purchase."
      />
    );
  }

  if (lines.length === 0) {
    return (
      <div className={theme.layout.emptyState}>
        <h1 className={theme.typography.h1Page}>
          Nothing to check out
        </h1>
        <p className="mt-3 text-muted-foreground">Your cart is empty.</p>
        <Link
          to="/shop"
          className={`mt-8 ${theme.buttons.primary}`}
        >
          Shop Sarees
        </Link>
      </div>
    );
  }

  return (
    <div className={theme.layout.pageContainer}>
      <h1 className={theme.typography.h1Page}>Secure Checkout</h1>
      <div className={theme.dividers.goldLeft} />

      <form
        onSubmit={placeOrder}
        className="mt-10 grid gap-10 lg:grid-cols-[1fr_360px]"
      >
        <div className="space-y-8">
          <section className={theme.cards.padded}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-semibold">
                  Delivery Address
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Products will be delivered strictly to your saved personal address.
                </p>
              </div>
              <Link
                to={`/profile?return=${returnUrl}`}
                className={`inline-flex items-center gap-1.5 text-xs ${theme.buttons.secondarySm}`}
              >
                <Edit3 className="h-3.5 w-3.5" />
                <span>{hasSavedAddress ? "Edit Address" : "Add Address"}</span>
              </Link>
            </div>

            {hasSavedAddress ? (
              <div className="mt-5 rounded-xl border border-[#B87D14]/35 bg-[#FAF7F2] p-5 space-y-2">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-semibold text-emerald-700">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Delivering Exclusively to This Address</span>
                </div>
                <div className="pt-1 space-y-1 text-sm">
                  <p className="font-semibold text-foreground text-base">
                    {customerProfile.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Phone: <strong className="text-foreground">{customerProfile.phone}</strong> &nbsp;|&nbsp; Email:{" "}
                    <strong className="text-foreground">{customerProfile.email}</strong>
                  </p>
                  <p className="pt-1.5 text-foreground leading-relaxed">
                    {customerProfile.address}
                  </p>
                  <p className="font-medium text-foreground">
                    {customerProfile.city}, {customerProfile.state} — {customerProfile.pin}
                  </p>
                </div>
              </div>
            ) : (
              <div className="mt-5 rounded-xl border border-dashed border-[#B87D14]/50 bg-[#FAF7F2]/70 p-6 text-center space-y-3">
                <MapPin className="h-9 w-9 text-[#B87D14] mx-auto" />
                <p className="font-display text-xl font-semibold text-foreground">
                  Personal Delivery Address Required
                </p>
                <p className="text-xs text-muted-foreground max-w-md mx-auto leading-relaxed">
                  Please add your name, phone number, and delivery address on your Personal Information page first. All orders are delivered only to that saved address.
                </p>
                <Link
                  to={`/profile?return=${returnUrl}`}
                  className={`mt-2 inline-flex items-center gap-2 ${theme.buttons.primary}`}
                >
                  <span>Set Up Delivery Address</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </section>

          {total === 0 && appliedExchange ? (
            <section className={`${theme.cards.padded} border-emerald-200 bg-emerald-50/50`}>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h2 className="font-display text-xl font-semibold text-foreground">
                    100% Covered by Exchange ID ({appliedExchange.exchangeId})
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Your exchange credit of{" "}
                    <strong className="text-emerald-700">
                      {formatINR(exchangeCredit)}
                    </strong>{" "}
                    covers this entire order. No extra payment is needed — click{" "}
                    <strong>Place Exchange Order</strong> to finish.
                  </p>
                </div>
              </div>
            </section>
          ) : (
            <PaymentSection
              payment={payment}
              onSelectPayment={handleSelectPayment}
              paymentState={paymentState}
              onChangeState={handlePaymentStateChange}
              errors={paymentErrors}
              onClearError={handleClearPaymentError}
              total={total}
              razorpayEnabled={razorpayEnabled}
            />
          )}
        </div>

        <aside className={`h-fit ${theme.cards.padded}`}>
          <h2 className="font-display text-2xl font-semibold">Your Order</h2>
          <ul className="mt-4 space-y-3">
            {lines.map(({ product, qty }) => (
              <li key={product.id} className="flex items-center gap-3 text-sm">
                <img
                  src={product.image}
                  alt={product.name}
                  width={1024}
                  height={1280}
                  className="h-14 w-11 rounded-sm object-cover"
                />
                <span className="min-w-0 flex-1 truncate">{product.name}</span>
                <span className="shrink-0 text-muted-foreground">×{qty}</span>
                <span className="shrink-0 font-medium">
                  {formatINR(product.price * qty)}
                </span>
              </li>
            ))}
          </ul>

          {/* Exchange Product ID Credit Input */}
          <div className="mt-5 border-t border-border pt-4 space-y-2">
            <label className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-foreground">
              <ArrowLeftRight className="h-3.5 w-3.5 text-[#B87D14]" />
              <span>Exchange Product ID</span>
            </label>

            {appliedExchange ? (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs">
                <div>
                  <p className="font-mono font-bold text-emerald-800">
                    {appliedExchange.exchangeId}
                  </p>
                  <p className="text-[11px] text-emerald-700">
                    − {formatINR(exchangeCredit)} Exchange Credit Applied
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAppliedExchange(null);
                    setExchangeCodeInput("");
                    setExchangeError("");
                  }}
                  aria-label="Remove exchange ID"
                  className="rounded-md p-1 text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="flex overflow-hidden rounded-md border border-[#E6D5B8] bg-[#FAF7F2]">
                <input
                  type="text"
                  value={exchangeCodeInput}
                  onChange={(e) => {
                    setExchangeCodeInput(e.target.value.toUpperCase());
                    if (exchangeError) setExchangeError("");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleApplyExchangeCode();
                    }
                  }}
                  placeholder="Enter Exchange ID (e.g. EXID-482910)"
                  className="w-full bg-transparent px-3 py-2 text-xs font-mono uppercase outline-none placeholder:normal-case placeholder:font-sans placeholder:text-[#6E5D47]/70"
                />
                <button
                  type="button"
                  disabled={applyingExchange}
                  onClick={() => handleApplyExchangeCode()}
                  className="shrink-0 bg-gradient-to-r from-[#C9912A] via-[#B47816] to-[#8C5B0B] px-3.5 text-xs font-semibold uppercase tracking-wider text-white hover:from-[#D89E30] hover:to-[#9E6910] disabled:opacity-50 transition-all cursor-pointer"
                >
                  {applyingExchange ? "..." : "Apply"}
                </button>
              </div>
            )}

            {exchangeError && (
              <p className="text-[11px] font-medium text-rose-600">
                {exchangeError}
              </p>
            )}

            {!appliedExchange && availableExchangeCodes.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {availableExchangeCodes.map((ex) => (
                  <button
                    key={ex.exchangeId}
                    type="button"
                    onClick={() => handleApplyExchangeCode(ex.exchangeId)}
                    className="rounded-full border border-[#E6D5B8] bg-[#FAF7F2] px-2.5 py-0.5 text-[10px] font-mono font-semibold text-[#8B5E0B] hover:border-[#B87D14] cursor-pointer"
                  >
                    Use {ex.exchangeId} ({formatINR(ex.originalAmount)}+)
                  </button>
                ))}
              </div>
            )}
          </div>

          <dl className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd>{formatINR(orderSubtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Shipping</dt>
              <dd>{shipping === 0 ? "Free" : formatINR(shipping)}</dd>
            </div>
            {appliedExchange && (
              <div className="flex justify-between text-emerald-700 font-medium">
                <dt>Exchange Credit ({appliedExchange.exchangeId})</dt>
                <dd>&minus; {formatINR(exchangeCredit)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Payment</dt>
              <dd className="font-medium text-foreground">
                {total === 0 && appliedExchange
                  ? "Exchange Credit"
                  : activeMethodConfig?.label || payment.toUpperCase()}
              </dd>
            </div>
            <div className="flex justify-between border-t border-border pt-2 text-base font-semibold">
              <dt>Payable Total</dt>
              <dd className="text-[#12100D]">{formatINR(total)}</dd>
            </div>
          </dl>

          {/* Exchange & Courier Policy Note */}
          <div className="mt-4 rounded-lg border border-[#E6D5B8] bg-[#FAF7F2]/80 px-3.5 py-2.5 text-[11px] leading-relaxed text-[#6E5D47]">
            <p className="font-semibold text-[#8B5E0B]">
              Exchange &amp; Courier Policy Note:
            </p>
            <p className="mt-0.5">
              5-day easy exchange after delivery. For verified exchanges,{" "}
              <strong className="text-[#12100D]">
                returning the original product is covered by CF Handlooms
              </strong>
              , while the{" "}
              <strong className="text-[#12100D]">
                replacement delivery courier charge is payable by the customer
              </strong>
              .{" "}
              <span className="italic">
                (If a defective, damaged, or wrong product was sent from CF Handlooms, all return &amp; replacement courier charges are completely free.)
              </span>
            </p>
          </div>

          {exchangeRangeMismatch && (
            <p className="mt-2.5 text-xs font-medium text-rose-600 text-center">
              Add {formatINR(exchangeCredit - orderSubtotal)} more in products/qty to match your Exchange ID minimum ({formatINR(exchangeCredit)}).
            </p>
          )}
          <button
            type="submit"
            disabled={!canProceed || submitting}
            className={`mt-6 ${theme.buttons.primaryWide} disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-md`}
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Placing Order...</span>
              </>
            ) : (
              <span>{submitLabel}</span>
            )}
          </button>
          {!canProceed && missingRequirement && (
            <p className="mt-2.5 text-center text-xs text-[#B87D14] font-medium">
              {missingRequirement}
            </p>
          )}
        </aside>
      </form>

      <PaymentGatewayModal
        open={gatewayOpen}
        payment={payment}
        paymentState={paymentState}
        total={total}
        onClose={() => setGatewayOpen(false)}
        onAuthorized={async (refId) => {
          setGatewayOpen(false);
          await completeOrder(refId);
        }}
      />
    </div>
  );
}

export default CheckoutPage;
