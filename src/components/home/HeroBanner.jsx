import React, { useState, useEffect, useCallback, useRef } from "react";
import { Link } from "react-router-dom";
import { theme } from "@/theme";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000/api";

const sanitizeBannerImage = (img) => {
  const s = String(img || "").trim();
  if (!s || /^\/banners\/banner-\d+\.jpg/i.test(s)) {
    return "/banners/saree-banner-1.jpg";
  }
  return s;
};

export function HeroBanner() {
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);
  const sliderRef = useRef(null);

  useEffect(() => {
    let isMounted = true;
    fetch(`${API_BASE}/banners`)
      .then((res) => res.json())
      .then((json) => {
        if (!isMounted) return;
        const list = Array.isArray(json?.data) ? json.data : Array.isArray(json) ? json : [];
        setSlides(list.filter((b) => b.isActive !== false));
      })
      .catch((err) => {
        console.error("Failed to load hero banners:", err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const slideCount = slides.length;

  useEffect(() => {
    if (current >= slideCount && slideCount > 0) {
      setCurrent(0);
    }
  }, [current, slideCount]);

  const nextSlide = useCallback(() => {
    setCurrent((prev) => (prev + 1) % slideCount);
  }, [slideCount]);

  const prevSlide = useCallback(() => {
    setCurrent((prev) => (prev - 1 + slideCount) % slideCount);
  }, [slideCount]);

  // Autoplay timer
  useEffect(() => {
    if (isPaused || slideCount <= 1) return;
    const timer = setInterval(() => {
      nextSlide();
    }, 6000);
    return () => clearInterval(timer);
  }, [isPaused, nextSlide, slideCount]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "ArrowLeft") prevSlide();
      if (e.key === "ArrowRight") nextSlide();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [prevSlide, nextSlide]);

  // Touch swipe support
  const minSwipeDistance = 45;
  const onTouchStart = (e) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };
  const onTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };
  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    if (distance > minSwipeDistance) {
      nextSlide();
    } else if (distance < -minSwipeDistance) {
      prevSlide();
    }
  };

  return (
    <section
      id="hero"
      ref={sliderRef}
      className="relative overflow-hidden bg-[#0C0A07] select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      aria-roledescription="carousel"
      aria-label="Featured Collections Hero Slider"
    >
      {/* Slides Container */}
      <div className="relative h-[78vh] min-h-[580px] sm:min-h-[600px] w-full overflow-hidden">
        {!loading && slideCount === 0 ? null : slides.map((slide, index) => {
          const isActive = index === current;
          return (
            <div
              key={slide._id || slide.id || index}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${isActive ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
                }`}
              aria-hidden={!isActive}
            >
              {/* Background Image — Right aligned to highlight the saree weave showcase */}
              <img
                src={sanitizeBannerImage(slide.image)}
                alt={slide.alt || slide.title}
                width={1920}
                height={1080}
                className={`h-full w-full object-cover object-right sm:object-center md:object-right transition-transform duration-[7000ms] ease-out ${isActive ? "scale-105" : "scale-100"
                  }`}
                loading={index === 0 ? "eager" : "lazy"}
              />

              {/* Soft Gradient for text legibility on the left while preserving vivid background colors */}
              <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

              {/* Text & CTAs Content Overlay */}
              <div className="absolute inset-0 flex items-center pt-12 pb-16 sm:pt-14 sm:pb-20">
                <div className="mx-auto w-full max-w-7xl px-6 sm:px-12">
                  <div
                    className={`max-w-xl transition-all duration-700 delay-150 ${isActive
                      ? "translate-y-0 opacity-100"
                      : "translate-y-4 opacity-0"
                      }`}
                  >
                    {/* Badge / Tag */}
                    {slide.tag && (
                      <div className="inline-flex items-center gap-2 rounded-full border border-[#E5A922]/50 bg-[#8B5E0B]/70 px-3.5 py-1 text-xs tracking-widest text-white backdrop-blur-md mb-4 shadow-md">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#E5A922] animate-pulse" />
                        <span>{slide.tag}</span>
                      </div>
                    )}

                    {/* Cursive Eyebrow */}
                    {slide.cursive && (
                      <p className="font-cursive text-3xl sm:text-4xl text-[#F2C94C]">
                        {slide.cursive}
                      </p>
                    )}

                    {/* Main Headline */}
                    <h1 className={`mt-2 ${theme.typography.h1Hero}`}>
                      {slide.title}
                    </h1>

                    {/* Subtitle / Description */}
                    {slide.description && (
                      <p className="mt-4 text-base leading-relaxed text-white/90 sm:text-lg">
                        {slide.description}
                      </p>
                    )}

                    {/* Action Buttons */}
                    <div className="mt-9 sm:mt-11 flex flex-wrap gap-4">
                      {slide.primaryCta && slide.primaryCta.label && (
                        <Link
                          to={slide.primaryCta.to || "/shop"}
                          className={theme.buttons.primary}
                        >
                          {slide.primaryCta.label}
                        </Link>
                      )}
                      {slide.secondaryCta && slide.secondaryCta.label && (
                        <Link
                          to={slide.secondaryCta.to || "/shop"}
                          className={theme.buttons.outlineLight}
                        >
                          {slide.secondaryCta.label}
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Dots Indicator (only show if multiple slides) */}
      {slideCount > 1 && (
        <div className="absolute bottom-5 sm:bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
          {slides.map((_, dotIdx) => (
            <button
              key={dotIdx}
              onClick={() => setCurrent(dotIdx)}
              className={`transition-all duration-300 rounded-full ${dotIdx === current
                ? "w-8 h-2 bg-[#E5A922]"
                : "w-2 h-2 bg-white/40 hover:bg-white/70"
                }`}
              aria-label={`Go to slide ${dotIdx + 1}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default HeroBanner;
