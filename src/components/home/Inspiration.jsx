import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { Award, Sparkles, ShieldCheck, Star, Truck } from "lucide-react";
import { useStore } from "@/lib/store";
import { SectionHeading } from "@/components/common/SectionHeading";
import { theme } from "@/theme";

const features = [
  {
    icon: Award,
    title: "Authentic Loom Weaves",
    text: "Genuine Arumanai handloom & powerloom sarees crafted with breathable yarns and rich tested zari borders.",
  },
  {
    icon: Sparkles,
    title: "Wholesale & Retail Pricing",
    text: "Direct textile mill pricing across floral cottons, Luxury Soft Silk, and bulk boutique export packs.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Online Booking",
    text: "Pay via UPI, cards, net banking, or book bulk retail & wholesale orders via WhatsApp catalog.",
  },
  {
    icon: Truck,
    title: "Delivery in 5 Days",
    text: "Reliable 5-day doorstep delivery across India along with a clear 5-day exchange workflow.",
  },
];

const testimonials = [
  {
    name: "Kavitha Suresh",
    place: "Kanyakumari",
    text: "Ordered Luxury Soft Silk sarees at ₹1,250 from CF Handlooms Arumanai. Gorgeous weave finish and reached on time in 4 days!",
    rating: 5,
  },
  {
    name: "Divya Ramesh",
    place: "Tirunelveli",
    text: "Loved their floral ivory saree (₹880) and cotton weaves. Light, breathable, and neat packaging for retail and gifting.",
    rating: 5,
  },
  {
    name: "Priya Sundaram",
    place: "Chennai",
    text: "Regular wholesale buyer from CF Handlooms. Honest quality across powerloom & Kanchipuram temple borders every single time.",
    rating: 5,
  },
];

export function Inspiration() {
  const { products = [] } = useStore();
  const galleryItems = useMemo(
    () => products.filter((p) => p && p.image).slice(0, 6),
    [products]
  );

  return (
    <div id="inspiration">
      {/* Why shop with us */}
      <section className="bg-[#FFFDF9] border-b border-[#E6D5B8]/60">
        <div className={theme.layout.sectionContainer}>
        <SectionHeading eyebrow="Our Promise" title="Why Choose CF Handlooms" />
        <div className={theme.layout.gridFeatures}>
          {features.map((f) => (
            <div
              key={f.title}
              className={theme.cards.feature}
            >
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#F5EEDB] border border-[#E6D5B8]">
                <f.icon className="h-6 w-6 text-[#B87D14]" />
              </div>
              <h3 className={`mt-4 ${theme.typography.h3Card}`}>
                {f.title}
              </h3>
              <p className={`mt-2 ${theme.typography.bodyMuted} leading-relaxed`}>
                {f.text}
              </p>
            </div>
          ))}
        </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-[#F8F0E3] border-b border-[#E6D5B8]/60">
        <div className={theme.layout.sectionContainer}>
          <SectionHeading eyebrow="Kind Words" title="What Our Customers Say" />
          <div className="grid gap-6 md:grid-cols-3">
            {testimonials.map((t) => (
              <figure
                key={t.name}
                className={theme.cards.padded}
              >
                <div className="flex gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${i < t.rating ? "fill-gold text-gold" : "text-border"}`}
                    />
                  ))}
                </div>
                <blockquote className="mt-4 text-sm leading-relaxed text-foreground/80">
                  "{t.text}"
                </blockquote>
                <figcaption className="mt-4">
                  <p className="font-display text-lg font-semibold">{t.name}</p>
                  <p className={theme.typography.metaMuted}>
                    {t.place}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Style Inspiration Gallery (strictly from live DB products) */}
      {galleryItems.length > 0 && (
        <section className="bg-[#FFFDF9]">
          <div className={theme.layout.sectionContainer}>
          <SectionHeading eyebrow="@cfhandlooms" title="Woven in Heritage Grace" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {galleryItems.map((p, i) => (
              <Link
                key={p.id || p._id || i}
                to={`/product/${p.id || p._id}`}
                className="group overflow-hidden rounded-lg"
              >
                <img
                  src={p.image}
                  alt={p.name || `CF Handlooms saree collection ${i + 1}`}
                  loading="lazy"
                  width={1024}
                  height={1280}
                  className="aspect-[4/5] w-full object-cover transition-transform duration-700 group-hover:scale-108"
                />
              </Link>
            ))}
          </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default Inspiration;
