import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  ShoppingBag,
  X,
} from "lucide-react";
import { SectionHeading } from "@/components/common/SectionHeading";
import { formatINR } from "@/data/products";
import { useStore } from "@/lib/store";
import { theme } from "@/theme";

const BASE_MODEL_IMAGE = "/looks/doll-base.jpg?v=3";

function SareeSideCard({ item, side, isActive, onHover, onLeave, onSelect }) {
  const isLeft = side === "left";

  return (
    <div
      onMouseEnter={() => onHover(item.id)}
      onMouseLeave={onLeave}
      onClick={() => onSelect(item.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(item.id);
        }
      }}
      className={`relative h-[375px] sm:h-[410px] flex flex-col justify-between overflow-hidden rounded-2xl border bg-white p-2 shadow-sm cursor-pointer select-none ${
        isActive
          ? "border-[#B87D14] bg-[#FAF7F2]"
          : "border-[#E6D5B8] hover:border-[#B87D14]"
      }`}
    >
      {/* Saree Product Image */}
      <div className="relative flex-1 min-h-0 w-full overflow-hidden rounded-xl bg-[#F5EBDC]">
        <img
          src={item.sareeImage}
          alt={item.title}
          loading="lazy"
          className="h-full w-full object-cover"
        />

        {/* Arrow indicator toward fixed center model */}
        <div
          className={`absolute bottom-2.5 ${
            isLeft ? "right-2.5" : "left-2.5"
          } inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider shadow-md ${
            isActive
              ? "bg-[#B87D14] text-white"
              : "bg-black/65 text-white opacity-90"
          }`}
        >
          {!isLeft && <ArrowLeft className="h-3 w-3" />}
          <span>{isActive ? "Wearing" : "Try Saree"}</span>
          {isLeft && <ArrowRight className="h-3 w-3" />}
        </div>
      </div>

      {/* Saree Details */}
      <div className="mt-2 space-y-1 px-0.5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#B87D14] truncate">
          {item.tag}
        </p>
        <h3 className="font-display text-base font-semibold leading-snug text-foreground line-clamp-1">
          {item.title}
        </h3>
        <div className="flex items-center justify-between pt-0.5">
          <span className="text-sm font-bold text-[#12100D]">
            {formatINR(item.price)}
          </span>
          <Link
            to={item.categoryLink}
            onClick={(e) => e.stopPropagation()}
            className="text-[11px] font-semibold text-muted-foreground hover:text-[#B87D14] underline"
          >
            View Category
          </Link>
        </div>
      </div>
    </div>
  );
}

export function InstagramReels() {
  const { products } = useStore();
  const location = useLocation();
  const [slideIdx, setSlideIdx] = useState(0);
  const [hoveredId, setHoveredId] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [modalSareeId, setModalSareeId] = useState(null);

  // Build slider strictly from active in-stock shop products that have a custom worn drapeImage uploaded
  const shopDrapeItems = useMemo(() => {
    return (products || [])
      .filter(
        (p) =>
          p &&
          p.isActive !== false &&
          p.inStock !== false &&
          p.drapeImage &&
          String(p.drapeImage).trim() !== ""
      )
      .map((p, idx) => {
        const pid = String(p.id || p._id || p.sku || `prod-${idx}`);
        const sareeImage =
          p.image ||
          (Array.isArray(p.gallery) && p.gallery[0]) ||
          (Array.isArray(p.images) && p.images[0]) ||
          "/banners/saree-banner-1.jpg";
        return {
          id: pid,
          productId: pid,
          altId: p._id ? String(p._id) : null,
          title: p.name || "Handloom Saree",
          tag: p.fabric || p.category || "CF Handlooms",
          price: Number(p.price || 0),
          sareeImage,
          dollImage: String(p.drapeImage).trim(),
          categoryLink: p.category
            ? `/shop?category=${encodeURIComponent(p.category)}`
            : "/shop",
          productUrl: `/product/${p.id || p._id}`,
        };
      });
  }, [products]);

  const rightTrackItems = useMemo(() => {
    if (shopDrapeItems.length <= 1) return shopDrapeItems;
    return shopDrapeItems.map(
      (_, i) => shopDrapeItems[(i + 1) % shopDrapeItems.length]
    );
  }, [shopDrapeItems]);

  const totalSlides = shopDrapeItems.length;

  useEffect(() => {
    if (totalSlides > 0 && slideIdx >= totalSlides) {
      setSlideIdx(0);
    }
  }, [totalSlides, slideIdx]);

  // Select and scroll to the requested saree when navigated from a Shop ProductCard drape icon
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const drapeId = params.get("drape");
    if (!drapeId || shopDrapeItems.length === 0) return;

    const matchIdx = shopDrapeItems.findIndex(
      (s) => s.id === drapeId || s.productId === drapeId || s.altId === drapeId
    );
    if (matchIdx >= 0) {
      setSelectedId(shopDrapeItems[matchIdx].id);
      setHoveredId(null);
      setSlideIdx(matchIdx);
    }

    const timer = setTimeout(() => {
      document.getElementById("hover-to-wear")?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 80);
    return () => clearTimeout(timer);
  }, [location.search, location.hash, shopDrapeItems]);

  const activeId = hoveredId || selectedId;
  const activeSaree =
    shopDrapeItems.find((s) => s.id === activeId) || null;
  const modalSaree = modalSareeId
    ? shopDrapeItems.find((s) => s.id === modalSareeId) ||
      shopDrapeItems[0] || {
        id: "base",
        title: "CF Handlooms Saree",
        dollImage: BASE_MODEL_IMAGE,
        categoryLink: "/shop",
        productUrl: "/shop",
      }
    : null;

  // Continuous auto-slide through all shop products (pauses when inspecting or modal open)
  useEffect(() => {
    if (modalSareeId || hoveredId || totalSlides <= 1) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % totalSlides);
    }, 3600);
    return () => clearInterval(timer);
  }, [modalSareeId, hoveredId, totalSlides]);

  useEffect(() => {
    if (!modalSareeId) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setModalSareeId(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalSareeId]);

  if (totalSlides === 0) return null;

  const openModal = (sareeId) => {
    setModalSareeId(sareeId || shopDrapeItems[0]?.id || "base");
  };

  const uniqueModelPortraits = Array.from(
    new Set([BASE_MODEL_IMAGE, ...shopDrapeItems.map((s) => s.dollImage)])
  );
  const currentDisplayedModel = activeSaree?.dollImage || BASE_MODEL_IMAGE;

  return (
    <section
      id="hover-to-wear"
      className="bg-[#F8F0E3] border-b border-[#E6D5B8]/60"
    >
      <div className={theme.layout.sectionContainer}>
        <SectionHeading
          eyebrow="Saree Virtual Drape"
          title="Hover a Saree to See It Draped"
        />

        {/* UNIFIED CAROUSEL ROW: [Left Sliding Card] [FIXED CENTER MODEL] [Right Sliding Card] */}
        <div
          className="relative"
          onMouseLeave={() => setHoveredId(null)}
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 lg:grid-cols-3 items-center justify-items-center gap-6 lg:gap-[47px]">
            {/* LEFT SLIDING SLOT */}
            <div className="order-2 lg:order-1 w-full max-w-[321px] sm:max-w-[347px] overflow-hidden rounded-2xl">
              <div
                className="flex transition-transform duration-500 ease-out"
                style={{ transform: `translateX(-${slideIdx * 100}%)` }}
              >
                {shopDrapeItems.map((item) => (
                  <div key={`left-${item.id}`} className="w-full shrink-0">
                    <SareeSideCard
                      item={item}
                      side="left"
                      isActive={activeId === item.id}
                      onHover={setHoveredId}
                      onLeave={() => setHoveredId(null)}
                      onSelect={setSelectedId}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* FIXED CENTER MODEL */}
            <div className="order-1 lg:order-2 w-full flex justify-center">
              <div
                onClick={() => openModal(activeSaree?.id || shopDrapeItems[0]?.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openModal(activeSaree?.id || shopDrapeItems[0]?.id);
                  }
                }}
                className={`relative flex w-full max-w-[292px] sm:max-w-[314px] flex-col overflow-hidden rounded-3xl border bg-[#F4E6CE] shadow-xl cursor-pointer ${
                  activeSaree
                    ? "border-[#B87D14]"
                    : "border-[#E6D5B8] hover:border-[#B87D14]"
                }`}
              >
                {/* Full-Body Portrait Stage */}
                <div className="relative h-[418px] sm:h-[449px] w-full overflow-hidden bg-[#F4E6CE]">
                  {uniqueModelPortraits.map((portraitUrl) => {
                    const isVisible = currentDisplayedModel === portraitUrl;
                    return (
                      <img
                        key={portraitUrl}
                        src={portraitUrl}
                        alt={
                          activeSaree
                            ? `${activeSaree.title} worn look`
                            : "CF Handlooms Saree Virtual Drape Model"
                        }
                        className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-500 ease-out select-none ${
                          isVisible
                            ? "opacity-100 z-10"
                            : "opacity-0 pointer-events-none"
                        }`}
                      />
                    );
                  })}

                  {/* Shimmer sweep when draping a saree */}
                  <div
                    key={activeId || "base"}
                    className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-in fade-in duration-500 z-10 opacity-0"
                  />
                </div>

                {/* Bottom Info Bar */}
                <div className="h-[62px] flex items-center border-t border-[#E6D5B8] bg-white px-2.5">
                  {activeSaree ? (
                    <div className="flex w-full items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={activeSaree.sareeImage}
                          alt={activeSaree.title}
                          className="h-10 w-10 shrink-0 rounded-lg border border-[#E5A922] object-cover bg-white"
                        />
                        <div className="min-w-0">
                          <p className="font-display text-sm font-semibold text-[#12100D] truncate">
                            {activeSaree.title}
                          </p>
                          <p className="text-xs font-bold text-[#12100D]">
                            {formatINR(activeSaree.price)}
                          </p>
                        </div>
                      </div>

                      <Link
                        to={activeSaree.productUrl}
                        onClick={(e) => e.stopPropagation()}
                        className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-[#B87D14] hover:bg-[#C98704] px-3.5 py-2 text-xs font-semibold text-white transition-colors"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" />
                        <span>Shop Look</span>
                      </Link>
                    </div>
                  ) : (
                    <p className="w-full text-center text-xs font-medium text-foreground">
                      Hover or click saree to wear &bull; Click model for full view
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* RIGHT SLIDING SLOT */}
            <div className="order-3 lg:order-3 w-full max-w-[321px] sm:max-w-[347px] overflow-hidden rounded-2xl">
              <div
                className="flex transition-transform duration-500 ease-out"
                style={{ transform: `translateX(-${slideIdx * 100}%)` }}
              >
                {rightTrackItems.map((item) => (
                  <div key={`right-${item.id}`} className="w-full shrink-0">
                    <SareeSideCard
                      item={item}
                      side="right"
                      isActive={activeId === item.id}
                      onHover={setHoveredId}
                      onLeave={() => setHoveredId(null)}
                      onSelect={setSelectedId}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* FULL-VIEW HUMAN SAMPLE MODAL */}
      {modalSaree && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-6 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={modalSaree.title}
          onClick={() => setModalSareeId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[94vh] flex-col items-center overflow-hidden rounded-2xl border border-[#E5A922]/40 bg-[#F4E6CE] shadow-2xl"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setModalSareeId(null)}
              aria-label="Close full view"
              className="absolute right-3 top-3 z-20 rounded-full bg-black/70 p-2 text-white hover:bg-[#B87D14] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <img
              src={modalSaree.dollImage}
              alt={modalSaree.title}
              className="max-h-[78vh] w-auto object-contain select-none"
            />

            {/* Modal Bottom Actions Bar */}
            <div className="w-full border-t border-[#E6D5B8] bg-white px-4 py-3 flex flex-wrap items-center justify-center gap-3">
              <Link
                to={modalSaree.categoryLink || "/shop"}
                onClick={() => setModalSareeId(null)}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#B47816] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#B47816] hover:bg-[#FAF7F2] transition-colors"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>View Products</span>
              </Link>
              <Link
                to={modalSaree.productUrl || "/shop"}
                onClick={() => setModalSareeId(null)}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-[#C9912A] via-[#B47816] to-[#8C5B0B] px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white shadow-sm hover:from-[#D89E30] hover:to-[#9E6910] transition-all"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Buy Now</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default InstagramReels;
