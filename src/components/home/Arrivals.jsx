import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useStore } from "@/lib/store";
import { SectionHeading } from "@/components/common/SectionHeading";
import { ProductCard } from "@/components/common/ProductCard";
import { theme } from "@/theme";

export function Arrivals() {
  const { products } = useStore();
  const [mobileIndex, setMobileIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef(null);

  const newArrivals = useMemo(() => {
    const flagged = products.filter((p) => p.isNew);
    if (flagged.length > 0) return flagged.slice(0, 4);
    return [...products]
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .slice(0, 4);
  }, [products]);

  useEffect(() => {
    if (isPaused || newArrivals.length <= 1) return;
    const timer = setInterval(() => {
      setMobileIndex((prev) => (prev >= newArrivals.length - 1 ? 0 : prev + 1));
    }, 3200);
    return () => clearInterval(timer);
  }, [isPaused, newArrivals.length]);

  if (newArrivals.length === 0) return null;

  const safeIndex = Math.min(mobileIndex, newArrivals.length - 1);

  const handleTouchStart = (e) => {
    setIsPaused(true);
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current !== null && newArrivals.length > 1) {
      const endX = e.changedTouches?.[0]?.clientX ?? touchStartX.current;
      const delta = endX - touchStartX.current;
      if (delta < -40) {
        setMobileIndex((prev) =>
          prev >= newArrivals.length - 1 ? 0 : prev + 1
        );
      } else if (delta > 40) {
        setMobileIndex((prev) =>
          prev <= 0 ? newArrivals.length - 1 : prev - 1
        );
      }
    }
    touchStartX.current = null;
    setIsPaused(false);
  };

  return (
    <section id="arrivals" className="bg-[#FFFDF9] border-b border-[#E6D5B8]/60">
      <div className={theme.layout.sectionContainer}>
        <SectionHeading eyebrow="Just In" title="New Arrivals" />

        {/* Mobile Single-Card Auto & Swipe Carousel */}
        <div className="sm:hidden">
          <div
            className="mx-auto max-w-[340px] overflow-hidden"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div
              className="flex transition-transform duration-500 ease-out"
              style={{ transform: `translateX(-${safeIndex * 100}%)` }}
            >
              {newArrivals.map((p) => (
                <div key={p.id} className="w-full shrink-0 px-0.5">
                  <ProductCard
                    product={p}
                    imageAspect="aspect-square"
                    priceClassName="text-[15px] sm:text-[17px]"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tablet & Desktop Grid */}
        <div className="hidden sm:grid sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
          {newArrivals.map((p) => (
            <ProductCard key={p.id} product={p} imageAspect="aspect-square" />
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            to="/shop?sort=newest"
            className={theme.buttons.primary}
          >
            View All New Arrivals
          </Link>
        </div>
      </div>
    </section>
  );
}

export default Arrivals;
