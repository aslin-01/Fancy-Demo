import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Sparkles,
  ShoppingBag,
  Clock,
  ChevronRight,
  Bell,
  Copy,
  Check,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { ProductCard } from "@/components/common/ProductCard";
import { theme } from "@/theme";

const FALLBACK_OFFER_BANNER = "/banners/saree-banner-1.jpg";

export function OfferPage() {
  const {
    products: storeProducts,
    offers: storeOffers = [],
    refreshOffers,
  } = useStore();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState("");

  useEffect(() => {
    let active = true;
    const loadLatest = async () => {
      if (refreshOffers) {
        await refreshOffers();
      }
      if (active) setLoading(false);
    };
    loadLatest();
    return () => {
      active = false;
    };
  }, [refreshOffers]);

  // Only active, non-expired offers created in the Admin dashboard
  const offers = useMemo(() => {
    const now = new Date();
    return (storeOffers || []).filter((o) => {
      if (o.isActive === false) return false;
      if (o.validUntilDate && new Date(o.validUntilDate) < now) return false;
      return true;
    });
  }, [storeOffers]);

  // Only show products matched by an active Admin offer
  const allOfferProducts = useMemo(() => {
    return (storeProducts || []).filter((p) => p.hasActiveOffer);
  }, [storeProducts]);

  // Categories derived strictly from live admin offers and offer products
  const categories = useMemo(() => {
    const set = new Set(["All"]);
    offers.forEach((o) => {
      const cat = String(o.category || "").trim();
      if (cat && cat.toLowerCase() !== "all") set.add(cat);
    });
    allOfferProducts.forEach((p) => {
      const cat = String(p.category || "").trim();
      if (cat && cat.toLowerCase() !== "all") set.add(cat);
    });
    return Array.from(set);
  }, [offers, allOfferProducts]);

  // Keep selectedCategory valid if offers change
  useEffect(() => {
    if (selectedCategory !== "All" && !categories.includes(selectedCategory)) {
      setSelectedCategory("All");
    }
  }, [categories, selectedCategory]);

  // Active offers filtered by selected category
  const activeOffers = useMemo(() => {
    return offers.filter((o) => {
      if (selectedCategory === "All") return true;
      const offerCat = String(o.category || "").trim().toLowerCase();
      return offerCat === selectedCategory.toLowerCase() || offerCat === "all";
    });
  }, [offers, selectedCategory]);

  // Discounted products filtered by selected category
  const offerProducts = useMemo(() => {
    if (selectedCategory === "All") return allOfferProducts;
    return allOfferProducts.filter(
      (p) =>
        String(p.category || "").trim().toLowerCase() ===
        selectedCategory.toLowerCase()
    );
  }, [allOfferProducts, selectedCategory]);

  const hasAnyLiveOffer = offers.length > 0 || allOfferProducts.length > 0;

  const handleCopyCode = async (code) => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      toast.success(`Coupon code ${code} copied!`);
      setTimeout(() => setCopiedCode(""), 2200);
    } catch {
      toast.info(`Use code ${code} at checkout`);
    }
  };

  return (
    <div className="bg-[#FAF7F2] text-foreground select-none">
      {/* Page Header */}
      <section className="relative overflow-hidden bg-[#0C0A07] text-white py-14 sm:py-20 border-b border-[#E6D5B8]/30">
        <img
          src="/banners/saree-banner-1.jpg"
          alt="CF Handlooms Offers"
          className="absolute inset-0 h-full w-full object-cover object-right"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0C0A07]/95 via-[#1C150C]/80 to-[#1C150C]/25 z-10" />
        <div className="absolute -left-20 -bottom-20 w-72 h-72 bg-[#B87D14]/20 rounded-full blur-3xl pointer-events-none z-10" />

        <div className="relative z-20 max-w-7xl mx-auto px-4 text-center sm:text-left">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E6D5B8]/40 bg-white/10 px-4 py-1 text-xs font-semibold tracking-widest text-[#E6D5B8] backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 text-[#F5D061]" />
              <span>CF HANDLOOMS OFFERS</span>
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-semibold leading-tight text-white">
              Exclusive Saree Offers &amp; Deals
            </h1>
            <p className="text-sm sm:text-base text-white/85 leading-relaxed font-light">
              Live seasonal deals and handloom saree discounts published directly from our CF Handlooms store.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-14 sm:py-16 space-y-12">
        {loading && !hasAnyLiveOffer ? (
          <div className="rounded-2xl border border-[#E6D5B8] bg-white py-16 text-center shadow-xs space-y-3">
            <Loader2 className="h-8 w-8 animate-spin text-[#B87D14] mx-auto" />
            <p className="text-sm text-muted-foreground">
              Checking live storefront offers...
            </p>
          </div>
        ) : !hasAnyLiveOffer ? (
          /* Single Motivational Coming Soon Notification (when Admin has not added any offer) */
          <div className="mx-auto max-w-2xl rounded-2xl border border-[#E6D5B8] bg-[#F8F0E3] px-8 py-10 sm:px-12 sm:py-12 text-center shadow-sm flex flex-col items-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#B87D14]/40 bg-white text-[#B87D14] shadow-xs">
              <Bell className="h-6 w-6" />
            </div>
            <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.22em] text-[#B87D14]">
              Stay Tuned
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-foreground">
              Exciting Offers Coming Soon!
            </h2>
            <p className="mt-3 max-w-lg text-sm sm:text-base leading-relaxed text-muted-foreground">
              Every great weave takes patience and care. Fresh festive discounts and special handloom privileges are on the way — check back soon, or discover our timeless sarees crafted for today&apos;s celebration.
            </p>
            <div className="mt-6">
              <Link to="/shop" className={theme.buttons.primary}>
                <span>Explore Saree Collection</span>
                <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Dynamic Category Filter Tabs (shown when offers span categories) */}
            {categories.length > 1 && (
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
            )}

            {/* Admin-Created Active Offers */}
            {activeOffers.length > 0 && (
              <div className="space-y-6">
                <div className="flex items-center justify-between pb-1">
                  <div>
                    <span className="text-[11px] font-bold tracking-[0.2em] text-[#B87D14] uppercase block">
                      Live Storefront Offers
                    </span>
                    <h2 className="font-display text-2xl sm:text-3xl font-semibold text-foreground mt-0.5">
                      Active Offers
                    </h2>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                  {activeOffers.map((offer) => {
                    const discountText =
                      offer.discountType === "flat"
                        ? `FLAT ₹${Number(offer.discountValue).toLocaleString("en-IN")} OFF`
                        : `${offer.discountValue}% OFF`;
                    const validText =
                      offer.validTill ||
                      (offer.validUntilDate
                        ? `Valid till ${new Date(offer.validUntilDate).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}`
                        : "");
                    const isCopied = Boolean(offer.code && copiedCode === offer.code);

                    return (
                      <div
                        key={offer._id || offer.title}
                        className="bg-white rounded-xl border border-[#E6D5B8] overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col group"
                      >
                        <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-[#120E09]">
                          <img
                            src={offer.image || FALLBACK_OFFER_BANNER}
                            alt={offer.title}
                            onError={(e) => {
                              if (e.currentTarget.src !== window.location.origin + FALLBACK_OFFER_BANNER) {
                                e.currentTarget.src = FALLBACK_OFFER_BANNER;
                              }
                            }}
                            className="w-full h-full object-cover object-right group-hover:scale-105 transition-transform duration-700"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />

                          <div className="absolute top-4 left-4 z-10">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase bg-[#B87D14] text-white shadow-md">
                              <Sparkles className="w-3 h-3" />
                              <span>{offer.badge || "SPECIAL OFFER"}</span>
                            </span>
                          </div>

                          <div className="absolute bottom-4 left-4 right-4 z-10 flex items-end justify-between gap-2">
                            <div>
                              <span className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight block drop-shadow-md">
                                {discountText}
                              </span>
                              {offer.category && offer.category !== "All" && (
                                <p className="text-[11px] text-[#E6D5B8] font-medium">
                                  Category: {offer.category}
                                </p>
                              )}
                            </div>

                            {validText && (
                              <span className="text-[10px] text-white/90 flex items-center gap-1 bg-black/55 px-2.5 py-1 rounded-md border border-white/20 backdrop-blur-sm shrink-0">
                                <Clock className="w-3 h-3 text-[#F5D061]" />
                                <span>{validText}</span>
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-3">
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

                          {offer.hasCoupon && offer.code && (
                            <div className="p-3 rounded-lg border border-dashed border-[#B87D14]/45 bg-[#FAF7F2] flex items-center justify-between gap-3">
                              <div>
                                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                                  Offer Code
                                </span>
                                <span className="font-mono text-sm font-bold text-[#12100D] tracking-widest">
                                  {offer.code}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleCopyCode(offer.code)}
                                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors ${
                                  isCopied
                                    ? "bg-emerald-600 text-white"
                                    : "bg-[#B87D14] hover:bg-[#8B5E0B] text-white"
                                }`}
                              >
                                {isCopied ? (
                                  <>
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span>Copy</span>
                                  </>
                                )}
                              </button>
                            </div>
                          )}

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

            {/* Products Currently Discounted by Live Admin Offers */}
            {offerProducts.length > 0 && (
              <div className="space-y-6 pt-6 border-t border-[#E6D5B8]">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-bold tracking-[0.2em] text-[#B87D14] uppercase block">
                      Offer Sarees
                    </span>
                    <h2 className="font-display text-2xl sm:text-3xl font-semibold text-foreground mt-0.5">
                      {selectedCategory === "All"
                        ? "Sarees on Offer"
                        : `${selectedCategory} on Offer`}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white text-[#B87D14] border border-[#E6D5B8]">
                      {offerProducts.length}{" "}
                      {offerProducts.length === 1 ? "Piece" : "Pieces"} Available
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

                <div className={theme.layout.grid4Cols}>
                  {offerProducts.map((p) => (
                    <ProductCard
                      key={p.id || p._id || p.sku}
                      product={p}
                      imageAspect="aspect-square"
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Empty category filter state when live offers exist in other categories */}
            {activeOffers.length === 0 && offerProducts.length === 0 && (
              <div className="rounded-xl border border-dashed border-[#E6D5B8] py-16 text-center bg-white space-y-3">
                <ShoppingBag className="w-10 h-10 text-[#B87D14]/40 mx-auto" />
                <p className="font-display text-2xl font-semibold text-foreground">
                  No active offers in &ldquo;{selectedCategory}&rdquo;
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedCategory("All")}
                  className="mt-2 px-6 py-2.5 rounded-md bg-[#B87D14] hover:bg-[#8B5E0B] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer transition-colors"
                >
                  Show All Offers
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default OfferPage;
