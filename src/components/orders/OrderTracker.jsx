import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeftRight,
  Ban,
  CheckCircle2,
  Clock,
  Loader2,
  Package,
  PackageCheck,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import {
  EXCHANGE_WINDOW_DAYS,
  formatShortDate,
  getExchangeStatusBadgeClasses,
  getExchangeWindowInfo,
  isExchangeActionRequired,
  normalizeExchangeStatus,
} from "@/lib/exchangeUtils";
import { useStore } from "@/lib/store";
import { theme } from "@/theme";

export const TRACK_STEPS = [
  {
    key: "Pending",
    label: "Order Placed",
    desc: "We have received your order and confirmed your details.",
    icon: CheckCircle2,
  },
  {
    key: "Processing",
    label: "Packing & Quality Check",
    desc: "Your saree weave is being inspected, folded & packed carefully.",
    icon: Package,
  },
  {
    key: "Shipped",
    label: "Shipped & In Transit",
    desc: "Handed over to our courier partner for doorstep delivery.",
    icon: Truck,
  },
  {
    key: "Delivered",
    label: "Delivered",
    desc: "Delivered to your verified delivery address.",
    icon: PackageCheck,
  },
];

const CANCEL_REASONS = [
  "Ordered by mistake",
  "Need to change delivery address",
  "Changed mind / selected another design",
  "Expected delivery takes too long",
];

export function normalizeOrderStatus(order) {
  const raw = order?.orderStatus || order?.status || "Pending";
  if (raw === "Confirmed") return "Pending";
  return raw;
}

export function getStatusBadgeClasses(status) {
  switch (status) {
    case "Delivered":
      return "bg-emerald-50 border-emerald-200 text-emerald-700";
    case "Shipped":
      return "bg-sky-50 border-sky-200 text-sky-700";
    case "Processing":
      return "bg-amber-50 border-amber-200 text-amber-800";
    case "Cancelled":
      return "bg-rose-50 border-rose-200 text-rose-700";
    default:
      return "bg-[#FAF7F2] border-[#E6D5B8] text-[#B87D14]";
  }
}

function formatTimelineDate(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return "";
  }
}

export function OrderTracker({ order, onOrderChange }) {
  const { cancelCustomerOrder, customerExchanges, fetchOrderExchanges } = useStore();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedReason, setSelectedReason] = useState(CANCEL_REASONS[0]);
  const [customReason, setCustomReason] = useState("");
  const [cancelling, setCancelling] = useState(false);

  const status = normalizeOrderStatus(order);
  const isCancelled = status === "Cancelled";
  const canCancel = status === "Pending" || status === "Processing";
  const exchangeInfo = getExchangeWindowInfo(order);
  const orderExchange = customerExchanges.find(
    (ex) =>
      String(ex.orderNumber || "").toUpperCase() ===
      String(order?.orderId || "").toUpperCase()
  );

  useEffect(() => {
    if (status === "Delivered" && order?.orderId) {
      fetchOrderExchanges(order.orderId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, order?.orderId]);

  const activeIdx = TRACK_STEPS.findIndex((s) => s.key === status);
  const resolvedStepIdx = activeIdx >= 0 ? activeIdx : 0;
  const progressPercent = isCancelled
    ? 100
    : ((resolvedStepIdx + 1) / TRACK_STEPS.length) * 100;

  const handleConfirmCancel = async () => {
    const finalReason =
      selectedReason === "Other"
        ? customReason.trim() || "Cancelled by customer"
        : customReason.trim()
          ? `${selectedReason} — ${customReason.trim()}`
          : selectedReason;

    setCancelling(true);
    try {
      const updated = await cancelCustomerOrder(order.orderId, finalReason);
      setConfirmOpen(false);
      toast.success(`Order ${order.orderId} has been cancelled.`);
      if (onOrderChange) onOrderChange(updated);
    } catch (err) {
      toast.error(err.message || "Could not cancel order.");
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Timeline Header & Progress Bar */}
      <div className="rounded-xl border border-[#E6D5B8] bg-[#FAF7F2]/65 p-5 space-y-5">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold uppercase tracking-wider text-foreground">
              {isCancelled
                ? "Order Timeline — Cancelled"
                : `Order Timeline — Step ${resolvedStepIdx + 1} of ${TRACK_STEPS.length}`}
            </span>
            <span className="font-semibold text-[#B87D14]">
              {isCancelled
                ? "Cancelled"
                : TRACK_STEPS[resolvedStepIdx]?.label}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-white border border-[#E6D5B8]">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isCancelled ? "bg-rose-500" : "bg-gradient-to-r from-[#B87D14] to-[#E5A922]"
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Vertical Connected Timeline */}
        {isCancelled ? (
          <div className="relative pl-1 space-y-0">
            {/* Step 1: Order Placed */}
            <div className="relative flex gap-4 pb-6">
              <div
                aria-hidden="true"
                className="absolute left-[15px] top-8 bottom-0 w-0.5 bg-rose-300"
              />
              <div className="relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#B87D14] text-white shadow-xs">
                <CheckCircle2 className="h-4 w-4" />
              </div>
              <div className="pt-0.5">
                <p className="text-sm font-semibold text-foreground">Order Placed</p>
                <p className="text-xs text-muted-foreground">
                  {formatTimelineDate(order.createdAt) || "Received"}
                </p>
              </div>
            </div>

            {/* Step 2: Cancelled */}
            <div className="relative flex gap-4">
              <div className="relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-rose-600 text-white ring-4 ring-rose-100">
                <Ban className="h-4 w-4" />
              </div>
              <div className="flex-1 rounded-lg border border-rose-200 bg-white p-3.5 space-y-1.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-rose-700">Order Cancelled</p>
                  <span className="rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700">
                    {order.paymentStatus === "Refunded"
                      ? "Refund Initiated"
                      : order.paymentMethod === "cod"
                        ? "No Charge (COD)"
                        : `Payment: ${order.paymentStatus || "Refunded"}`}
                  </span>
                </div>
                {(order.cancelledAt || order.updatedAt) && (
                  <p className="text-[11px] text-muted-foreground">
                    Cancelled on {formatTimelineDate(order.cancelledAt || order.updatedAt)}
                  </p>
                )}
                {(order.cancelReason || (order.notes && order.notes.includes("Cancelled:"))) && (
                  <p className="text-rose-900 pt-0.5">
                    <strong>Reason:</strong>{" "}
                    {order.cancelReason ||
                      order.notes.split("Cancelled:").pop()?.trim()}
                  </p>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="relative pl-1 space-y-0">
            {TRACK_STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isCompleted = idx < resolvedStepIdx || (status === "Delivered" && idx === resolvedStepIdx);
              const isCurrent = idx === resolvedStepIdx && status !== "Delivered";
              const isReached = idx <= resolvedStepIdx;
              const isLast = idx === TRACK_STEPS.length - 1;

              return (
                <div
                  key={step.key}
                  className={`relative flex gap-4 ${isLast ? "" : "pb-6"}`}
                >
                  {/* Vertical connecting line */}
                  {!isLast && (
                    <div
                      aria-hidden="true"
                      className={`absolute left-[15px] top-8 bottom-0 w-0.5 transition-colors ${
                        idx < resolvedStepIdx ? "bg-[#B87D14]" : "bg-[#E6D5B8]"
                      }`}
                    />
                  )}

                  {/* Timeline Node Circle */}
                  <div
                    className={`relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full border transition-all ${
                      isCurrent
                        ? "border-[#B87D14] bg-[#B87D14] text-white ring-4 ring-[#F5EEDB]"
                        : isCompleted
                          ? "border-[#B87D14] bg-[#B87D14] text-white"
                          : "border-[#E6D5B8] bg-white text-muted-foreground"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>

                  {/* Step Content */}
                  <div
                    className={`flex-1 rounded-lg border px-4 py-3 transition-all ${
                      isCurrent
                        ? "border-[#B87D14] bg-white shadow-xs"
                        : isReached
                          ? "border-[#E6D5B8] bg-white/85"
                          : "border-border/60 bg-white/40 opacity-65"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-foreground">
                        {step.label}
                      </p>
                      {isCurrent ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF7F2] border border-[#E6D5B8] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#B87D14]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#B87D14] animate-pulse" />
                          Current Stage
                        </span>
                      ) : isCompleted ? (
                        <span className="text-[11px] font-semibold text-emerald-700">
                          Completed
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          <span>Pending</span>
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-xs text-muted-foreground">{step.desc}</p>

                    {idx === 0 && order.createdAt && (
                      <p className="mt-1.5 text-[11px] font-medium text-[#8B5E0B]">
                        {formatTimelineDate(order.createdAt)}
                      </p>
                    )}

                    {isReached && idx > 0 && idx === resolvedStepIdx && (order.deliveredAt || order.updatedAt) && (
                      <p className="mt-1.5 text-[11px] font-medium text-[#8B5E0B]">
                        {step.key === "Delivered" ? "Delivered " : "Updated "}
                        {formatTimelineDate(
                          step.key === "Delivered"
                            ? order.deliveredAt || order.updatedAt
                            : order.updatedAt
                        )}
                      </p>
                    )}

                    {step.key === "Shipped" && order.trackingNumber && (
                      <div className="mt-2.5 inline-flex flex-wrap items-center gap-2 rounded-md border border-[#E6D5B8] bg-[#FAF7F2] px-3 py-1.5 text-xs">
                        <span className="text-muted-foreground">Courier Tracking ID:</span>
                        <strong className="font-mono text-foreground tracking-wider">
                          {order.trackingNumber}
                        </strong>
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Cancel Order Action / Confirmation */}
      {!isCancelled && (
        <div>
          {canCancel ? (
            !confirmOpen ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-white px-4 py-3">
                <p className="text-xs text-muted-foreground">
                  Need changes? You can cancel this order before it is shipped.
                </p>
                <button
                  type="button"
                  onClick={() => setConfirmOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-rose-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 transition-colors cursor-pointer"
                >
                  <Ban className="h-3.5 w-3.5" />
                  <span>Cancel Order</span>
                </button>
              </div>
            ) : (
              <div className="rounded-lg border border-rose-200 bg-rose-50/50 p-4 space-y-3">
                <div className="flex items-start gap-2 text-xs text-rose-900">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-rose-600" />
                  <div>
                    <p className="font-semibold">Cancel Order {order.orderId}?</p>
                    <p className="text-muted-foreground mt-0.5">
                      Select a cancellation reason below. Prepaid payments are refunded automatically.
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {[...CANCEL_REASONS, "Other"].map((reason) => (
                    <button
                      key={reason}
                      type="button"
                      onClick={() => setSelectedReason(reason)}
                      className={`rounded-full border px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                        selectedReason === reason
                          ? "border-[#B87D14] bg-[#B87D14] text-white"
                          : "border-border bg-white text-foreground hover:border-[#E6D5B8]"
                      }`}
                    >
                      {reason}
                    </button>
                  ))}
                </div>

                <input
                  type="text"
                  value={customReason}
                  onChange={(e) => setCustomReason(e.target.value)}
                  placeholder="Optional note or additional details..."
                  className={theme.forms.input}
                />

                <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    disabled={cancelling}
                    onClick={() => setConfirmOpen(false)}
                    className={theme.buttons.secondarySm}
                  >
                    Keep Order
                  </button>
                  <button
                    type="button"
                    disabled={cancelling}
                    onClick={handleConfirmCancel}
                    className="inline-flex items-center gap-1.5 rounded-md bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    {cancelling ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>Cancelling...</span>
                      </>
                    ) : (
                      <>
                        <Ban className="h-3.5 w-3.5" />
                        <span>Confirm Cancel Order</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )
          ) : status === "Delivered" ? (
            <div className="space-y-3">
              {orderExchange ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#B87D14]/60 bg-[#FAF7F2] px-4 py-3.5">
                  <div className="space-y-1 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-foreground">
                        {orderExchange.requestNumber}
                      </span>
                      {orderExchange.exchangeId && (
                        <span className="rounded-md border border-[#B87D14]/60 bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-[#8B5E0B]">
                          {orderExchange.exchangeId}
                        </span>
                      )}
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getExchangeStatusBadgeClasses(
                          orderExchange.status
                        )}`}
                      >
                        {normalizeExchangeStatus(orderExchange.status)}
                      </span>
                    </div>
                    <p className="text-muted-foreground">
                      {isExchangeActionRequired(orderExchange) ? (
                        <strong className="text-[#8B5E0B]">
                          Reason verified by owner — please choose a replacement product (₹
                          {Number(orderExchange.originalAmount || 0).toLocaleString("en-IN")} or above).
                        </strong>
                      ) : (
                        <>
                          Exchange requested for{" "}
                          <strong>{orderExchange.productName}</strong> ({orderExchange.reason})
                        </>
                      )}
                    </p>
                  </div>
                  <Link
                    to={`/exchange/${encodeURIComponent(
                      orderExchange.requestNumber || orderExchange._id
                    )}`}
                    className={theme.buttons.primary}
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5" />
                    <span>
                      {isExchangeActionRequired(orderExchange)
                        ? "Select Replacement Product"
                        : "View Exchange Details"}
                    </span>
                  </Link>
                </div>
              ) : exchangeInfo.isEligible ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E6D5B8] bg-[#FAF7F2] px-4 py-3.5">
                  <div className="space-y-0.5 text-xs">
                    <p className="font-semibold text-foreground">
                      5-Day Product Exchange Available
                    </p>
                    <p className="text-muted-foreground">
                      Delivered on {formatShortDate(exchangeInfo.deliveredAt)}. You can request an exchange until{" "}
                      <strong className="text-[#8B5E0B]">
                        {formatShortDate(exchangeInfo.expiresAt)}
                      </strong>{" "}
                      ({exchangeInfo.daysRemaining} day
                      {exchangeInfo.daysRemaining > 1 ? "s" : ""} remaining).
                    </p>
                  </div>
                  <Link
                    to={`/exchange?order=${encodeURIComponent(order.orderId)}`}
                    className={theme.buttons.primary}
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5" />
                    <span>Request Exchange</span>
                  </Link>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  Delivered on {formatShortDate(exchangeInfo.deliveredAt)}. The{" "}
                  {EXCHANGE_WINDOW_DAYS}-day online exchange window expired on{" "}
                  {formatShortDate(exchangeInfo.expiresAt)}.
                </p>
              )}
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">
              This order is already <strong>{status}</strong> and can no longer be cancelled online.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
