import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Loader2, PackageSearch, RefreshCw, Search } from "lucide-react";
import { toast } from "sonner";
import { formatINR } from "@/lib/utils";
import {
  OrderTracker,
  getStatusBadgeClasses,
  normalizeOrderStatus,
} from "@/components/orders/OrderTracker";
import { useStore } from "@/lib/store";
import { CustomerAuthGate } from "@/components/auth/CustomerAuthGate";
import { theme } from "@/theme";

export function TrackOrderPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { customerOrders, customerExchanges, fetchOrderTracking, isCustomerLoggedIn } = useStore();

  const initialQuery = searchParams.get("order") || "";
  const [queryId, setQueryId] = useState(initialQuery);
  const [trackedOrder, setTrackedOrder] = useState(() =>
    initialQuery
      ? customerOrders.find(
        (o) => String(o.orderId).toUpperCase() === initialQuery.trim().toUpperCase()
      ) || null
      : null
  );
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const runLookup = async (idToFind) => {
    const clean = String(idToFind || "").trim().toUpperCase();
    if (!clean) {
      setErrorMsg("Enter your Order ID (e.g. VK-12345678).");
      return;
    }
    setLoading(true);
    setErrorMsg("");
    try {
      const ord = await fetchOrderTracking(clean);
      setTrackedOrder(ord);
      setSearchParams({ order: clean }, { replace: true });
    } catch (err) {
      setTrackedOrder(null);
      setErrorMsg(err.message || `Order "${clean}" not found.`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery) {
      setQueryId(initialQuery);
      runLookup(initialQuery);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery]);

  const handleSubmit = (e) => {
    e.preventDefault();
    runLookup(queryId);
  };

  const status = trackedOrder ? normalizeOrderStatus(trackedOrder) : "";
  const isCancelled = status === "Cancelled";
  const usedExchangeCredit = Number(trackedOrder?.exchangeCreditUsed || 0);
  const linkedReplacementExchange = trackedOrder
    ? customerExchanges.find((ex) => {
        const matchesReplacementOrder =
          String(ex.replacementOrderNumber || "").toUpperCase() ===
          String(trackedOrder.orderId || "").toUpperCase();
        if (matchesReplacementOrder) return true;
        // On a cancelled order with no exchangeCreditUsed, order.exchangeId is the
        // newly issued store credit voucher — NOT credit applied to pay for this order.
        if (isCancelled && usedExchangeCredit <= 0) return false;
        return (
          Boolean(trackedOrder.exchangeId) &&
          String(ex.exchangeId || "").toUpperCase() ===
            String(trackedOrder.exchangeId || "").toUpperCase()
        );
      })
    : null;
  const exchangeCredit = trackedOrder
    ? usedExchangeCredit > 0
      ? usedExchangeCredit
      : linkedReplacementExchange
        ? Number(linkedReplacementExchange.originalAmount || 0)
        : 0
    : 0;
  const extraPaidAmount = trackedOrder ? Number(trackedOrder.totalAmount || 0) : 0;
  const totalPaidWithExchange = extraPaidAmount + exchangeCredit;

  if (!isCustomerLoggedIn) {
    return (
      <CustomerAuthGate
        title="Sign In to Track Your Orders"
        description="Verify your Gmail with a 6-digit OTP to view live tracking and your order history."
        reason="Sign in with your Gmail OTP to track your orders."
      />
    );
  }

  return (
    <div className={theme.layout.pageContainer}>
      <div className="max-w-3xl mx-auto">
        {/* Top Back Link */}
        <div className="mb-4">
          <Link
            to="/profile?tab=orders"
            className={`group inline-flex items-center gap-2 rounded-full border border-[#E6D5B8] bg-white pl-1.5 pr-4 py-1.5 text-xs font-semibold text-[#8B5E0B] ${theme.badges.goldHover} transition-all uppercase tracking-wider`}
          >
            <span className="grid h-6 w-6 place-items-center rounded-full border border-[#E6D5B8] bg-[#FAF7F2] text-[#8B5E0B] transition-colors group-hover:border-[#8B5E0B]/40 group-hover:bg-white/70">
              <ArrowLeft className="h-3.5 w-3.5" />
            </span>
            <span>Back to All Order Cards</span>
          </Link>
        </div>

        <div className="text-center">
          <p className={theme.typography.cursiveBanner}>Live Order Status</p>
          <h1 className={`mt-1 ${theme.typography.h1Page}`}>Track or Cancel Order</h1>
          <div className={theme.dividers.goldCentered} />
          <p className="mt-3 text-sm text-muted-foreground">
            Enter your Order ID from your confirmation page or My Orders tab to check live shipment status or cancel before dispatch.
          </p>
        </div>

        {/* Lookup Form */}
        <form onSubmit={handleSubmit} className={`mt-8 ${theme.cards.padded} space-y-4`}>
          <label className={theme.forms.label}>Order ID</label>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={queryId}
                onChange={(e) => {
                  setQueryId(e.target.value.toUpperCase());
                  setErrorMsg("");
                }}
                placeholder="e.g. VK-12345678 or MF87654321"
                className={`pl-9 font-mono uppercase ${errorMsg ? theme.forms.inputError : theme.forms.input
                  }`}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className={`shrink-0 ${theme.buttons.primary}`}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Checking...</span>
                </>
              ) : (
                <>
                  <PackageSearch className="h-4 w-4" />
                  <span>Track Order</span>
                </>
              )}
            </button>
          </div>
          {errorMsg && <p className={theme.forms.errorText}>{errorMsg}</p>}

          {customerOrders.length > 0 && (
            <div className="pt-2 border-t border-border">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Your Recent Orders:
              </p>
              <div className="flex flex-wrap gap-2">
                {customerOrders.slice(0, 5).map((ord) => (
                  <button
                    key={ord.orderId}
                    type="button"
                    onClick={() => {
                      setQueryId(ord.orderId);
                      runLookup(ord.orderId);
                    }}
                    className={`rounded-full border px-3 py-1 text-xs font-mono transition-colors cursor-pointer ${trackedOrder?.orderId === ord.orderId
                      ? theme.badges.goldShade
                      : "border-[#E6D5B8] bg-[#FAF7F2] text-[#8B5E0B] hover:border-[#B87D14]"
                      }`}
                  >
                    {ord.orderId}
                  </button>
                ))}
              </div>
            </div>
          )}
        </form>

        {/* Tracked Order Result Card */}
        {trackedOrder && (
          <div className={`mt-6 ${theme.cards.padded} space-y-5`}>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">
                  Order ID:{" "}
                  <strong className="font-mono text-foreground">
                    {trackedOrder.orderId}
                  </strong>
                </p>
                {trackedOrder.createdAt && (
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    Placed on{" "}
                    {new Date(trackedOrder.createdAt).toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    toast.info("Refreshing live order status...");
                    runLookup(trackedOrder.orderId);
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-border bg-white px-2.5 py-1 text-[11px] font-medium text-muted-foreground hover:border-[#B87D14] hover:text-[#B87D14] cursor-pointer"
                >
                  <RefreshCw className="h-3 w-3" />
                  <span>Refresh</span>
                </button>
                <span
                  className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${getStatusBadgeClasses(
                    status
                  )}`}
                >
                  {status}
                </span>
                <div className="text-right">
                  <span className="text-base font-bold text-[#12100D]">
                    {formatINR(totalPaidWithExchange)}
                  </span>
                  {exchangeCredit > 0 && (
                    <p className="text-[11px] text-[#6E5D47]">
                      Exchange {formatINR(exchangeCredit)}
                      {extraPaidAmount > 0 ? ` + Extra ${formatINR(extraPaidAmount)}` : ""}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <OrderTracker
              order={trackedOrder}
              onOrderChange={(updated) => setTrackedOrder(updated)}
            />

            {/* Items */}
            {Array.isArray(trackedOrder.items) && trackedOrder.items.length > 0 && (
              <div className="grid gap-3 sm:grid-cols-2 pt-2">
                {trackedOrder.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 rounded-lg border border-[#E6D5B8]/60 bg-[#FAF7F2]/50 p-2.5"
                  >
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-12 w-12 rounded-md object-cover shrink-0"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-foreground truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Qty: {item.qty} × {formatINR(item.price)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Payment & Shipping Address */}
            <div className="space-y-1 border-t border-border pt-3 text-xs text-muted-foreground">
              {exchangeCredit > 0 && (
                <p>
                  <strong className="text-foreground">Amount Breakdown:</strong>{" "}
                  Total {formatINR(totalPaidWithExchange)} (Exchange Credit{" "}
                  {formatINR(exchangeCredit)}
                  {extraPaidAmount > 0
                    ? ` + Extra Paid ${formatINR(extraPaidAmount)}`
                    : " — Covered in full"}
                  )
                </p>
              )}
              {trackedOrder.paymentMethod && (
                <p>
                  <strong className="text-foreground">Payment:</strong>{" "}
                  {trackedOrder.paymentLabel || trackedOrder.paymentMethod.toUpperCase()}
                  {trackedOrder.paymentDetail ? ` (${trackedOrder.paymentDetail})` : ""}
                  {trackedOrder.paymentStatus
                    ? ` — ${
                        status === "Cancelled" && trackedOrder.exchangeId
                          ? "Paid (Exchange Credit Issued)"
                          : String(trackedOrder.paymentStatus).toLowerCase() === "refunded"
                            ? "Paid (Replacement Only)"
                            : trackedOrder.paymentStatus
                      }`
                    : ""}
                </p>
              )}
              {trackedOrder.shippingAddress && (
                <p>
                  <strong className="text-foreground">Delivering to:</strong>{" "}
                  {trackedOrder.customerName} ({trackedOrder.customerPhone}) —{" "}
                  {trackedOrder.shippingAddress.address},{" "}
                  {trackedOrder.shippingAddress.city}, {trackedOrder.shippingAddress.state}{" "}
                  - {trackedOrder.shippingAddress.pin}
                </p>
              )}
            </div>
          </div>
        )}

        <div className="mt-8 text-center">
          <Link
            to="/profile?tab=orders"
            className={`group inline-flex items-center gap-2 rounded-full border border-[#E6D5B8] bg-white pl-4 pr-1.5 py-1.5 text-xs font-semibold text-[#8B5E0B] ${theme.badges.goldHover} transition-all uppercase tracking-wider`}
          >
            <span>Go to My Orders in Account</span>
            <span className="grid h-6 w-6 place-items-center rounded-full border border-[#E6D5B8] bg-[#FAF7F2] text-[#8B5E0B] transition-colors group-hover:border-[#8B5E0B]/40 group-hover:bg-white/70">
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default TrackOrderPage;
