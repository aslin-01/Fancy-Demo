import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Globe, Layers, Truck } from "lucide-react";
import { theme } from "@/theme";

const HIGHLIGHTS = [
  {
    icon: Layers,
    title: "Handloom & Powerloom",
    desc: "Direct Arumanai weaves — soft silk, floral organza & pure cotton",
  },
  {
    icon: Globe,
    title: "Wholesale & Export",
    desc: "Bulk boutique packs & international import/export fulfillment",
  },
  {
    icon: Truck,
    title: "5-Day Delivery",
    desc: "Fast dispatch across India & booking support via WhatsApp",
  },
];

export function About() {
  return (
    <section
      id="about"
      className="bg-[#F8F0E3] border-b border-[#E6D5B8]/60"
    >
      <div className={theme.layout.sectionContainer}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">
          {/* Left Column: Saree Craft Showcase Image */}
          <div className="relative">
            <div className="overflow-hidden rounded-2xl border border-[#E6D5B8] bg-white shadow-lg aspect-[4/3]">
              <img
                src="/banners/saree-banner-2.jpg"
                alt="CF Handlooms Arumanai Handloom & Floral Cotton Sarees"
                loading="lazy"
                className="h-full w-full object-cover object-right transition-transform duration-700 hover:scale-105"
              />
            </div>

            {/* Floating Heritage Badge */}
            <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-5 sm:left-6 rounded-xl border border-[#E6D5B8] bg-white/95 px-5 py-3.5 shadow-lg backdrop-blur-md">
              <p className="font-cursive text-2xl text-[#B87D14] leading-none">
                CF Handlooms
              </p>
              <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                @Arumanai • Our Heritage • Our Pride
              </p>
            </div>
          </div>

          {/* Right Column: Brand Story & Highlights */}
          <div className="space-y-6">
            <div>
              <p className={theme.typography.cursiveBanner}>About Us</p>
              <h2 className={`mt-1 ${theme.typography.h2Section}`}>
                Our Heritage, Our Pride — Arumanai Textiles
              </h2>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-muted-foreground">
                At <strong className="font-semibold text-foreground">CF Handlooms (@cfhandlooms)</strong>, Arumanai, we bring authentic South Indian handloom and powerloom sarees directly from skilled weavers to wardrobes and boutiques worldwide.
              </p>
              <p className="mt-3 text-sm sm:text-base leading-relaxed text-muted-foreground">
                From ₹880 botanical floral cotton-organza drapes and ₹1,250 Luxury Soft Silk editions to heirloom Kanchipuram bridal weaves and wholesale import/export packs — every order enjoys reliable 5-day delivery.
              </p>
            </div>

            {/* Highlights Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
              {HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-xl border border-[#E6D5B8] bg-white p-4 shadow-xs transition-all duration-200 hover:border-[#B87D14]/60 hover:shadow-sm"
                  >
                    <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#FAF7F2] text-[#B87D14] border border-[#E6D5B8]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <h3 className="mt-2.5 font-display text-base font-semibold text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* CTA */}
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <Link to="/shop" className={theme.buttons.primary}>
                <span>Explore Saree Catalog</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/offers"
                className="inline-flex items-center justify-center gap-2 rounded-md bg-white text-[#8B5E0B] border border-[#B87D14]/50 px-8 py-3.5 text-sm font-medium tracking-[0.08em] uppercase transition-all duration-200 hover:bg-[#FAF7F2] hover:border-[#B87D14] hover:shadow-lg hover:shadow-[#B87D14]/15 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] cursor-pointer text-center shadow-md"
              >
                <span>View Textile Offers</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default About;
