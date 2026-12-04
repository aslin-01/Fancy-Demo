
import React, { useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, Edit3, Loader2, MapPin, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { formatINR } from "@/data/products";
import { useStore } from "@/lib/store";
import {
  PAYMENT_METHODS,
  getPaymentSummary,
  validatePaymentState,
} from "@/lib/paymentUtils";
import { PaymentSection } from "@/components/checkout/PaymentSection";
import { PaymentGatewayModal } from "@/components/checkout/PaymentGatewayModal";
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

  const buyNowId = searchParams.get("buyNow") || "";
  const buyNowQty = Math.max(1, parseInt(searchParams.get("qty") || "1", 10) || 1);
  const catalog = allProducts || products;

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
  const shipping = orderSubtotal >= 5000 || orderSubtotal === 0 ? 0 : 149;
  const total = orderSubtotal + shipping;
  const returnUrl = encodeURIComponent(location.pathname + location.search);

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

    const summary = getPaymentSummary(payment, paymentState, refId);
    const notesText = `${summary.label} — ${summary.detail}${summary.ref ? ` (Ref: ${summary.ref})` : ""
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
        price: l.product.price,
        qty: l.qty,
        sku: l.product.sku,
      })),
      subtotal: orderSubtotal,
      shippingFee: shipping,
      totalAmount: total,
      paymentMethod: summary.method,
      paymentStatus: summary.status,
      notes: notesText,
    };

    let orderId = "MF" + Date.now().toString().slice(-8);

    try {
      const response = await fetch("http://localhost:5000/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderPayload),
      });
      const data = await response.json();
      if (data.success && data.data?.orderNumber) {
        orderId = data.data.orderNumber;
      }
    } catch (err) {
      console.warn("Backend order sync fallback:", err);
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
      orderStatus: "Pending",
      status: "Confirmed",
    });

    if (!buyNowId) {
      clearCart();
    }
    setSubmitting(false);
    navigate(
      `/order-success?order=${orderId}&total=${total}&method=${summary.method}&status=${encodeURIComponent(
        summary.status
      )}&detail=${encodeURIComponent(summary.detail)}`
    );
  };

  const placeOrder = async (e) => {
    e.preventDefault();
    if (!hasSavedAddress) {
      toast.error("Please add your personal delivery address first.");
      navigate(`/profile?return=${returnUrl}`);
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
  const submitLabel = activeMethodConfig
    ? activeMethodConfig.cta(formatINR(total))
    : "Place Order";
  const liveValidationErrors = validatePaymentState(
    payment,
    paymentState,
    hasSavedAddress
  );
  const missingRequirement = Object.values(liveValidationErrors)[0] || "";
  const canProceed = hasSavedAddress && !missingRequirement;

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
          Shop Jewellery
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

          <PaymentSection
            payment={payment}
            onSelectPayment={handleSelectPayment}
            paymentState={paymentState}
            onChangeState={handlePaymentStateChange}
            errors={paymentErrors}
            onClearError={handleClearPaymentError}
            total={total}
          />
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
          <dl className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Subtotal</dt>
              <dd>{formatINR(orderSubtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Shipping</dt>
              <dd>{shipping === 0 ? "Free" : formatINR(shipping)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted-foreground">Payment</dt>
              <dd className="font-medium text-foreground">
                {activeMethodConfig?.label || payment.toUpperCase()}
              </dd>
            </div>
            <div className="flex justify-between border-t border-border pt-2 text-base font-semibold">
              <dt>Total</dt>
              <dd className="text-[#B87D14]">{formatINR(total)}</dd>
            </div>
          </dl>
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
