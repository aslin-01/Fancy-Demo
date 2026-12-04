import React from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { formatINR } from "@/data/products";
import { useStore } from "@/lib/store";
import { PAYMENT_METHODS } from "@/lib/paymentUtils";
import { theme } from "@/theme";

export function OrderSuccessPage() {
  const [searchParams] = useSearchParams();
  const { customerOrders } = useStore();
  const order = searchParams.get("order") || "";
  const total = Number(searchParams.get("total")) || 0;
  const exchangeId = searchParams.get("exchangeId") || "";
  const exchangeCredit = Number(searchParams.get("credit")) || 0;
  const savedOrder = customerOrders.find((o) => o.orderId === order);

  const methodCode = savedOrder?.paymentMethod || searchParams.get("method") || "upi";
  const paymentLabel =
    savedOrder?.paymentLabel ||
    PAYMENT_METHODS.find((m) => m.value === methodCode)?.label ||
    (methodCode === "cod" ? "Cash on Delivery" : "UPI");
  const paymentDetail = savedOrder?.paymentDetail || searchParams.get("detail") || "";
  const paymentStatus =
    savedOrder?.paymentStatus ||
    searchParams.get("status") ||
    (methodCode === "cod" ? "Pending" : "Paid");

  return (
    <div className={theme.layout.narrowContainer}>
      <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#F5EEDB] text-[#B87D14] border border-[#E6D5B8]">
        <CheckCircle2 className="h-9 w-9 text-[#B87D14]" />
      </div>
      <p className={`mt-6 ${theme.typography.cursiveBanner}`}>Thank You</p>
      <h1 className={`mt-1 ${theme.typography.h1Page}`}>
        Your Order is Confirmed
      </h1>
      <p className="mt-3 text-muted-foreground">
        Order <span className="font-mono font-medium text-foreground">{order}</span>{" "}
        has been placed successfully. A confirmation email has been sent.
      </p>

      {(total > 0 || exchangeId || savedOrder?.exchangeId) && (
        <div className={`mx-auto mt-8 max-w-sm ${theme.cards.padded} space-y-2`}>
          <p className={theme.typography.metaMuted}>
            {(exchangeId || savedOrder?.exchangeId)
              ? "Extra Balance Paid"
              : "Total Amount"}
          </p>
          <p className={`mt-1 ${theme.typography.priceBig}`}>
            {formatINR(total)}
          </p>
          <div className="pt-2 border-t border-border text-xs space-y-1">
            {(exchangeId || savedOrder?.exchangeId) && (
              <p className="text-emerald-700 font-medium">
                Exchange Credit Applied ({exchangeId || savedOrder?.exchangeId}): −{" "}
                {formatINR(exchangeCredit || savedOrder?.exchangeCreditUsed || 0)}
              </p>
            )}
            <p className="text-foreground font-medium">
              Payment Mode: <span className="text-[#B87D14]">{paymentLabel}</span>
            </p>
            {paymentDetail && (
              <p className="text-muted-foreground">{paymentDetail}</p>
            )}
            <p className="pt-1">
              <span
                className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold border ${
                  paymentStatus === "Paid"
                    ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                    : "bg-amber-50 border-amber-200 text-amber-800"
                }`}
              >
                {paymentStatus === "Paid"
                  ? "Payment Paid"
                  : "Pay Cash / UPI on Delivery"}
              </span>
            </p>
          </div>
        </div>
      )}

      <div className="mt-10 flex flex-wrap justify-center gap-4">
        {order && (
          <Link
            to={`/track-order?order=${encodeURIComponent(order)}`}
            className={theme.buttons.primary}
          >
            Track This Order
          </Link>
        )}
        <Link
          to="/profile?tab=orders"
          className={order ? theme.buttons.outlineMaroon : theme.buttons.primary}
        >
          View My Orders
        </Link>
        <Link
          to="/shop"
          className="rounded-sm border border-border px-8 py-3.5 text-sm font-semibold tracking-[0.15em] uppercase transition-colors hover:bg-secondary"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}

export default OrderSuccessPage;
