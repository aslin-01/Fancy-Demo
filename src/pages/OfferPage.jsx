import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Tag,
  Copy,
  Check,
  Sparkles,
  ShoppingBag,
  Percent,
  Clock,
  ShieldCheck,
  Gift,
  ArrowRight,
  ExternalLink,
  ChevronRight
} from "lucide-react";
import { useStore } from "@/lib/store";
import { ProductCard } from "@/components/common/ProductCard";
import { theme } from "@/theme";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000/api";

const FALLBACK_OFFERS = [
  {
    _id: "fb-1",
    order: 1,
    title: "Luxury Soft Silk Privilege",
    subtitle: "Flat 15% savings on our signature ₹1,250+ Luxury Soft Silk tissue-zari sarees.",
    offerType: "with_coupon",
    hasCoupon: true,
    code: "SOFTSILK15",
    discountType: "percentage",
    discountValue: 15,
    minOrderValue: 2000,
    badge: "SOFT SILK EDIT",
    image: "/banners/saree-banner-1.jpg",
    validTill: "Valid until 31 Dec 2026",
    terms: "Valid on Luxury Soft Silk purchases above ₹2,000. Use code SOFTSILK15 at checkout.",
    category: "Luxury Soft Silk",
    isActive: true,
  },
  {
    _id: "fb-2",
    order: 2,
    title: "Kanchipuram & Bridal Temple Savings",
    subtitle: "Enjoy Flat ₹500 instant savings on Kanchipuram Silk and Bridal Wedding weaves.",
    offerType: "with_coupon",
    hasCoupon: true,
    code: "SILK500",
    discountType: "flat",
    discountValue: 500,
    minOrderValue: 3000,
    badge: "FESTIVE EXCLUSIVE",
    image: "/banners/saree-banner-3.jpg",
    validTill: "Valid until 15 Jan 2027",
    terms: "Applicable on Kanchipuram Silk & Bridal sarees above ₹3,000.",
    category: "Kanchipuram Silk",
    isActive: true,
  },
  {
    _id: "fb-3",
    order: 3,
    title: "First Order Welcome Courtesy",
    subtitle: "Welcome to CF Handlooms @Arumanai. Take 10% off your first online saree order.",
    offerType: "with_coupon",
    hasCoupon: true,
    code: "WELCOME10",
    discountType: "percentage",
    discountValue: 10,
    minOrderValue: 880,
    badge: "NEW CUSTOMER",
    image: "/banners/saree-banner-2.jpg",
    validTill: "Ongoing for New Customers",
    terms: "Valid on first purchase across all handloom cotton, floral organza, and silk sarees.",
    category: "All",
    isActive: true,
  },
  {
    _id: "fb-4",
    order: 4,
    title: "Wholesale & Boutique Pack Deal",
    subtitle: "Special bulk boutique savings on 5-saree wholesale & gifting packs.",
    offerType: "with_coupon",
    hasCoupon: true,
    code: "WHOLESALE15",
    discountType: "percentage",
    discountValue: 15,
    minOrderValue: 4500,
    badge: "WHOLESALE DEAL",
    image: "/sarees/soft-silk-stack.jpg",
    validTill: "Valid for Limited Time",
    terms: "Valid on Wholesale Packs & multi-saree cart orders above ₹4,500.",
    category: "Wholesale Packs",
    isActive: true,
  },
];

export function OfferPage() {
  const { products: storeProducts, categories: storeCategories } = useStore();
  const [offers, setOffers] = useState(FALLBACK_OFFERS);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [copiedCode, setCopiedCode] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const fetchOffers = async () => {
      try {
        const res = await fetch(`${API_BASE}/offers`, {
          cache: "no-store",
          signal: AbortSignal.timeout(4000),
        });
        if (res.ok) {
          const json = await res.json();
          if (json.success && Array.isArray(json.data) && json.data.length > 0) {
            if (isMounted) setOffers(json.data);
          }
        }
      } catch (e) {
        // Fallback remains active
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchOffers();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => {
      setCopiedCode(null);
    }, 2500);
  };

  // Derive unique categories from active offers and store categories
  const categories = useMemo(() => {
    const set = new Set(["All"]);
    offers.forEach((o) => {
      if (o.isActive && o.category && o.category !== "All") {
        set.add(o.category);
      }
    });
    if (Array.isArray(storeCategories)) {
      storeCategories.forEach((c) => {
        const name = typeof c === "string" ? c : c?.name;
        if (name && name !== "All") set.add(name);
      });
    }
    return Array.from(set);
  }, [offers, storeCategories]);

  // Active coupon offers
  const couponOffers = useMemo(() => {
    return offers.filter((o) => {
      if (!o.isActive) return false;
      const isCoupon = o.offerType !== "without_coupon" && o.hasCoupon !== false;
      if (!isCoupon) return false;
      if (selectedCategory === "All") return true;
      return (
        (o.category || "").toLowerCase() === selectedCategory.toLowerCase() ||
        o.category === "All"
      );
    });
  }, [offers, selectedCategory]);

  // Active direct (without coupon) offers
  const directOffers = useMemo(() => {
    return offers.filter((o) => {
      if (!o.isActive) return false;
      return o.offerType === "without_coupon" || o.hasCoupon === false;
    });
  }, [offers]);

  // Filter products on offer to render in the exact ProductCard grid
  const offerProducts = useMemo(() => {
    if (!storeProducts || storeProducts.length === 0) return [];

    // Collect product IDs / SKUs tagged in direct offers
    const taggedProductIds = new Set();
    const categoriesWithAllOffers = new Set();

    directOffers.forEach((o) => {
      if (o.applyToAllInCategory && o.category && o.category !== "All") {
        categoriesWithAllOffers.add(o.category.toLowerCase());
      }
      if (Array.isArray(o.selectedProducts)) {
        o.selectedProducts.forEach((id) => taggedProductIds.add(String(id).trim()));
      }
    });

    const hasSpecificDirectOffers = taggedProductIds.size > 0 || categoriesWithAllOffers.size > 0;

    let matched = storeProducts.filter((p) => {
      const pId = String(p.id || p._id || "").trim();
      const pSku = String(p.sku || "").trim();
      const pCategory = String(p.category || "").toLowerCase().trim();

      // If specific direct offers exist, check if product belongs to them
      if (hasSpecificDirectOffers) {
        if (taggedProductIds.has(pId) || (pSku && taggedProductIds.has(pSku))) {
          return true;
        }
        if (categoriesWithAllOffers.has(pCategory)) {
          return true;
        }
      }

      // Check if product has a promotional MRP discount
      const hasDiscount = p.mrp && Number(p.mrp) > Number(p.price);
      if (hasDiscount) return true;

      // If no specific direct offer products are tagged yet, include products from active coupon offer categories
      if (!hasSpecificDirectOffers) {
        const activeCategories = offers
          .filter((o) => o.isActive && o.category && o.category !== "All")
          .map((o) => o.category.toLowerCase());
        if (activeCategories.includes(pCategory)) return true;
      }

      return false;
    });

    // If still nothing matched, fallback to all store products so the grid is never blank
    if (matched.length === 0) {
      matched = storeProducts;
    }

    // Now filter by selected category
    if (selectedCategory !== "All") {
      matched = matched.filter(
        (p) => (p.category || "").toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    return matched;
  }, [storeProducts, directOffers, offers, selectedCategory]);

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-foreground select-none pb-20">
      {/* Editorial Luxury Hero Header */}
      <section className="relative overflow-hidden bg-[#0C0A07] text-white py-14 sm:py-20 border-b border-[#E6D5B8]/30">
        <img
          src="/banners/saree-banner-1.jpg"
          alt="CF Handlooms Festive & Wholesale Saree Offers"
          className="absolute inset-0 h-full w-full object-cover object-right"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0C0A07]/95 via-[#1C150C]/80 to-[#1C150C]/25 z-10" />
        <div className="absolute -left-20 -bottom-20 w-72 h-72 bg-[#B87D14]/20 rounded-full blur-3xl pointer-events-none z-10" />

        <div className="relative z-20 max-w-7xl mx-auto px-4 text-center sm:text-left flex flex-col sm:flex-row sm:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E6D5B8]/40 bg-white/10 px-4 py-1 text-xs font-semibold tracking-widest text-[#E6D5B8] backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 text-[#F5D061] animate-pulse" />
              <span>ARUMANAI WEAVER PRIVILEGES</span>
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-semibold leading-tight text-white">
              Exclusive Saree Offers &amp; Wholesale Deals
            </h1>
            <p className="text-sm sm:text-base text-white/85 leading-relaxed font-light">
              Shop CF Handlooms direct discounts on Luxury Soft Silk, Floral Organza, Handloom Cotton, and Kanchipuram temple sarees — delivered within 5 days.
            </p>
          </div>

          <div className="hidden lg:flex items-center gap-4 bg-white/10 border border-[#E6D5B8]/30 rounded-2xl p-5 backdrop-blur-md shrink-0 shadow-lg">
            <div className="w-12 h-12 rounded-xl bg-[#E5A922]/25 border border-[#E6D5B8]/40 flex items-center justify-center text-[#E6D5B8]">
              <Gift className="w-6 h-6 stroke-[2]" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-[#F5D061] font-bold">First Order Gift</p>
              <p className="text-sm font-semibold text-white">Use code WELCOME10</p>
              <p className="text-[11px] text-white/75">10% OFF on your first saree order</p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 pt-10 space-y-12">
        {/* Category Tabs Filter */}
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 pb-4 border-b border-[#E6D5B8]">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs font-semibold tracking-wider uppercase transition-all duration-200 cursor-pointer shrink-0 ${
                selectedCategory === cat
                  ? "bg-[#B87D14] text-white shadow-md shadow-[#B87D14]/20"
                  : "bg-white text-muted-foreground border border-[#E6D5B8] hover:border-[#B87D14] hover:text-[#B87D14]"
              }`}
            >
              {cat === "All" ? "All Offers" : cat}
            </button>
          ))}
        </div>

        {/* ── SECTION 1: PROMOTIONAL COUPON CARDS ── */}
        {couponOffers.length > 0 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between pb-1">
              <div>
                <span className="text-[11px] font-bold tracking-[0.2em] text-[#B87D14] uppercase block">
                  Promotional Codes
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-foreground mt-0.5">
                  Exclusive Discount Coupons
                </h2>
              </div>
              <span className="text-xs text-muted-foreground font-medium hidden sm:block">
                Copy code and enter at checkout
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
              {couponOffers.map((offer) => {
                const isCopied = copiedCode === offer.code;
                const discountText =
                  offer.discountType === "flat"
                    ? `FLAT ₹${offer.discountValue.toLocaleString()} OFF`
                    : `${offer.discountValue}% OFF`;

                return (
                  <div
                    key={offer._id || offer.code}
                    className="bg-white rounded-xl border border-[#E6D5B8] overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col group"
                  >
                    {/* Top Thumbnail with Badge & Discount Banner */}
                    <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-[#120E09]">
                      <img
                        src={offer.image}
                        alt={offer.title}
                        className="w-full h-full object-cover object-right group-hover:scale-105 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />

                      {/* Badge */}
                      <div className="absolute top-4 left-4 z-10">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase bg-[#B87D14] text-white shadow-md">
                          <Sparkles className="w-3 h-3" />
                          <span>{offer.badge || "COUPON DEAL"}</span>
                        </span>
                      </div>

                      {/* Discount Stamped Ribbon */}
                      <div className="absolute bottom-4 left-4 right-4 z-10 flex items-end justify-between gap-2">
                        <div>
                          <span className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight block drop-shadow-md">
                            {discountText}
                          </span>
                          <p className="text-[11px] text-[#E6D5B8] font-medium">
                            {offer.minOrderValue > 0
                              ? `On orders above ₹${offer.minOrderValue.toLocaleString()}`
                              : "No minimum purchase required"}
                          </p>
                        </div>

                        {offer.validTill && (
                          <span className="text-[10px] text-white/90 flex items-center gap-1 bg-black/55 px-2.5 py-1 rounded-md border border-white/20 backdrop-blur-sm shrink-0">
                            <Clock className="w-3 h-3 text-[#F5D061]" />
                            <span>{offer.validTill}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Body Content */}
                    <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-1.5">
                        <h3 className="font-display text-xl sm:text-2xl font-semibold text-foreground leading-snug">
                          {offer.title}
                        </h3>
                        {offer.subtitle && (
                          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                            {offer.subtitle}
                          </p>
                        )}
                      </div>

                      {/* Coupon Code Strip */}
                      <div className="p-3.5 rounded-lg border-2 border-dashed border-[#B87D14]/45 bg-[#FAF7F2] flex items-center justify-between gap-3">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                            Coupon Code
                          </span>
                          <span className="font-mono text-base font-bold text-[#8B5E0B] tracking-widest">
                            {offer.code}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleCopyCode(offer.code)}
                          className={`flex items-center gap-1.5 px-4 py-2 rounded-md text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                            isCopied
                              ? "bg-emerald-600 text-white"
                              : "bg-[#B87D14] hover:bg-[#8B5E0B] text-white shadow-sm"
                          }`}
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5 stroke-[3]" />
                              <span>Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy Code</span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* Terms */}
                      {offer.terms && (
                        <p className="text-[11px] text-muted-foreground leading-relaxed pt-2 border-t border-[#E6D5B8]/60">
                          * {offer.terms}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── SECTION 2: PRODUCTS ON OFFER (EXACT SAME 4-COL PRODUCTCARD GRID) ── */}
        <div className="space-y-6 pt-6 border-t border-[#E6D5B8]">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold tracking-[0.2em] text-[#B87D14] uppercase block">
                Special Offer Collection
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-foreground mt-0.5">
                {selectedCategory === "All"
                  ? "Sarees on Exclusive Offer"
                  : `${selectedCategory} on Offer`}
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                Handloom &amp; powerloom sarees from Arumanai with direct discounts and wholesale value.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white text-[#B87D14] border border-[#E6D5B8]">
                {offerProducts.length} {offerProducts.length === 1 ? "Piece" : "Pieces"} Available
              </span>
              <Link
                to="/shop"
                className="text-xs font-semibold text-[#B87D14] hover:text-[#8B5E0B] flex items-center gap-1 hover:underline ml-2"
              >
                <span>View Full Shop</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {offerProducts.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#E6D5B8] py-20 text-center bg-white space-y-3">
              <ShoppingBag className="w-12 h-12 text-[#B87D14]/40 mx-auto" />
              <p className="font-display text-2xl font-semibold text-foreground">
                No sarees found on offer for "{selectedCategory}"
              </p>
              <p className="text-xs text-muted-foreground">
                Please check another category or browse our full saree catalog.
              </p>
              <button
                type="button"
                onClick={() => setSelectedCategory("All")}
                className="mt-3 px-6 py-2.5 rounded-md bg-[#B87D14] hover:bg-[#8B5E0B] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors"
              >
                View All Offers
              </button>
            </div>
          ) : (
            <div className={theme.layout.grid4Cols}>
              {offerProducts.map((p) => (
                <ProductCard
                  key={p.id || p._id || p.sku}
                  product={p}
                  imageAspect="aspect-square"
                />
              ))}
            </div>
          )}
        </div>

        {/* ── SECTION 3: HOW TO REDEEM ── */}
        <div className="bg-white rounded-xl border border-[#E6D5B8] p-6 sm:p-8 shadow-sm space-y-6">
          <div className="text-center sm:text-left space-y-1">
            <span className="text-[11px] font-bold text-[#B87D14] tracking-[0.2em] uppercase">
              Privilege Guidelines
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-foreground">
              How to Apply Your Festive Offer
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="p-5 rounded-xl bg-[#FAF7F2] border border-[#E6D5B8] space-y-2">
              <div className="w-8 h-8 rounded-full bg-[#B87D14] text-white font-bold flex items-center justify-center text-xs">
                1
              </div>
              <h4 className="font-display text-lg font-semibold text-foreground">Select Your Sarees</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Browse our soft silk, floral organza, cotton, or wholesale sarees and add items to your shopping cart.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-[#FAF7F2] border border-[#E6D5B8] space-y-2">
              <div className="w-8 h-8 rounded-full bg-[#B87D14] text-white font-bold flex items-center justify-center text-xs">
                2
              </div>
              <h4 className="font-display text-lg font-semibold text-foreground">Claim Your Offer</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Direct offers are already discounted. For coupon deals, click "Copy Code" on the offer banner above.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-[#FAF7F2] border border-[#E6D5B8] space-y-2">
              <div className="w-8 h-8 rounded-full bg-[#B87D14] text-white font-bold flex items-center justify-center text-xs">
                3
              </div>
              <h4 className="font-display text-lg font-semibold text-foreground">Instant Savings</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Enter your coupon during checkout for additional instant discount applied directly to your order total.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OfferPage;