import React, { useRef, useState, useEffect } from "react";
import { Star, CheckCircle2, Quote } from "lucide-react";
import { SectionHeading } from "@/components/common/SectionHeading";

// ─── 5 HARDCODED TESTIMONIALS ─────────────────────────────────────────────────
const TESTIMONIALS = [
  {
    id: 1,
    name: "Aswina Aghas",
    city: "Arumanai, Tamil Nadu",
    product: "Ivory Botanical Floral Handloom Saree",
    rating: 5,
    verified: true,
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80",
    review:
      "Ordered the ₹880 ivory floral saree after seeing @cfhandlooms on Instagram. The drape is airy and graceful, the pastel botanical print looks boutique-grade, and it reached me in just 4 days!",
    date: "1 week ago",
  },
  {
    id: 2,
    name: "Sharmi Manu",
    city: "Marthandam, Tamil Nadu",
    product: "Luxury Soft Silk Saree — Tissue Zari Edition",
    rating: 5,
    verified: true,
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80",
    review:
      "We picked multiple Luxury Soft Silk sarees at ₹1,250 each for family gifting. Unbeatable lustre and smooth pallu weave for this price — CF Handlooms wholesale & retail service is genuinely trustworthy.",
    date: "2 weeks ago",
  },
  {
    id: 3,
    name: "Meenakshi Sundaram",
    city: "Chennai, Tamil Nadu",
    product: "Arumanai Mustard Gold Temple Border Silk Saree",
    rating: 5,
    verified: true,
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80",
    review:
      "Wore the mustard gold temple silk saree for our family temple function. Rich color contrast and crisp maroon zari border! Arrived safely within 5 days to Chennai.",
    date: "3 weeks ago",
  },
  {
    id: 4,
    name: "Kavitha Natarajan",
    city: "Nagercoil, Tamil Nadu",
    product: "CF Wholesale 5-Saree Boutique Combo Pack",
    rating: 5,
    verified: true,
    avatar: "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?auto=format&fit=crop&w=200&q=80",
    review:
      "As a boutique reseller, booking bulk wholesale saree packs from CF Handlooms Arumanai has been effortless. Quick WhatsApp catalog support and consistent loom quality across every piece.",
    date: "1 month ago",
  },
  {
    id: 5,
    name: "Divya Bharathi K.",
    city: "Bengaluru, Karnataka",
    product: "Midnight Navy Powerloom Gold Zari Butti Saree",
    rating: 5,
    verified: true,
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
    review:
      "The midnight navy powerloom saree holds crisp pleats effortlessly through an entire workday and evening reception. Rich gold buttis and wide border at direct weaver prices.",
    date: "1 month ago",
  },
];

export function Testimonial() {
  const sliderRef = useRef(null);
  const [isPaused, setIsPaused] = useState(false);

  // Automatic smooth carousel (no arrow buttons, pauses on hover/touch)
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      const container = sliderRef.current;
      if (!container) return;

      const maxScrollLeft = container.scrollWidth - container.clientWidth;
      if (maxScrollLeft <= 0) return;

      const firstCard = container.querySelector("[data-testimonial-card]");
      const cardWidth = firstCard ? firstCard.getBoundingClientRect().width : 340;
      const gap = 20;
      const step = cardWidth + gap;

      if (container.scrollLeft >= maxScrollLeft - 10) {
        container.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        container.scrollBy({ left: step, behavior: "smooth" });
      }
    }, 3200);

    return () => clearInterval(interval);
  }, [isPaused]);

  return (
    <section id="testimonials" className="relative py-12 sm:py-20 bg-[#F8F0E3] border-b border-[#E6D5B8]/60 overflow-hidden">
      {/* Decorative ambient background glows using brand pink */}
      <div className="absolute top-1/4 -left-20 w-80 h-80 rounded-full bg-[#E5A922]/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 -right-20 w-96 h-96 rounded-full bg-[#B87D14]/5 blur-3xl pointer-events-none" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Heartfelt Words"
          title="Trusted Across Tamil Nadu & Worldwide"
        />

        {/* Highlight Stats Strip */}
        <div className="mx-auto mb-12 max-w-3xl grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div className="p-4 rounded-xl bg-white/80 border border-[#E6D5B8] shadow-xs">
            <p className="text-3xl sm:text-4xl font-cursive font-normal leading-tight text-[#B87D14]">5 Days</p>
            <p className="text-xs text-muted-foreground uppercase tracking-wider mt-1">Fast Delivery</p>
          </div>
          <div className="p-4 rounded-xl bg-white/80 border border-[#E6D5B8] shadow-xs">
            <div className="flex items-center justify-center gap-1.5 text-[#B87D14]">
              <span className="text-3xl sm:text-4xl font-cursive font-normal leading-tight">4.9</span>
              <Star className="h-5 w-5 fill-[#E5A922] text-[#E5A922]" />
            </div>
            <p className="text-xs text-muted-foreground uppercase tracking-wider mt-1">Average Rating</p>
          </div>
          <div className="p-4 rounded-xl bg-white/80 border border-[#E6D5B8] shadow-xs">
            <p className="text-3xl sm:text-4xl font-cursive font-normal leading-tight text-[#B87D14]">Direct</p>
            <p className="text-xs text-muted-foreground uppercase tracking-wider mt-1">Wholesale &amp; Retail</p>
          </div>
          <div className="p-4 rounded-xl bg-white/80 border border-[#E6D5B8] shadow-xs">
            <p className="text-3xl sm:text-4xl font-cursive font-normal leading-tight text-[#B87D14]">Arumanai</p>
            <p className="text-xs text-muted-foreground uppercase tracking-wider mt-1">Handloom Heritage</p>
          </div>
        </div>

        {/* 5-Card Auto Carousel (No Button Arrows, pauses on hover / touch) */}
        <div
          className="relative"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onTouchStart={() => setIsPaused(true)}
          onTouchEnd={() => setIsPaused(false)}
        >
          <div
            ref={sliderRef}
            className="flex flex-nowrap gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory py-3 px-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {TESTIMONIALS.map((t) => (
              <div
                key={t.id}
                data-testimonial-card
                className="group relative flex flex-col justify-between rounded-2xl border border-[#E6D5B8] bg-white p-6 sm:p-7 shadow-xs hover:shadow-xl hover:shadow-[#B87D14]/10 hover:-translate-y-1 transition-all duration-300 shrink-0 snap-start select-none w-[88vw] xs:w-[75vw] sm:w-[48vw] md:w-[38vw] lg:w-[370px]"
              >
                {/* Quote Mark Watermark */}
                <Quote className="absolute top-5 right-5 h-8 w-8 text-[#E5A922]/15 transition-transform group-hover:scale-110" />

                <div>
                  {/* Rating stars & verified badge */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: t.rating }).map((_, i) => (
                        <Star
                          key={i}
                          className="h-4 w-4 fill-[#E5A922] text-[#E5A922]"
                        />
                      ))}
                    </div>
                    {t.verified && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#B87D14] bg-[#FAF7F2] border border-[#E6D5B8] px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="h-3 w-3 text-[#B87D14]" />
                        Verified Order
                      </span>
                    )}
                  </div>

                  {/* Review Text */}
                  <p className="text-sm leading-relaxed text-foreground/85 italic">
                    "{t.review}"
                  </p>

                  {/* Tag of purchased product */}
                  <div className="mt-4 pt-3 border-t border-[#E6D5B8]/60">
                    <p className="text-[11px] font-semibold tracking-wider uppercase text-[#B87D14] line-clamp-1">
                      Item: {t.product}
                    </p>
                  </div>
                </div>

                {/* Customer Info Card */}
                <div className="mt-5 flex items-center gap-3 pt-3">
                  <img
                    src={t.avatar}
                    alt={t.name}
                    className="h-11 w-11 rounded-full object-cover ring-2 ring-[#E5A922]/30 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-semibold text-foreground truncate">
                      {t.name}
                    </h4>
                    <p className="text-xs text-muted-foreground truncate">
                      {t.city} • <span className="text-[11px]">{t.date}</span>
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default Testimonial;
