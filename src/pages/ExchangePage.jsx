import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  BellRing,
  Camera,
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  Lock,
  Package,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { formatINR } from "@/lib/utils";
import { PaymentSection } from "@/components/checkout/PaymentSection";
import { PaymentGatewayModal } from "@/components/checkout/PaymentGatewayModal";
import { getPaymentSummary, validatePaymentState } from "@/lib/paymentUtils";
import {
  EXCHANGE_REASONS,
  EXCHANGE_STEPS,
  EXCHANGE_WINDOW_DAYS,
  formatShortDate,
  getExchangeStatusBadgeClasses,
  getExchangeWindowInfo,
  isExchangeRejected,
  normalizeExchangeStatus,
} from "@/lib/exchangeUtils";
import { normalizeOrderStatus } from "@/components/orders/OrderTracker";
import { useStore } from "@/lib/store";
import { CustomerAuthGate } from "@/components/auth/CustomerAuthGate";
import { getRazorpayConfig, openRazorpayCheckout } from "@/lib/razorpay";
import { API_BASE } from "@/lib/api";
import { theme } from "@/theme";

function formatDateTime(iso) {
  if (!iso) return "—";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "—";
  return dt.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function readAndResizeImage(file, maxEdge = 800) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxEdge / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.onerror = () => reject(new Error("Invalid image file."));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error("Could not read file."));
    reader.readAsDataURL(file);
  });
}

function ExchangeDetailView({ exchangeId }) {
  const {
    customerExchanges,
    fetchExchangeById,
    selectExchangeReplacement,
    customerOrders,
    products,
    categories,
  } = useStore();

  const [exchange, setExchange] = useState(() =>
    customerExchanges.find(
      (ex) =>
        String(ex.requestNumber || "").toUpperCase() ===
          String(exchangeId || "").toUpperCase() ||
        String(ex._id || "") === String(exchangeId || "")
    ) || null
  );
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  // Replacement product selection + payment state (only active when status === 'Selection Unlocked')
  const [catalogSearch, setCatalogSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [pickedProduct, setPickedProduct] = useState(null);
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
  const [confirmingReplacement, setConfirmingReplacement] = useState(false);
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

  const loadDetail = async (showToast = false) => {
    setLoading(true);
    setErrorMsg("");
    try {
      const doc = await fetchExchangeById(exchangeId);
      setExchange(doc);
      if (showToast) toast.success("Exchange status refreshed.");
    } catch (err) {
      setErrorMsg(err.message || "Exchange request not found.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exchangeId]);

  const linkedOrder = useMemo(
    () =>
      exchange
        ? customerOrders.find(
            (o) =>
              String(o.orderId || "").toUpperCase() ===
              String(exchange.orderNumber || "").toUpperCase()
          )
        : null,
    [customerOrders, exchange]
  );

  const normalizedStatus = normalizeExchangeStatus(exchange?.status);
  const rejected = isExchangeRejected(normalizedStatus);
  const canSelectReplacement = normalizedStatus === "Selection Unlocked";

  const activeStepIdx = Math.max(
    0,
    EXCHANGE_STEPS.findIndex((s) => s.key === normalizedStatus)
  );
  const progressPercent = rejected
    ? 100
    : ((activeStepIdx + 1) / EXCHANGE_STEPS.length) * 100;

  const originalCredit = Number(exchange?.originalAmount || 0);
  const extraAmount = pickedProduct
    ? Math.max(0, Number(pickedProduct.price || 0) - originalCredit)
    : 0;

  const categoryNames = useMemo(() => {
    const names = Array.from(
      new Set([
        "All",
        ...(categories || []).map((c) => c.name).filter(Boolean),
      ])
    );
    return names;
  }, [categories]);

  const catalogItems = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return (products || [])
      .filter((p) => {
        if (p.isActive === false) return false;
        if (selectedCategory !== "All" && p.category !== selectedCategory) {
          return false;
        }
        if (q) {
          return (
            String(p.name || "").toLowerCase().includes(q) ||
            String(p.category || "").toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        // Put eligible products first, then lowest extra difference first
        const aElig = Number(a.price || 0) >= originalCredit && a.inStock !== false;
        const bElig = Number(b.price || 0) >= originalCredit && b.inStock !== false;
        if (aElig !== bElig) return aElig ? -1 : 1;
        return Number(a.price || 0) - Number(b.price || 0);
      });
  }, [products, catalogSearch, selectedCategory, originalCredit]);

  const handleClearPaymentError = (field, explicitMessage = "") => {
    setPaymentErrors((prev) => {
      const next = { ...prev };
      if (explicitMessage) next[field] = explicitMessage;
      else delete next[field];
      return next;
    });
  };

  const finalizeReplacementSelection = async (paymentRef = "") => {
    if (!pickedProduct || confirmingReplacement) return;
    setConfirmingReplacement(true);
    try {
      const updated = await selectExchangeReplacement(
        exchange.requestNumber || exchange._id,
        {
          replacementProductId: pickedProduct._id || pickedProduct.id,
          replacementProductName: pickedProduct.name,
          replacementProductImage: pickedProduct.image || "",
          replacementAmount: Number(pickedProduct.price),
          paymentMethod: extraAmount > 0 ? payment : "",
          paymentRef,
        }
      );
      setExchange(updated);
      setGatewayOpen(false);
      setPickedProduct(null);
      toast.success(
        extraAmount > 0
          ? `Paid ${formatINR(extraAmount)} balance and confirmed replacement order!`
          : "Replacement product confirmed cleanly!"
      );
    } catch (err) {
      toast.error(err.message || "Could not complete replacement selection.");
    } finally {
      setConfirmingReplacement(false);
    }
  };

  const handleConfirmReplacementClick = async (e) => {
    e.preventDefault();
    if (!pickedProduct) {
      toast.error("Please select an eligible replacement product first.");
      return;
    }
    if (Number(pickedProduct.price) < originalCredit) {
      toast.error(
        `Please select a product priced ${formatINR(originalCredit)} or above.`
      );
      return;
    }

    if (extraAmount === 0) {
      finalizeReplacementSelection("");
      return;
    }

    if (razorpayEnabled) {
      if (confirmingReplacement) return;
      setConfirmingReplacement(true);
      try {
        const exchangeIdentifier = exchange.requestNumber || exchange._id;
        const replacementProductId = pickedProduct._id || pickedProduct.id;

        const createRes = await fetch(`${API_BASE}/payments/create-exchange-order`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            exchangeIdentifier,
            replacementProductId,
            replacementAmount: Number(pickedProduct.price),
          }),
        });
        const createData = await createRes.json();
        if (!createRes.ok || !createData?.success) {
          toast.error(createData?.message || "Could not initialize Razorpay checkout.");
          setConfirmingReplacement(false);
          return;
        }

        const rzpOrder = createData.data;
        const rzpResponse = await openRazorpayCheckout({
          keyId: rzpOrder.keyId,
          razorpayOrderId: rzpOrder.razorpayOrderId,
          amount: rzpOrder.amount,
          currency: rzpOrder.currency || "INR",
          description: `Exchange Balance — ${pickedProduct.name}`,
          prefill: {
            name: exchange.customerName || "",
            email: exchange.customerEmail || "",
            contact: exchange.customerPhone || "",
          },
          methodHint: payment,
        });

        const verifyRes = await fetch(`${API_BASE}/payments/verify-exchange`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...rzpResponse,
            exchangeIdentifier,
            replacementProductId,
            replacementProductName: pickedProduct.name,
            replacementProductImage: pickedProduct.image || "",
            replacementAmount: Number(pickedProduct.price),
            paymentMethod: payment,
          }),
        });
        const verifyData = await verifyRes.json();
        if (!verifyRes.ok || !verifyData?.success) {
          toast.error(verifyData?.message || "Razorpay payment verification failed.");
          setConfirmingReplacement(false);
          return;
        }

        setExchange(verifyData.data);
        setPickedProduct(null);
        toast.success(
          verifyData.message ||
            `Paid ${formatINR(extraAmount)} balance via Razorpay and confirmed replacement!`
        );
      } catch (err) {
        if (err?.code === "PAYMENT_CANCELLED") {
          toast.info("Payment cancelled before completion.");
        } else {
          toast.error(err?.message || "Could not complete Razorpay exchange payment.");
        }
      } finally {
        setConfirmingReplacement(false);
      }
      return;
    }

    const errs = validatePaymentState(payment, paymentState, true);
    if (Object.keys(errs).length > 0) {
      setPaymentErrors(errs);
      toast.error(
        Object.values(errs)[0] ||
          "Please complete payment details for the extra balance."
      );
      return;
    }
    setPaymentErrors({});
    setGatewayOpen(true);
  };

  return (
    <div className={theme.layout.pageContainer}>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/profile?tab=orders"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B87D14] hover:underline uppercase tracking-wider"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to My Orders</span>
          </Link>

          {exchange?.orderNumber && (
            <Link
              to={`/track-order?order=${encodeURIComponent(exchange.orderNumber)}`}
              className="text-xs font-semibold text-foreground hover:text-[#B87D14] underline"
            >
              View Order Timeline ({exchange.orderNumber})
            </Link>
          )}
        </div>

        <div className="text-center">
          <p className={theme.typography.cursiveBanner}>Exchange Detail</p>
          <h1 className={`mt-1 ${theme.typography.h1Page}`}>
            Product Exchange Status &amp; Replacement
          </h1>
          <div className={theme.dividers.goldCentered} />
        </div>

        {loading && !exchange ? (
          <div className={`${theme.cards.padded} py-16 text-center space-y-3`}>
            <Loader2 className="h-7 w-7 animate-spin text-[#B87D14] mx-auto" />
            <p className="text-sm text-muted-foreground">
              Loading exchange request details...
            </p>
          </div>
        ) : errorMsg && !exchange ? (
          <div className={`${theme.cards.padded} py-14 text-center space-y-4`}>
            <XCircle className="h-10 w-10 text-rose-500 mx-auto" />
            <p className="font-display text-2xl font-semibold text-foreground">
              Exchange Request Not Found
            </p>
            <p className="text-sm text-muted-foreground">{errorMsg}</p>
            <Link
              to="/profile?tab=orders"
              className={`inline-flex ${theme.buttons.primary}`}
            >
              Return to My Orders
            </Link>
          </div>
        ) : (
          exchange && (
            <div className="space-y-6">
              {/* Top Header & Progress Tracker Card */}
              <div className={`${theme.cards.padded} space-y-5`}>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                      Exchange Request #
                    </p>
                    <p className="font-mono text-lg font-bold text-foreground">
                      {exchange.requestNumber}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Requested on{" "}
                      {formatDateTime(exchange.requestedAt || exchange.createdAt)}
                    </p>
                    {exchange.exchangeId && (
                      <div className="mt-2 inline-flex flex-wrap items-center gap-2 rounded-lg border border-[#B87D14] bg-[#FAF7F2] px-3 py-1.5 text-xs">
                        <span className="font-semibold text-muted-foreground uppercase tracking-wider text-[10px]">
                          Exchange Product ID:
                        </span>
                        <strong className="font-mono text-[#8B5E0B] tracking-wider">
                          {exchange.exchangeId}
                        </strong>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(exchange.exchangeId);
                            toast.success(`Copied Exchange Product ID ${exchange.exchangeId}`);
                          }}
                          className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold bg-white border border-[#E6D5B8] text-[#8B5E0B] ${theme.badges.goldHover} transition-colors cursor-pointer`}
                        >
                          <Copy className="h-3 w-3" />
                          <span>Copy</span>
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => loadDetail(true)}
                      className="inline-flex items-center gap-1 rounded-full border border-border bg-white px-3 py-1 text-[11px] font-medium text-muted-foreground hover:border-[#B87D14] hover:text-[#B87D14] cursor-pointer"
                    >
                      <RefreshCw
                        className={`h-3 w-3 ${loading ? "animate-spin" : ""}`}
                      />
                      <span>Refresh</span>
                    </button>
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-semibold ${getExchangeStatusBadgeClasses(
                        normalizedStatus
                      )}`}
                    >
                      {normalizedStatus}
                    </span>
                  </div>
                </div>

                {/* Stage-specific Alert Banners */}
                {normalizedStatus === "Approved for Return" && (
                  <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-4 flex items-start gap-3 text-xs text-sky-900">
                    <Truck className="h-5 w-5 text-sky-600 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-semibold text-sm">
                        Exchange Accepted — Return Product to Owner
                      </p>
                      <p>
                        Admin has accepted your exchange request. Please hand over / return{" "}
                        <strong>{exchange.productName}</strong> to our CF Handlooms return courier or shop desk so the owner can inspect the saree and verify your reason.
                      </p>
                    </div>
                  </div>
                )}

                {normalizedStatus === "Product Received" && (
                  <div className="rounded-xl border border-violet-200 bg-violet-50/70 p-4 flex items-start gap-3 text-xs text-violet-900">
                    <Clock className="h-5 w-5 text-violet-600 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-semibold text-sm">
                        Returned Product Received — Owner Quality Inspection
                      </p>
                      <p>
                        Your returned product reached the owner and is being checked against your reason ({exchange.reason}). Once verified, you will receive an alert here to select your replacement product.
                      </p>
                    </div>
                  </div>
                )}

                {canSelectReplacement && (
                  <div className="rounded-xl border border-[#B87D14] bg-gradient-to-r from-[#FAF7F2] to-[#F5EEDB] p-4 space-y-3 text-xs">
                    <div className="flex items-start gap-3">
                      <BellRing className="h-5 w-5 text-[#B87D14] shrink-0 mt-0.5 animate-pulse" />
                      <div className="space-y-1 flex-1">
                        <p className="font-semibold text-sm text-[#8B5E0B]">
                          Owner Alert: Reason Verified — Shop &amp; Apply Your Exchange ID
                        </p>
                        <p className="text-foreground">
                          The owner verified your returned product! Shop any product(s) or quantities across the store totalling{" "}
                          <strong>{formatINR(originalCredit)} or above</strong>, add them to your Cart, and enter your Exchange ID at Checkout to deduct{" "}
                          <strong>{formatINR(originalCredit)}</strong> from your bill.
                        </p>
                      </div>
                    </div>

                    {exchange.exchangeId && (
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E6D5B8] bg-white px-4 py-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                            Your Exchange Product ID:
                          </span>
                          <span className="font-mono text-base font-bold text-[#8B5E0B] tracking-wider">
                            {exchange.exchangeId}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard?.writeText(exchange.exchangeId);
                              toast.success(`Copied ${exchange.exchangeId}`);
                            }}
                            className={`inline-flex items-center gap-1 rounded-md border border-[#E6D5B8] bg-[#FAF7F2] px-2.5 py-1 text-[11px] font-semibold text-[#8B5E0B] ${theme.badges.goldHover} transition-colors cursor-pointer`}
                          >
                            <Copy className="h-3 w-3" />
                            <span>Copy ID</span>
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            to={`/shop?exchangeId=${encodeURIComponent(exchange.exchangeId)}`}
                            className={`inline-flex items-center gap-1.5 text-xs ${theme.buttons.primary}`}
                          >
                            <ShoppingBag className="h-3.5 w-3.5" />
                            <span>Shop Products</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                          <Link
                            to={`/checkout?exchangeId=${encodeURIComponent(exchange.exchangeId)}`}
                            className={theme.buttons.secondarySm}
                          >
                            Go to Checkout
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {rejected && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 flex items-start gap-3 text-xs text-rose-900">
                    <XCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-semibold text-sm">
                        {normalizedStatus === "Inspection Rejected"
                          ? "Exchange Rejected After Owner Inspection"
                          : "Exchange Request Rejected by Admin"}
                      </p>
                      <p>
                        {normalizedStatus === "Inspection Rejected"
                          ? "After inspecting the returned item, the reported reason could not be verified. This product cannot be exchanged."
                          : "Your exchange request was rejected during review. This order item is no longer eligible for exchange."}
                      </p>
                      {exchange.adminNotes && (
                        <p className="pt-1">
                          <strong>Reason / Note:</strong> {exchange.adminNotes}
                        </p>
                      )}
                      {exchange.resolvedAt && (
                        <p className="text-[11px] text-rose-700 pt-0.5">
                          Closed on {formatDateTime(exchange.resolvedAt)}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* 6-Stage Progress Bar & Timeline */}
                {!rejected && (
                  <div className="rounded-xl border border-[#E6D5B8] bg-[#FAF7F2]/65 p-5 space-y-5">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-semibold uppercase tracking-wider text-foreground">
                          Exchange Process — Step {activeStepIdx + 1} of{" "}
                          {EXCHANGE_STEPS.length}
                        </span>
                        <span className="font-semibold text-[#B87D14]">
                          {EXCHANGE_STEPS[activeStepIdx]?.label}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-white border border-[#E6D5B8]">
                        <div
                          className={`h-full rounded-full ${theme.badges.goldBar} transition-all duration-500`}
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
                    </div>

                    <div className="relative pl-1 space-y-0">
                      {EXCHANGE_STEPS.map((step, idx) => {
                        const isCompleted =
                          idx < activeStepIdx ||
                          (normalizedStatus === "Exchanged" &&
                            idx === activeStepIdx);
                        const isCurrent =
                          idx === activeStepIdx &&
                          normalizedStatus !== "Exchanged";
                        const isLast = idx === EXCHANGE_STEPS.length - 1;

                        return (
                          <div
                            key={step.key}
                            className={`relative flex gap-4 ${isLast ? "" : "pb-5"}`}
                          >
                            {!isLast && (
                              <div
                                aria-hidden="true"
                                className={`absolute left-[15px] top-8 bottom-0 w-0.5 ${
                                  idx < activeStepIdx
                                    ? theme.badges.goldBar
                                    : "bg-[#E6D5B8]"
                                }`}
                              />
                            )}
                            <div
                              className={`relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full border ${
                                isCurrent
                                  ? `${theme.badges.goldShade} ring-4 ring-[#F5EEDB]`
                                  : isCompleted
                                    ? theme.badges.goldShade
                                    : "border-[#E6D5B8] bg-white text-muted-foreground"
                              }`}
                            >
                              {isCompleted || isCurrent ? (
                                <CheckCircle2 className="h-4 w-4" />
                              ) : (
                                <Clock className="h-4 w-4" />
                              )}
                            </div>

                            <div
                              className={`flex-1 rounded-lg border px-4 py-3 ${
                                isCurrent
                                  ? "border-[#B87D14] bg-white shadow-xs"
                                  : isCompleted
                                    ? "border-[#E6D5B8] bg-white/85"
                                    : "border-border/60 bg-white/40 opacity-65"
                              }`}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="text-sm font-semibold text-foreground">
                                  {step.label}
                                </p>
                                <span
                                  className={`text-[11px] font-semibold ${
                                    isCurrent
                                      ? "text-[#B87D14]"
                                      : isCompleted
                                        ? "text-emerald-700"
                                        : "text-muted-foreground"
                                  }`}
                                >
                                  {isCurrent
                                    ? "Current Stage"
                                    : isCompleted
                                      ? "Completed"
                                      : "Pending"}
                                </span>
                              </div>
                              <p className="mt-1 text-xs text-muted-foreground">
                                {step.desc}
                              </p>
                              {step.key === "Selection Unlocked" &&
                                exchange.exchangeId &&
                                (isCurrent || isCompleted) && (
                                  <div className="mt-2.5 inline-flex flex-wrap items-center gap-2 rounded-lg border border-[#E6D5B8] bg-[#FAF7F2] px-3 py-1.5 text-xs">
                                    <span className="text-muted-foreground font-medium">
                                      Exchange Product ID:
                                    </span>
                                    <strong className="font-mono text-[#8B5E0B] tracking-wider">
                                      {exchange.exchangeId}
                                    </strong>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        navigator.clipboard?.writeText(exchange.exchangeId);
                                        toast.success(`Copied ${exchange.exchangeId}`);
                                      }}
                                      className={`inline-flex items-center gap-1 rounded bg-white border border-[#E6D5B8] px-2 py-0.5 text-[10px] font-semibold text-[#8B5E0B] ${theme.badges.goldHover} transition-colors cursor-pointer`}
                                    >
                                      <Copy className="h-2.5 w-2.5" />
                                      <span>Copy</span>
                                    </button>
                                  </div>
                                )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Confirmed Replacement Product Summary (once Replacement Ordered / Exchanged) */}
                {(normalizedStatus === "Replacement Ordered" ||
                  normalizedStatus === "Exchanged") &&
                  exchange.replacementProductName && (
                    <div className="rounded-xl border border-[#B87D14]/60 bg-[#FAF7F2] p-5 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6D5B8] pb-3">
                        <div className="flex items-center gap-2">
                          <ShoppingBag className="h-4 w-4 text-[#B87D14]" />
                          <p className="text-sm font-semibold text-foreground">
                            Selected Replacement Order
                          </p>
                        </div>
                        {exchange.replacementOrderNumber && (
                          <span className="font-mono text-xs font-bold text-[#8B5E0B] bg-white border border-[#E6D5B8] rounded-full px-3 py-0.5">
                            {exchange.replacementOrderNumber}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-4">
                        {exchange.replacementProductImage ? (
                          <img
                            src={exchange.replacementProductImage}
                            alt={exchange.replacementProductName}
                            className="h-16 w-16 rounded-xl border border-[#E6D5B8] object-cover shrink-0"
                          />
                        ) : (
                          <div className="grid h-16 w-16 shrink-0 place-items-center rounded-xl bg-white border border-[#E6D5B8] text-[#B87D14]">
                            <Package className="h-6 w-6" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1 space-y-1">
                          <p className="text-base font-semibold text-foreground">
                            {exchange.replacementProductName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Replacement Price:{" "}
                            <strong className="text-foreground">
                              {formatINR(exchange.replacementAmount || 0)}
                            </strong>{" "}
                            &bull; Original Credit:{" "}
                            <strong>{formatINR(originalCredit)}</strong>
                          </p>
                          {exchange.exchangeId && (
                            <p className="text-xs font-mono text-emerald-700 font-semibold">
                              Redeemed Exchange Product ID: {exchange.exchangeId}
                            </p>
                          )}
                          <p className="text-xs font-semibold text-[#12100D]">
                            {Number(exchange.extraAmountPaid || 0) > 0
                              ? `Extra Balance Paid: ${formatINR(
                                  exchange.extraAmountPaid
                                )} (${(
                                  exchange.extraPaymentMethod || "Paid"
                                ).toUpperCase()}${
                                  exchange.extraPaymentRef
                                    ? ` · Ref ${exchange.extraPaymentRef}`
                                    : ""
                                })`
                              : "Even Exchange — ₹0 Extra Charge"}
                          </p>
                        </div>
                      </div>

                      {exchange.replacementTrackingNumber && (
                        <div className="inline-flex items-center gap-2 rounded-lg border border-[#E6D5B8] bg-white px-3 py-1.5 text-xs">
                          <Truck className="h-3.5 w-3.5 text-[#B87D14]" />
                          <span className="text-muted-foreground">
                            Replacement Tracking:
                          </span>
                          <strong className="font-mono text-foreground">
                            {exchange.replacementTrackingNumber}
                          </strong>
                        </div>
                      )}
                    </div>
                  )}

                {/* Original Product & Reason Details */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-border bg-white p-4 space-y-3">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                      Original Delivered Item
                    </p>
                    <div className="flex items-start gap-3">
                      {exchange.itemImage ? (
                        <img
                          src={exchange.itemImage}
                          alt={exchange.productName}
                          className="h-14 w-14 rounded-lg border border-[#E6D5B8] object-cover shrink-0"
                        />
                      ) : (
                        <div className="grid h-14 w-14 shrink-0 place-items-center rounded-lg bg-[#FAF7F2] border border-[#E6D5B8] text-[#B87D14]">
                          <Package className="h-5 w-5" />
                        </div>
                      )}
                      <div className="min-w-0 space-y-1">
                        <p className="text-sm font-semibold text-foreground">
                          {exchange.productName}
                        </p>
                        {Array.isArray(exchange.selectedItems) &&
                          exchange.selectedItems.length > 1 && (
                            <ul className="space-y-0.5 text-[11px] text-muted-foreground list-disc pl-4">
                              {exchange.selectedItems.map((it, idx) => (
                                <li key={idx}>
                                  {it.productName} &times; {it.qty} (
                                  {formatINR(it.lineTotal || 0)})
                                </li>
                              ))}
                            </ul>
                          )}
                        <p className="text-xs font-mono text-muted-foreground">
                          Order: {exchange.orderNumber} &bull; Total Qty:{" "}
                          {exchange.qty || 1}
                        </p>
                        <p className="text-sm font-bold text-[#12100D]">
                          Credit Value: {formatINR(originalCredit)}
                        </p>
                      </div>
                    </div>
                    {(exchange.deliveredAt || linkedOrder?.deliveredAt) && (
                      <p className="text-[11px] text-muted-foreground border-t border-border pt-2">
                        Delivered on{" "}
                        {formatShortDate(
                          exchange.deliveredAt || linkedOrder?.deliveredAt
                        )}
                      </p>
                    )}
                  </div>

                  <div className="rounded-xl border border-border bg-white p-4 space-y-3">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                      Submitted Reason &amp; Inspection Info
                    </p>
                    <div className="space-y-2 text-xs">
                      <div>
                        <span className="text-muted-foreground">Reason:</span>{" "}
                        <span className="inline-block rounded-full bg-[#FAF7F2] border border-[#E6D5B8] px-2.5 py-0.5 font-semibold text-[#8B5E0B] ml-1">
                          {exchange.reason}
                        </span>
                      </div>
                      {exchange.description && (
                        <div>
                          <span className="text-muted-foreground">
                            Issue Details:
                          </span>
                          <p className="text-foreground mt-0.5">
                            {exchange.description}
                          </p>
                        </div>
                      )}
                      {exchange.proofImage && (
                        <div>
                          <span className="text-muted-foreground block mb-1">
                            Attached Proof Photo:
                          </span>
                          <img
                            src={exchange.proofImage}
                            alt="Exchange proof"
                            className="h-16 w-16 rounded-lg border border-border object-cover"
                          />
                        </div>
                      )}
                      {exchange.adminNotes && !rejected && (
                        <div className="rounded-md bg-[#FAF7F2] border border-[#E6D5B8] p-2 text-[#8B5E0B]">
                          <strong>Owner / Admin Note:</strong>{" "}
                          {exchange.adminNotes}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-xs text-muted-foreground">
                  <div>
                    <strong className="text-foreground">Pickup Contact:</strong>{" "}
                    {exchange.customerName}
                    {exchange.customerPhone ? ` (${exchange.customerPhone})` : ""}
                    {exchange.shippingCity
                      ? ` — ${exchange.shippingCity}, ${exchange.shippingState}`
                      : ""}
                  </div>
                  <div className="inline-flex items-center gap-1.5 text-[#8B5E0B] font-medium">
                    <ShieldCheck className="h-4 w-4 text-[#B87D14]" />
                    <span>5-Day Verified Exchange Guarantee</span>
                  </div>
                </div>
              </div>

              {/* STAGE 3: UNLOCKED REPLACEMENT PRODUCT SELECTION + EXTRA BALANCE PAYMENT */}
              {canSelectReplacement && (
                <div className={`${theme.cards.padded} space-y-6`}>
                  <div className="border-b border-border pb-4">
                    <h2 className="font-display text-2xl font-semibold text-foreground">
                      Choose Your Replacement Product
                    </h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Your credit is{" "}
                      <strong className="text-[#B87D14]">
                        {formatINR(originalCredit)}
                      </strong>
                      . Select any product priced{" "}
                      <strong>{formatINR(originalCredit)} or above</strong>.
                      Products below {formatINR(originalCredit)} cannot be chosen for exchange.
                    </p>
                  </div>

                  {/* Search & Category Filter */}
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative flex-1 max-w-sm">
                      <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={catalogSearch}
                        onChange={(e) => setCatalogSearch(e.target.value)}
                        placeholder="Search replacement sarees..."
                        className={`pl-9 ${theme.forms.input}`}
                      />
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {categoryNames.slice(0, 6).map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setSelectedCategory(cat)}
                          className={`rounded-full border px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                            selectedCategory === cat
                              ? theme.badges.goldShade
                              : "border-border bg-white text-muted-foreground hover:border-[#B87D14]"
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Product Grid */}
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 max-h-[440px] overflow-y-auto pr-1">
                    {catalogItems.map((prod) => {
                      const prodId = prod.id || prod._id;
                      const prodPrice = Number(prod.price || 0);
                      const meetsMinPrice = prodPrice >= originalCredit;
                      const inStock = prod.inStock !== false;
                      const eligible = meetsMinPrice && inStock;
                      const diff = Math.max(0, prodPrice - originalCredit);
                      const isPicked =
                        pickedProduct &&
                        (pickedProduct.id || pickedProduct._id) === prodId;

                      return (
                        <button
                          key={prodId}
                          type="button"
                          disabled={!eligible}
                          onClick={() => {
                            if (!eligible) return;
                            setPickedProduct(prod);
                            setPaymentErrors({});
                          }}
                          className={`flex flex-col justify-between rounded-xl border p-3 text-left transition-colors ${
                            !eligible
                              ? "border-border/60 bg-muted/30 opacity-55 cursor-not-allowed"
                              : isPicked
                                ? "border-[#B87D14] bg-[#FAF7F2] ring-1 ring-[#E5A922] cursor-pointer"
                                : "border-border bg-white hover:border-[#B87D14] cursor-pointer"
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            {prod.image ? (
                              <img
                                src={prod.image}
                                alt={prod.name}
                                className="h-14 w-14 rounded-lg border border-[#E6D5B8] object-cover shrink-0"
                              />
                            ) : (
                              <div className="grid h-14 w-14 shrink-0 place-items-center rounded-lg bg-[#FAF7F2] border border-[#E6D5B8] text-[#B87D14]">
                                <Package className="h-5 w-5" />
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-semibold text-foreground line-clamp-2">
                                {prod.name}
                              </p>
                              <p className="mt-1 text-sm font-bold text-[#12100D]">
                                {formatINR(prodPrice)}
                              </p>
                            </div>
                          </div>

                          <div className="mt-2.5 flex items-center justify-between border-t border-border/60 pt-2 text-[10px] font-semibold">
                            {!meetsMinPrice ? (
                              <span className="inline-flex items-center gap-1 text-rose-700">
                                <Lock className="h-3 w-3" />
                                <span>
                                  Below {formatINR(originalCredit)} (Not Allowed)
                                </span>
                              </span>
                            ) : !inStock ? (
                              <span className="text-muted-foreground">
                                Out of Stock
                              </span>
                            ) : diff === 0 ? (
                              <span className="text-emerald-700">
                                Even Exchange (₹0 Extra)
                              </span>
                            ) : (
                              <span className="text-[#8B5E0B]">
                                + {formatINR(diff)} Extra Balance
                              </span>
                            )}

                            {isPicked && (
                              <span className={`rounded-full px-2 py-0.5 ${theme.badges.goldShade}`}>
                                Selected
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Selected Replacement Checkout / Balance Payment */}
                  {pickedProduct && (
                    <form
                      onSubmit={handleConfirmReplacementClick}
                      className="space-y-5 border-t border-border pt-5"
                    >
                      <div className="rounded-xl border border-[#E6D5B8] bg-[#FAF7F2] p-4 space-y-2 text-sm">
                        <p className="font-display text-lg font-semibold text-foreground">
                          Replacement Price Summary
                        </p>
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>Selected Product ({pickedProduct.name})</span>
                          <span className="font-medium text-foreground">
                            {formatINR(pickedProduct.price)}
                          </span>
                        </div>
                        <div className="flex justify-between text-xs text-emerald-700">
                          <span>Returned Product Exchange Credit</span>
                          <span>− {formatINR(originalCredit)}</span>
                        </div>
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>Exchange Pickup &amp; Replacement Delivery</span>
                          <span>FREE</span>
                        </div>
                        <div className="flex justify-between border-t border-[#E6D5B8] pt-2 text-base font-bold">
                          <span>Extra Amount to Pay</span>
                          <span className="text-[#12100D]">
                            {formatINR(extraAmount)}
                          </span>
                        </div>
                      </div>

                      {extraAmount > 0 && (
                        <PaymentSection
                          payment={payment}
                          onSelectPayment={(m) => {
                            setPayment(m);
                            setPaymentErrors({});
                          }}
                          paymentState={paymentState}
                          onChangeState={(patch) =>
                            setPaymentState((prev) => ({ ...prev, ...patch }))
                          }
                          errors={paymentErrors}
                          onClearError={handleClearPaymentError}
                          total={extraAmount}
                          razorpayEnabled={razorpayEnabled}
                        />
                      )}

                      <div className="flex flex-wrap items-center justify-end gap-3">
                        <button
                          type="button"
                          onClick={() => setPickedProduct(null)}
                          className={theme.buttons.secondarySm}
                        >
                          Change Selection
                        </button>
                        <button
                          type="submit"
                          disabled={confirmingReplacement}
                          className={theme.buttons.primary}
                        >
                          {confirmingReplacement ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              <span>Processing Replacement...</span>
                            </>
                          ) : extraAmount > 0 ? (
                            <>
                              <ArrowLeftRight className="h-4 w-4" />
                              <span>
                                Pay {formatINR(extraAmount)} &amp; Confirm Replacement
                              </span>
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="h-4 w-4" />
                              <span>Confirm Replacement (₹0 Extra)</span>
                            </>
                          )}
                        </button>
                      </div>
                    </form>
                  )}

                  <PaymentGatewayModal
                    open={gatewayOpen}
                    payment={payment}
                    paymentState={paymentState}
                    total={extraAmount}
                    onClose={() => setGatewayOpen(false)}
                    onAuthorized={(refId) =>
                      finalizeReplacementSelection(
                        `${refId} (${getPaymentSummary(payment, paymentState).label})`
                      )
                    }
                  />
                </div>
              )}
            </div>
          )
        )}
      </div>
    </div>
  );
}

function ExchangeRequestView({ orderIdParam }) {
  const navigate = useNavigate();
  const {
    customerOrders,
    customerProfile,
    customerExchanges,
    fetchOrderTracking,
    fetchOrderExchanges,
    createCustomerExchange,
  } = useStore();

  const [order, setOrder] = useState(() =>
    orderIdParam
      ? customerOrders.find(
          (o) =>
            String(o.orderId || "").toUpperCase() ===
            orderIdParam.trim().toUpperCase()
        ) || null
      : null
  );
  const [loadingOrder, setLoadingOrder] = useState(Boolean(orderIdParam));
  const [selectedMap, setSelectedMap] = useState({ 0: true });
  const [qtyMap, setQtyMap] = useState({});
  const [reason, setReason] = useState(EXCHANGE_REASONS[0]);
  const [description, setDescription] = useState("");
  const [proofImage, setProofImage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    const loadOrderAndExchanges = async () => {
      if (!orderIdParam) {
        setLoadingOrder(false);
        return;
      }
      setLoadingOrder(true);
      try {
        const fetched = await fetchOrderTracking(orderIdParam);
        if (active && fetched) setOrder(fetched);
        await fetchOrderExchanges(orderIdParam);
      } catch {
        // Keep local match if any
      } finally {
        if (active) setLoadingOrder(false);
      }
    };
    loadOrderAndExchanges();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderIdParam]);

  const orderStatus = order ? normalizeOrderStatus(order) : "";
  const windowInfo = useMemo(() => getExchangeWindowInfo(order), [order]);
  const items = order?.items || [];
  const isMultiItem = items.length > 1;

  // Determine which items in this order already have an exchange request
  const itemExchangeMap = useMemo(() => {
    const map = new Map();
    if (!orderIdParam) return map;
    const cleanOrder = orderIdParam.trim().toUpperCase();
    customerExchanges
      .filter((ex) => String(ex.orderNumber || "").toUpperCase() === cleanOrder)
      .forEach((ex) => {
        if (Array.isArray(ex.selectedItems) && ex.selectedItems.length > 0) {
          ex.selectedItems.forEach((it) => {
            if (it.productName) map.set(String(it.productName).trim(), ex);
          });
        } else if (ex.productName) {
          map.set(String(ex.productName).trim(), ex);
        }
      });
    return map;
  }, [customerExchanges, orderIdParam]);

  const firstEligibleIdx = useMemo(
    () => items.findIndex((it) => !itemExchangeMap.has(String(it.name || "").trim())),
    [items, itemExchangeMap]
  );

  // Ensure initial selection highlights the first eligible item and defaults quantities cleanly
  useEffect(() => {
    if (!items.length) return;
    setQtyMap((prev) => {
      const next = { ...prev };
      items.forEach((it, idx) => {
        if (!next[idx]) next[idx] = Math.max(1, Number(it.qty || 1));
      });
      return next;
    });
    if (firstEligibleIdx >= 0) {
      setSelectedMap((prev) => {
        const hasAnyValid = Object.entries(prev).some(
          ([k, v]) => v && items[Number(k)] && !itemExchangeMap.has(String(items[Number(k)].name || "").trim())
        );
        return hasAnyValid ? prev : { [firstEligibleIdx]: true };
      });
    } else {
      setSelectedMap({});
    }
  }, [items, firstEligibleIdx, itemExchangeMap]);

  const existingOrderExchange = useMemo(() => {
    if (!orderIdParam) return null;
    if (firstEligibleIdx === -1 && items.length > 0) {
      return (
        customerExchanges.find(
          (ex) =>
            String(ex.orderNumber || "").toUpperCase() ===
            orderIdParam.trim().toUpperCase()
        ) || null
      );
    }
    return null;
  }, [customerExchanges, orderIdParam, firstEligibleIdx, items.length]);

  const selectedEntries = useMemo(() => {
    if (!items.length) return [];
    if (!isMultiItem) {
      const it = items[0];
      const q = Math.max(1, Number(qtyMap[0] ?? it.qty ?? 1));
      const unitPrice = Number(it.price || 0);
      return [
        {
          idx: 0,
          item: it,
          qty: q,
          unitPrice,
          lineTotal: unitPrice > 0 ? unitPrice * q : Number(order?.totalAmount || 0),
        },
      ];
    }
    return items
      .map((it, idx) => {
        const locked = itemExchangeMap.has(String(it.name || "").trim());
        if (locked || !selectedMap[idx]) return null;
        const q = Math.max(1, Number(qtyMap[idx] ?? it.qty ?? 1));
        const unitPrice = Number(it.price || 0);
        return {
          idx,
          item: it,
          qty: q,
          unitPrice,
          lineTotal: unitPrice * q,
        };
      })
      .filter(Boolean);
  }, [items, isMultiItem, selectedMap, qtyMap, itemExchangeMap, order?.totalAmount]);

  const totalSelectedCredit = useMemo(
    () => selectedEntries.reduce((sum, entry) => sum + Number(entry.lineTotal || 0), 0),
    [selectedEntries]
  );

  const totalSelectedQty = useMemo(
    () => selectedEntries.reduce((sum, entry) => sum + Number(entry.qty || 1), 0),
    [selectedEntries]
  );

  const toggleItemCheckbox = (idx) => {
    setSelectedMap((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleSelectAllEligible = (checked) => {
    const next = {};
    if (checked) {
      items.forEach((it, idx) => {
        if (!itemExchangeMap.has(String(it.name || "").trim())) {
          next[idx] = true;
        }
      });
    }
    setSelectedMap(next);
  };

  const handleProofFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readAndResizeImage(file, 720);
      setProofImage(dataUrl);
      toast.success("Proof photo attached.");
    } catch (err) {
      toast.error(err.message || "Could not process image.");
    }
  };

  const handleSubmitExchange = async (e) => {
    e.preventDefault();
    if (!order || !windowInfo.isEligible) {
      toast.error(
        `Exchange is only allowed within ${EXCHANGE_WINDOW_DAYS} days of delivery.`
      );
      return;
    }
    if (selectedEntries.length === 0) {
      toast.error("Please select at least one delivered item to exchange.");
      return;
    }

    const normalizedSelected = selectedEntries.map(({ item, qty, unitPrice, lineTotal }) => ({
      productId: String(item.productId || item.product || ""),
      productName: item.name || "CF Handlooms Saree",
      itemImage: item.image || "",
      qty,
      unitPrice,
      lineTotal,
    }));

    const combinedName =
      normalizedSelected.length === 1
        ? normalizedSelected[0].productName
        : normalizedSelected
            .map((it) => `${it.productName} (×${it.qty})`)
            .join(", ");

    setSubmitting(true);
    try {
      const created = await createCustomerExchange({
        orderNumber: order.orderId,
        customerName:
          order.customerName || customerProfile.name || "Customer",
        customerEmail:
          order.customerEmail ||
          customerProfile.email ||
          "orders@cfhandlooms.com",
        customerPhone: order.customerPhone || customerProfile.phone || "",
        shippingCity:
          order.shippingAddress?.city || customerProfile.city || "",
        shippingState:
          order.shippingAddress?.state || customerProfile.state || "",
        originalProductId: normalizedSelected[0].productId,
        productName: combinedName,
        itemImage: normalizedSelected[0].itemImage,
        qty: totalSelectedQty,
        originalAmount: totalSelectedCredit,
        selectedItems: normalizedSelected,
        deliveredAt: windowInfo.deliveredAt?.toISOString(),
        reason,
        description: description.trim(),
        proofImage,
      });

      toast.success(
        `Exchange request ${created.requestNumber} sent to Admin for review!`
      );
      navigate(
        `/exchange/${encodeURIComponent(created.requestNumber || created._id)}`
      );
    } catch (err) {
      toast.error(err.message || "Could not submit exchange request.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingOrder && !order) {
    return (
      <div className={theme.layout.pageContainer}>
        <div className="max-w-3xl mx-auto py-20 text-center space-y-3">
          <Loader2 className="h-7 w-7 animate-spin text-[#B87D14] mx-auto" />
          <p className="text-sm text-muted-foreground">
            Checking order exchange eligibility...
          </p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className={theme.layout.pageContainer}>
        <div className="max-w-xl mx-auto text-center py-12 space-y-4">
          <ArrowLeftRight className="h-10 w-10 text-[#B87D14] mx-auto" />
          <h1 className={theme.typography.h1Page}>Product Exchange</h1>
          <p className="text-sm text-muted-foreground">
            Select a delivered order from your My Orders tab to request a 5-day product exchange.
          </p>
          <Link
            to="/profile?tab=orders"
            className={`inline-flex ${theme.buttons.primary}`}
          >
            Go to My Orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={theme.layout.pageContainer}>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/profile?tab=orders"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B87D14] hover:underline uppercase tracking-wider"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to My Orders</span>
          </Link>
          <Link
            to={`/track-order?order=${encodeURIComponent(order.orderId)}`}
            className="text-xs font-semibold text-foreground hover:text-[#B87D14] underline"
          >
            Order Timeline ({order.orderId})
          </Link>
        </div>

        <div className="text-center">
          <p className={theme.typography.cursiveBanner}>Easy 5-Day Exchange</p>
          <h1 className={`mt-1 ${theme.typography.h1Page}`}>
            Request Product Exchange
          </h1>
          <div className={theme.dividers.goldCentered} />
        </div>

        {/* Already Submitted / Rejected Notice */}
        {existingOrderExchange ? (
          <div className="rounded-xl border border-[#B87D14] bg-[#FAF7F2] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#B87D14]">
                  Exchange Request Already Exists
                </p>
                <p className="font-mono text-base font-bold text-foreground mt-0.5">
                  {existingOrderExchange.requestNumber}
                </p>
              </div>
              <span
                className={`rounded-full border px-3 py-1 text-xs font-semibold ${getExchangeStatusBadgeClasses(
                  existingOrderExchange.status
                )}`}
              >
                {normalizeExchangeStatus(existingOrderExchange.status)}
              </span>
            </div>

            <p className="text-xs text-muted-foreground">
              {isExchangeRejected(existingOrderExchange.status)
                ? "This exchange request was rejected. A rejected item cannot be re-submitted for exchange."
                : "An exchange request is already active for this order item."}
            </p>

            <Link
              to={`/exchange/${encodeURIComponent(
                existingOrderExchange.requestNumber || existingOrderExchange._id
              )}`}
              className={`inline-flex ${theme.buttons.primary}`}
            >
              <span>View Exchange Status &amp; Details</span>
            </Link>
          </div>
        ) : (
          <div className={`${theme.cards.padded} space-y-5`}>
            {/* 5-Day Delivery Window Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  Order ID:{" "}
                  <strong className="font-mono text-foreground">
                    {order.orderId}
                  </strong>
                </p>
                {windowInfo.deliveredAt && (
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Delivered on {formatShortDate(windowInfo.deliveredAt)}
                  </p>
                )}
              </div>

              {windowInfo.isEligible ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                  <Clock className="h-3.5 w-3.5" />
                  <span>
                    {windowInfo.daysRemaining} day
                    {windowInfo.daysRemaining > 1 ? "s" : ""} left (until{" "}
                    {formatShortDate(windowInfo.expiresAt)})
                  </span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
                  <XCircle className="h-3.5 w-3.5" />
                  <span>
                    {orderStatus !== "Delivered"
                      ? `Order is ${orderStatus}`
                      : "5-Day Exchange Window Expired"}
                  </span>
                </span>
              )}
            </div>

            {!windowInfo.isEligible ? (
              <div className="rounded-lg border border-rose-200 bg-rose-50/50 p-4 space-y-2 text-xs text-rose-900">
                <div className="flex items-center gap-2 font-semibold text-sm">
                  <AlertTriangle className="h-4 w-4 text-rose-600" />
                  <span>This order is not eligible for exchange.</span>
                </div>
                <p className="text-muted-foreground">
                  {orderStatus !== "Delivered"
                    ? `Product exchange is available only after your order status becomes Delivered and stays open for ${EXCHANGE_WINDOW_DAYS} days from delivery.`
                    : `Delivered on ${formatShortDate(
                        windowInfo.deliveredAt
                      )}. The ${EXCHANGE_WINDOW_DAYS}-day exchange window closed on ${formatShortDate(
                        windowInfo.expiresAt
                      )}.`}
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmitExchange} className="space-y-6">
                {/* 1. Select Item(s) — Checkboxes when more than 1 product */}
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className={theme.forms.label}>
                      {isMultiItem
                        ? "1. Select Delivered Items to Exchange (Check One or More)"
                        : "1. Delivered Item to Exchange"}
                    </label>
                    {isMultiItem && (
                      <div className="flex items-center gap-3 text-[11px] font-semibold">
                        <button
                          type="button"
                          onClick={() => handleSelectAllEligible(true)}
                          className="text-[#B87D14] hover:underline cursor-pointer"
                        >
                          Select All
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSelectAllEligible(false)}
                          className="text-muted-foreground hover:text-foreground cursor-pointer"
                        >
                          Clear
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {items.map((item, idx) => {
                      const lockedExchange = itemExchangeMap.get(
                        String(item.name || "").trim()
                      );
                      const checked = !isMultiItem
                        ? !lockedExchange
                        : Boolean(selectedMap[idx]) && !lockedExchange;
                      const maxQ = Math.max(1, Number(item.qty || 1));
                      const chosenQ = Number(qtyMap[idx] ?? maxQ);

                      return (
                        <div
                          key={idx}
                          onClick={() => {
                            if (lockedExchange || !isMultiItem) return;
                            toggleItemCheckbox(idx);
                          }}
                          className={`flex flex-col justify-between gap-2.5 rounded-xl border p-3 text-left transition-colors ${
                            lockedExchange
                              ? "border-border/70 bg-muted/35 opacity-65 cursor-not-allowed"
                              : checked
                                ? "border-[#B87D14] bg-[#FAF7F2]"
                                : "border-border bg-white hover:border-[#E6D5B8]"
                          } ${isMultiItem && !lockedExchange ? "cursor-pointer" : ""}`}
                        >
                          <div className="flex items-center gap-3">
                            {isMultiItem && (
                              <input
                                type="checkbox"
                                checked={checked}
                                disabled={Boolean(lockedExchange)}
                                onChange={() => toggleItemCheckbox(idx)}
                                onClick={(e) => e.stopPropagation()}
                                aria-label={`Select ${item.name}`}
                                className="h-4 w-4 shrink-0 rounded border-[#B87D14] accent-[#B87D14] cursor-pointer disabled:cursor-not-allowed"
                              />
                            )}
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.name}
                                className="h-12 w-12 rounded-lg object-cover border border-[#E6D5B8] shrink-0"
                              />
                            ) : (
                              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-[#FAF7F2] border border-[#E6D5B8] text-[#B87D14]">
                                <Package className="h-4 w-4" />
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-semibold text-foreground truncate">
                                {item.name}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                Qty: {maxQ} &bull;{" "}
                                <span className="font-semibold text-[#12100D]">
                                  {formatINR(item.price || 0)}
                                </span>
                              </p>
                            </div>
                          </div>

                          {lockedExchange ? (
                            <p className="text-[11px] font-medium text-[#8B5E0B] pl-7">
                              Already requested ({lockedExchange.requestNumber} &bull;{" "}
                              {normalizeExchangeStatus(lockedExchange.status)})
                            </p>
                          ) : (
                            checked &&
                            maxQ > 1 && (
                              <div
                                className="flex items-center justify-between gap-2 border-t border-[#E6D5B8]/60 pt-2 text-[11px]"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <span className="text-muted-foreground font-medium">
                                  Exchange Qty:
                                </span>
                                <select
                                  value={chosenQ}
                                  onChange={(e) =>
                                    setQtyMap((prev) => ({
                                      ...prev,
                                      [idx]: parseInt(e.target.value, 10) || 1,
                                    }))
                                  }
                                  className="rounded-md border border-[#E6D5B8] bg-white px-2.5 py-1 text-xs font-semibold text-foreground outline-none focus:border-[#B87D14]"
                                >
                                  {Array.from({ length: maxQ }, (_, n) => n + 1).map(
                                    (q) => (
                                      <option key={q} value={q}>
                                        {q} of {maxQ} ({formatINR(Number(item.price || 0) * q)})
                                      </option>
                                    )
                                  )}
                                </select>
                              </div>
                            )
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Selected Summary */}
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E6D5B8] bg-[#FAF7F2]/60 px-3.5 py-2 text-xs">
                    <span className="text-muted-foreground">
                      Selected:{" "}
                      <strong className="text-foreground">
                        {selectedEntries.length} product
                        {selectedEntries.length === 1 ? "" : "s"} ({totalSelectedQty} unit
                        {totalSelectedQty === 1 ? "" : "s"})
                      </strong>
                    </span>
                    <span className="font-semibold text-[#12100D]">
                      Total Exchange Credit: {formatINR(totalSelectedCredit)}
                    </span>
                  </div>
                </div>

                {/* 2. Exchange Reason */}
                <div className="space-y-2.5">
                  <label className={theme.forms.label}>
                    2. Exchange Reason
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {EXCHANGE_REASONS.map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setReason(r)}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                          reason === r
                            ? theme.badges.goldShade
                            : "border-border bg-white text-foreground hover:border-[#B87D14]"
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. Details + Optional Proof Photo */}
                <div className="space-y-3">
                  <div>
                    <label className={theme.forms.label}>
                      3. Issue Details
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Explain the issue clearly (e.g. size mismatch, clasp defect, colour difference, transit damage)..."
                      className={`mt-1.5 ${theme.forms.input}`}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-muted-foreground">
                      Optional Product Photo (helps admin &amp; owner verify faster)
                    </label>
                    {proofImage ? (
                      <div className="inline-flex items-center gap-3 rounded-xl border border-[#E6D5B8] bg-[#FAF7F2] p-2.5">
                        <img
                          src={proofImage}
                          alt="Uploaded proof"
                          className="h-16 w-16 rounded-lg object-cover border border-border"
                        />
                        <button
                          type="button"
                          onClick={() => setProofImage("")}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Remove photo</span>
                        </button>
                      </div>
                    ) : (
                      <label className="inline-flex items-center gap-2 rounded-lg border border-dashed border-[#B87D14]/60 bg-[#FAF7F2]/60 px-4 py-2.5 text-xs font-semibold text-[#8B5E0B] hover:border-[#B87D14] cursor-pointer">
                        <Camera className="h-4 w-4 text-[#B87D14]" />
                        <span>Upload Product Photo (Optional)</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleProofFileChange}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>
                </div>

                {/* Next Steps Summary */}
                <div className="rounded-xl border border-[#E6D5B8] bg-[#FAF7F2]/75 p-4 space-y-2 text-xs text-muted-foreground">
                  <p className="font-semibold text-[#8B5E0B] flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-[#B87D14]" />
                    <span>How Your Exchange Works</span>
                  </p>
                  <p>
                    1. Send your exchange request for admin review. &bull; 2. Once accepted, the product returns to the owner for physical inspection. &bull; 3. If your reason is verified true, you&apos;ll receive an alert to pick any product of equal or higher value and pay only the difference.
                  </p>
                </div>

                {/* Return & Replacement Courier Note */}
                <div className="rounded-xl border border-[#E6D5B8] bg-[#FAF7F2]/85 p-4 space-y-1.5 text-xs text-[#6E5D47]">
                  <p className="font-semibold text-[#8B5E0B] flex items-center gap-1.5">
                    <Truck className="h-4 w-4 text-[#B87D14]" />
                    <span>Return &amp; Replacement Courier Note</span>
                  </p>
                  <ul className="list-disc pl-4 space-y-1">
                    <li>
                      <strong className="text-[#12100D]">
                        Sending back the exchanged product:
                      </strong>{" "}
                      Free (covered by CF Handlooms).
                    </li>
                    <li>
                      <strong className="text-[#12100D]">
                        Replacement product delivery:
                      </strong>{" "}
                      Courier charge is payable by the customer{" "}
                      <span className="italic">
                        (free only when the defect or wrong product is from CF Handlooms)
                      </span>
                      .
                    </li>
                  </ul>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                  <Link
                    to="/profile?tab=orders"
                    className={theme.buttons.secondarySm}
                  >
                    Cancel
                  </Link>
                  <button
                    type="submit"
                    disabled={submitting}
                    className={theme.buttons.primary}
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Submitting Request...</span>
                      </>
                    ) : (
                      <>
                        <ArrowLeftRight className="h-4 w-4" />
                        <span>Submit Exchange Request</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function ExchangePage() {
  const { isCustomerLoggedIn } = useStore();
  const { exchangeId } = useParams();
  const [searchParams] = useSearchParams();
  const orderIdParam = searchParams.get("order") || "";

  if (!isCustomerLoggedIn) {
    return (
      <CustomerAuthGate
        title="Sign In for Saree Exchange"
        description="Verify your Gmail with a 6-digit OTP to view your exchange requests and select replacements."
        reason="Sign in with your Gmail OTP to access your exchange history."
      />
    );
  }

  if (exchangeId) {
    return <ExchangeDetailView exchangeId={exchangeId} />;
  }

  return <ExchangeRequestView orderIdParam={orderIdParam} />;
}

export default ExchangePage;
