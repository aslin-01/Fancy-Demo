import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  ShoppingBag,
  X,
} from "lucide-react";
import { SectionHeading } from "@/components/common/SectionHeading";
import { useStore } from "@/lib/store";
import { BASE_DRAPE_SAREE, SIDE_SAREES } from "@/data/sarees";
import { theme } from "@/theme";

const ALL_SAREES = SIDE_SAREES;
const RIGHT_TRACK_SAREES = ALL_SAREES.map(
  (_, i) => ALL_SAREES[(i + 1) % ALL_SAREES.length]
);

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
      {/* Folded Saree Image */}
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
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#B87D14]">
          {item.tag}
        </p>
        <h3 className="font-display text-base font-semibold leading-snug text-foreground line-clamp-1">
          {item.title}
        </h3>
        <div className="flex items-center justify-between pt-0.5">
          <span className="text-sm font-bold text-[#B87D14]">
            ₹{item.price.toLocaleString("en-IN")}
          </span>
          <Link
            to={item.link}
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
  const [slideIdx, setSlideIdx] = useState(0);
  const [hoveredId, setHoveredId] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [modalSareeId, setModalSareeId] = useState(null);

  const totalSlides = ALL_SAREES.length;
  const activeId = hoveredId || selectedId;
  const activeSaree = ALL_SAREES.find((s) => s.id === activeId) || null;
  const modalSaree = modalSareeId
    ? [BASE_DRAPE_SAREE, ...ALL_SAREES].find((s) => s.id === modalSareeId) ||
      BASE_DRAPE_SAREE
    : null;

  const modalProduct = modalSaree
    ? (products || []).find(
        (p) =>
          String(p.id) === String(modalSaree.productId) ||
          String(p._id) === String(modalSaree.productId)
      ) || (products || [])[0]
    : null;

  const viewProductsUrl = modalProduct?.category
    ? `/shop?category=${encodeURIComponent(modalProduct.category)}`
    : modalSaree?.link || "/shop";

  const buyNowProductUrl = modalProduct
    ? `/product/${modalProduct.id || modalProduct._id}`
    : "/shop";

  // Unified auto-slide for left & right saree cards (only pause while full-view modal is open)
  useEffect(() => {
    if (modalSareeId || totalSlides <= 1) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % totalSlides);
    }, 3800);
    return () => clearInterval(timer);
  }, [modalSareeId, totalSlides]);

  useEffect(() => {
    if (!modalSareeId) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setModalSareeId(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalSareeId]);

  const openModal = (sareeId) => {
    setModalSareeId(sareeId || BASE_DRAPE_SAREE.id);
  };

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
            {/* LEFT SLIDING SLOT (+10% width & height) */}
            <div className="order-2 lg:order-1 w-full max-w-[321px] sm:max-w-[347px] overflow-hidden rounded-2xl">
              <div
                className="flex transition-transform duration-500 ease-out"
                style={{ transform: `translateX(-${slideIdx * 100}%)` }}
              >
                {ALL_SAREES.map((item) => (
                  <div key={item.id} className="w-full shrink-0">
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

            {/* FIXED CENTER HUMAN / DOLL MODEL */}
            <div className="order-1 lg:order-2 w-full flex justify-center">
              <div
                onClick={() => openModal(activeSaree?.id || BASE_DRAPE_SAREE.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openModal(activeSaree?.id || BASE_DRAPE_SAREE.id);
                  }
                }}
                className={`relative flex h-full w-full max-w-[292px] sm:max-w-[314px] flex-col overflow-hidden rounded-3xl border bg-[#F4E6CE] shadow-xl cursor-pointer ${
                  activeSaree
                    ? "border-[#B87D14]"
                    : "border-[#E6D5B8] hover:border-[#B87D14]"
                }`}
              >
                {/* Full-Body Portrait Stage */}
                <div className="relative h-[418px] sm:h-[449px] w-full overflow-hidden bg-[#F4E6CE]">
                  {/* Default Base Doll (Classic Maroon Kanjivaram Silk) */}
                  <img
                    src={BASE_DRAPE_SAREE.dollImage}
                    alt="CF Handlooms Saree Virtual Drape Model"
                    className={`absolute inset-0 h-full w-full object-contain object-center transition-opacity duration-500 ease-out select-none ${
                      activeSaree ? "opacity-0" : "opacity-100"
                    }`}
                  />

                  {/* Same Model Draped in Each Hovered Saree */}
                  {ALL_SAREES.map((item) => {
                    const visible = activeId === item.id;
                    return (
                      <img
                        key={item.id}
                        src={item.dollImage}
                        alt={`${item.title} worn look`}
                        className={`absolute inset-0 h-full w-full object-contain object-center transition-opacity duration-500 ease-out select-none ${
                          visible ? "opacity-100 z-10" : "opacity-0 pointer-events-none"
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

                {/* Bottom Info Bar (fixed height so hovering never shifts side cards vertically) */}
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
                          <p className="text-xs font-bold text-[#B87D14]">
                            ₹{activeSaree.price.toLocaleString("en-IN")}
                          </p>
                        </div>
                      </div>

                      <Link
                        to={activeSaree.link}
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

            {/* RIGHT SLIDING SLOT (+10% width & height) */}
            <div className="order-3 lg:order-3 w-full max-w-[321px] sm:max-w-[347px] overflow-hidden rounded-2xl">
              <div
                className="flex transition-transform duration-500 ease-out"
                style={{ transform: `translateX(-${slideIdx * 100}%)` }}
              >
                {RIGHT_TRACK_SAREES.map((item) => (
                  <div key={item.id} className="w-full shrink-0">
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
                to={viewProductsUrl}
                onClick={() => setModalSareeId(null)}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#B47816] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#B47816] hover:bg-[#FAF7F2] transition-colors"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>View Products</span>
              </Link>
              <Link
                to={buyNowProductUrl}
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
