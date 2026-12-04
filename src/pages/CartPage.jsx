import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Heart,
  Info,
  Lock,
  Minus,
  Plus,
  RefreshCw,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { formatINR } from "@/data/products";
import { useStore } from "@/lib/store";
import { theme } from "@/theme";

const COUPONS = { FESTIVE10: 0.1, WELCOME5: 0.05 };

function getColorSwatchHex(colorText = "") {
  const lower = String(colorText).toLowerCase();
  if (lower.includes("ruby") || lower.includes("red") || lower.includes("maroon")) return "#8B1E24";
  if (lower.includes("emerald") || lower.includes("green")) return "#156338";
  if (lower.includes("blue") || lower.includes("sapphire")) return "#1E40AF";
  if (lower.includes("pink") || lower.includes("rose")) return "#BE185D";
  if (lower.includes("pearl") || lower.includes("white") || lower.includes("cream")) return "#EDE6D6";
  if (lower.includes("silver")) return "#9CA3AF";
  return "#C9912A";
}

export function CartPage() {
  const {
    cart,
    setQty,
    removeFromCart,
    clearCart,
    toggleWishlist,
    wishlist,
    subtotal,
    products,
  } = useStore();
  const [coupon, setCoupon] = useState("");
  const [applied, setApplied] = useState(null);
  const [couponMsg, setCouponMsg] = useState(null);

  const lines = cart
    .map((l) => ({
      ...l,
      product: products.find(
        (p) => String(p.id) === String(l.productId) || String(p._id) === String(l.productId)
      ),
    }))
    .filter((l) => l.product);

  const totalItems = lines.reduce((sum, l) => sum + l.qty, 0);
  const discountRate = applied ? COUPONS[applied] ?? 0 : 0;
  const discount = Math.round(subtotal * discountRate);
  const taxableSubtotal = Math.max(0, subtotal - discount);
  const freeShippingThreshold = 5000;
  const shipping = taxableSubtotal >= freeShippingThreshold || subtotal === 0 ? 0 : 149;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - taxableSubtotal);
  const total = taxableSubtotal + shipping;

  const applyCoupon = (e) => {
    e.preventDefault();
    const code = coupon.trim().toUpperCase();
    if (COUPONS[code]) {
      setApplied(code);
      setCouponMsg(`Coupon ${code} applied — ${COUPONS[code] * 100}% off!`);
    } else {
      setApplied(null);
      setCouponMsg("Invalid coupon code. Try FESTIVE10 or WELCOME5.");
    }
  };

  const handleClearCart = () => {
    clearCart();
    toast.info("All items removed from your cart.");
  };

  const handleMoveAllToWishlist = () => {
    lines.forEach(({ product }) => {
      const pid = product.id || product._id;
      if (!wishlist.includes(pid)) {
        toggleWishlist(pid);
      }
    });
    clearCart();
    toast.success("All cart items moved to your Wishlist.");
  };

  if (lines.length === 0) {
    return (
      <div className={theme.layout.emptyState}>
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-full border border-[#E6D5B8] bg-[#F4EAD6]/70 text-[#B47816]">
          <ShoppingCart className="h-9 w-9 stroke-[1.5]" />
        </div>
        <h1 className={`mt-5 ${theme.typography.h1Page}`}>Your cart is empty</h1>
        <p className="mt-3 text-muted-foreground">
          Discover our handloom cotton, soft silk, floral organza, and bridal sarees.
        </p>
        <Link to="/shop" className={`mt-8 ${theme.buttons.primary}`}>
          Shop Sarees
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#FBF7EE]">
      {/* Top Ornate Banner Header */}
      <section className="border-b border-[#E6D5B8] bg-gradient-to-b from-[#F4EAD6]/85 via-[#FBF7EE] to-[#FBF7EE] py-9 sm:py-11 text-center px-4">
        <div className="mx-auto flex max-w-md items-center justify-center gap-3 text-[#B47816]">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#C9912A]" />
          <span className="grid h-8 w-8 place-items-center rounded-full border border-[#E6D5B8] bg-white shadow-xs">
            <Sparkles className="h-4 w-4 text-[#B47816]" />
          </span>
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#C9912A]" />
        </div>
        <h1 className="mt-2 font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#12100D]">
          Shopping Cart
        </h1>
        <p className="mt-2 text-sm text-[#6E5D47]">
          Review your selected sarees &amp; textiles before checkout
        </p>
      </section>

      {/* Main Cart & Order Summary Workspace */}
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid gap-8 lg:grid-cols-[1fr_380px] items-start">
          {/* LEFT: Unified Your Cart Container */}
          <div className="overflow-hidden rounded-2xl border border-[#E6D5B8] bg-white shadow-sm">
            {/* Cart Card Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6D5B8]/80 bg-[#FFFDF9] px-6 py-4">
              <h2 className="font-display text-2xl font-bold text-[#12100D]">
                Your Cart{" "}
                <span className="text-base font-normal text-[#6E5D47]">
                  ({totalItems} {totalItems === 1 ? "Item" : "Items"})
                </span>
              </h2>
              <button
                type="button"
                onClick={handleClearCart}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E5D47] hover:text-destructive transition-colors cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear Cart</span>
              </button>
            </div>

            {/* Cart Item Rows */}
            <div className="divide-y divide-[#E6D5B8]/70 px-4 sm:px-6">
              {lines.map(({ product, qty }) => {
                const pid = product.id || product._id;
                const swatchColor = getColorSwatchHex(product.color || product.stone);
                return (
                  <div
                    key={pid}
                    className="py-5 grid grid-cols-1 sm:grid-cols-[96px_1fr_auto_auto] gap-4 items-center"
                  >
                    {/* Thumbnail */}
                    <Link
                      to={`/product/${pid}`}
                      className="shrink-0 overflow-hidden rounded-xl border border-[#E6D5B8] bg-[#FAF7F2] w-24 h-24"
                    >
                      <img
                        src={product.image}
                        alt={product.name}
                        width={400}
                        height={400}
                        className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                      />
                    </Link>

                    {/* Item Details */}
                    <div className="min-w-0 space-y-1">
                      <Link
                        to={`/product/${pid}`}
                        className="block font-display text-lg font-semibold text-[#12100D] hover:text-[#B47816] transition-colors leading-snug"
                      >
                        {product.name}
                      </Link>
                      <p className="text-xs text-[#6E5D47]">
                        {product.fabric || "Handloom Weave"} &bull; {product.category}
                      </p>
                      <div className="pt-1 space-y-0.5 text-xs text-[#6E5D47]">
                        <p className="flex items-center gap-2">
                          <span
                            className="inline-block h-3 w-3 rounded-full border border-black/15 shrink-0"
                            style={{ backgroundColor: swatchColor }}
                          />
                          <span>
                            Color :{" "}
                            <strong className="font-medium text-[#12100D]">
                              {product.color || "Heritage Gold"}
                            </strong>
                          </span>
                        </p>
                        <p className="pl-5">
                          Finish :{" "}
                          <strong className="font-medium text-[#12100D]">
                            {product.occasion || "Free Size"}
                          </strong>
                        </p>
                      </div>
                    </div>

                    {/* Quantity Stepper */}
                    <div className="flex items-center justify-between sm:justify-center gap-4">
                      <div className="inline-flex h-9 items-center rounded-md border border-[#E6D5B8] bg-[#FAF7F2]">
                        <button
                          type="button"
                          onClick={() => setQty(pid, qty - 1)}
                          className="grid h-full w-8 place-items-center text-[#12100D] hover:bg-[#F4EAD6] rounded-l-md transition-colors cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-9 text-center text-sm font-semibold text-[#12100D]">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQty(pid, qty + 1)}
                          className="grid h-full w-8 place-items-center text-[#12100D] hover:bg-[#F4EAD6] rounded-r-md transition-colors cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Line Total & Remove X */}
                    <div className="flex items-center justify-between sm:justify-end gap-4">
                      <div className="text-left sm:text-right min-w-[92px]">
                        <p className="text-base sm:text-lg font-bold text-[#12100D]">
                          {formatINR(product.price * qty)}
                        </p>
                        {qty > 1 && (
                          <p className="text-[11px] text-[#6E5D47]">
                            ({formatINR(product.price)} &times; {qty})
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(pid)}
                        aria-label={`Remove ${product.name}`}
                        className="rounded-full p-1.5 text-[#6E5D47] hover:bg-rose-50 hover:text-destructive transition-colors cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom Actions Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E6D5B8]/80 bg-[#FFFDF9] px-6 py-4">
              <Link
                to="/shop"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#12100D] hover:text-[#B47816] transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Continue Shopping</span>
              </Link>

              <button
                type="button"
                onClick={handleMoveAllToWishlist}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#E6D5B8] bg-[#FAF7F2] px-4 py-2 text-xs font-semibold text-[#12100D] hover:border-[#B47816] hover:bg-[#F4EAD6] transition-colors cursor-pointer"
              >
                <Heart className="h-3.5 w-3.5 text-[#B47816]" />
                <span>Move All to Wishlist</span>
              </button>
            </div>
          </div>

          {/* RIGHT: Order Summary Card */}
          <aside className="rounded-2xl border border-[#E6D5B8] bg-white p-6 shadow-sm h-fit">
            <h2 className="border-b border-[#E6D5B8]/80 pb-3 font-display text-2xl font-bold text-[#12100D]">
              Order Summary
            </h2>

            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-[#6E5D47]">
                  Subtotal ({totalItems} {totalItems === 1 ? "Item" : "Items"})
                </dt>
                <dd className="font-semibold text-[#12100D]">{formatINR(subtotal)}</dd>
              </div>

              <div className="flex items-center justify-between">
                <dt
                  className="inline-flex items-center gap-1 text-[#6E5D47]"
                  title="Free shipping on orders of ₹5,000 and above"
                >
                  <span>Shipping</span>
                  <Info className="h-3.5 w-3.5 text-[#6E5D47]/80" />
                </dt>
                <dd className="font-semibold text-[#12100D]">
                  {shipping === 0 ? "₹0" : formatINR(shipping)}
                </dd>
              </div>
            </dl>

            {/* Free Shipping Indicator Pill */}
            <div
              className={`mt-3 flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${shipping === 0
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-[#E6D5B8] bg-[#FAF7F2] text-[#8B5E0B]"
                }`}
            >
              <Truck className="h-4 w-4 shrink-0" />
              <span>
                {shipping === 0
                  ? "Free Shipping Applied on Orders Above ₹5,000"
                  : `Add ${formatINR(remainingForFreeShipping)} more for Free Shipping`}
              </span>
            </div>

            {/* Coupon Input */}
            <form
              onSubmit={applyCoupon}
              className="mt-4 flex overflow-hidden rounded-md border border-[#E6D5B8] bg-[#FAF7F2]"
            >
              <input
                value={coupon}
                onChange={(e) => setCoupon(e.target.value)}
                placeholder="Coupon code (FESTIVE10)"
                className="w-full bg-transparent px-3 py-2 text-xs outline-none placeholder:text-[#6E5D47]/70"
              />
              <button
                type="submit"
                className="shrink-0 bg-gradient-to-r from-[#C9912A] via-[#B47816] to-[#8C5B0B] px-4 text-xs font-semibold uppercase tracking-wider text-white hover:from-[#D89E30] hover:to-[#9E6910] transition-all cursor-pointer"
              >
                Apply
              </button>
            </form>
            {couponMsg && (
              <p className="mt-1.5 text-xs text-[#6E5D47]">{couponMsg}</p>
            )}

            <dl className="mt-4 space-y-2.5 text-sm">
              {discount > 0 && (
                <div className="flex items-center justify-between text-emerald-700 font-medium">
                  <dt>Discount ({applied})</dt>
                  <dd>&minus; {formatINR(discount)}</dd>
                </div>
              )}

              <div className="flex items-center justify-between border-t border-[#E6D5B8] pt-4">
                <dt className="text-base font-bold text-[#12100D]">Total Amount</dt>
                <dd className="text-2xl font-bold text-[#12100D]">{formatINR(total)}</dd>
              </div>
            </dl>

            <Link
              to="/checkout"
              className="mt-5 w-full inline-flex items-center justify-center gap-2 rounded-md bg-gradient-to-r from-[#D59E34] via-[#B47816] to-[#8B5E0B] py-3.5 text-sm font-bold tracking-[0.08em] uppercase text-white shadow-md transition-all duration-200 hover:from-[#DFAA3F] hover:to-[#99670E] hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0"
            >
              <Lock className="h-4 w-4" />
              <span>Proceed to Checkout</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            {/* Accepted Payment Modes */}
            <div className="mt-5 pt-4 border-t border-[#E6D5B8]/60 text-center space-y-2.5">
              <p className="text-[11px] font-medium text-[#6E5D47]">We Accept</p>
              <div className="flex flex-wrap items-center justify-center gap-2 text-[10px] font-bold tracking-wide">
                <span className="rounded border border-[#E6D5B8] bg-[#FAF7F2] px-2.5 py-1 text-[#12100D]">
                  UPI
                </span>
                <span className="rounded border border-[#E6D5B8] bg-[#FAF7F2] px-2.5 py-1 text-[#1D4ED8]">
                  VISA
                </span>
                <span className="rounded border border-[#E6D5B8] bg-[#FAF7F2] px-2.5 py-1 text-[#B91C1C]">
                  Mastercard
                </span>
                <span className="rounded border border-[#E6D5B8] bg-[#FAF7F2] px-2.5 py-1 text-[#0F766E]">
                  RuPay
                </span>
                <span className="rounded border border-[#E6D5B8] bg-[#FAF7F2] px-2.5 py-1 text-[#6E5D47]">
                  NetBanking
                </span>
              </div>
            </div>
          </aside>
        </div>

        {/* Bottom 4-Column Trust & Feature Strip */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 rounded-2xl border border-[#E6D5B8] bg-[#F4EAD6]/55 px-6 py-5">
          {[
            {
              icon: ShieldCheck,
              title: "Secure Payments",
              desc: "100% Safe & Encrypted",
            },
            {
              icon: Truck,
              title: "Free Shipping",
              desc: "On Orders Above ₹5,000",
            },
            {
              icon: RefreshCw,
              title: "Easy Exchange",
              desc: "Hassle-Free Replacement",
            },
            {
              icon: Award,
              title: "Authentic Craftsmanship",
              desc: "Genuine & Quality Assured",
            },
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <div key={feat.title} className="flex items-center gap-3.5">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#E6D5B8] bg-white text-[#B47816] shadow-xs">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#12100D]">{feat.title}</p>
                  <p className="text-xs text-[#6E5D47]">{feat.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default CartPage;
