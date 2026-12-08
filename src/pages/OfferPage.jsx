import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  ChevronRight,
  Bell,
  Loader2,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { ProductCard } from "@/components/common/ProductCard";
import { ZariDivider } from "@/components/common/ZariDivider";
import { theme } from "@/theme";

export function OfferPage() {
  const {
    products: storeProducts,
    banners = [],
    refreshOffers,
  } = useStore();
  const headerBannerImage = banners.find((b) => b.image)?.image || "";
  const [loading, setLoading] = useState(true);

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

  // Only show products matched by an active Admin offer
  const offerProducts = useMemo(() => {
    return (storeProducts || []).filter((p) => p.hasActiveOffer);
  }, [storeProducts]);

  const hasAnyLiveOffer = offerProducts.length > 0;

  return (
    <div className="bg-[#FAF7F2] text-foreground select-none">
      {/* Page Header */}
      <section className={theme.sections.heroDark}>
        {headerBannerImage && (
          <img
            src={headerBannerImage}
            alt="CF Handlooms Offers"
            className="absolute inset-0 h-full w-full object-cover object-right"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0C0A07]/95 via-[#1C150C]/85 to-[#1C150C]/45 z-10" />
        <div className="absolute -left-20 -bottom-20 w-72 h-72 bg-[#B87D14]/20 rounded-full blur-3xl pointer-events-none z-10" />

        <div className="relative z-20 w-full max-w-7xl mx-auto px-4 text-center sm:text-left">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E6D5B8]/40 bg-white/10 px-4 py-1 text-xs font-semibold tracking-widest text-[#E6D5B8] backdrop-blur-md">
              <img
                src="/Golden%20Handlooms%20Heritage%20Emblem.png"
                alt="CF Handlooms"
                className="h-4 w-4 shrink-0 rounded-full object-contain bg-[#0C0A07] border border-[#B87D14]/40"
              />
              <span>CF HANDLOOMS OFFERS</span>
            </div>
            <p className={theme.typography.cursiveBanner}>Weaver &amp; Festive Deals</p>
            <h1 className={theme.typography.h1Hero}>
              Exclusive Saree Offers &amp; Deals
            </h1>
            <p className={theme.typography.heroLead}>
              Explore limited-time privileges on Arumanai handloom cottons, floral organza drapes, Luxury Soft Silks, and wholesale bundles — all with assured 5-day delivery.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-10 sm:py-16 space-y-10 sm:space-y-12">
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
          <div className="space-y-6 sm:space-y-8">
            <div>
              <div className="relative flex flex-col items-center text-center gap-3 pb-4">
                <div>
                  <p className={theme.typography.cursiveEyebrow}>Offer Sarees</p>
                  <h2 className={`mt-1 ${theme.typography.h2Section}`}>
                    Sarees on Offer
                  </h2>
                </div>

                <div className="hidden sm:block sm:absolute sm:right-0 sm:bottom-4">
                  <Link
                    to="/shop"
                    className={theme.buttons.primarySm}
                  >
                    <span>View Full Shop</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Stylish Zari Weave Flourish Divider */}
              <ZariDivider />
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
      </div>
    </div>
  );
}

export default OfferPage;
