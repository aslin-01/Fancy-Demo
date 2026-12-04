import React from "react";
import { Link } from "react-router-dom";
import { Instagram, Mail, MapPin, Phone, MessageCircle } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#0C0A07] text-[#FAF7F2] border-t border-[#B87D14]/30">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-3">
            <img
              src="/Golden%20Handlooms%20Heritage%20Emblem.png"
              alt="CF Handlooms Heritage Emblem"
              className="h-12 w-12 shrink-0 object-contain rounded-lg bg-[#0C0A07] border border-[#B87D14]/40"
            />
            <p className="font-cursive text-4xl text-gold">CF Handlooms</p>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-primary-foreground/70">
            Our Heritage &bull; Our Pride. Handloom &amp; Powerloom Sarees from Arumanai — serving Wholesale, Retail &amp; Import/Export orders with 5-day delivery.
          </p>
          <div className="mt-5 flex gap-4">
            <a
              href="https://www.instagram.com/cfhandlooms"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="CF Handlooms Instagram"
              className="text-primary-foreground/70 transition-colors hover:text-gold"
            >
              <Instagram className="h-5 w-5" />
            </a>
            <a
              href="https://wa.me/c/919025457770"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="CF Handlooms WhatsApp Catalog"
              className="text-primary-foreground/70 transition-colors hover:text-gold"
            >
              <MessageCircle className="h-5 w-5" />
            </a>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold tracking-[0.2em] uppercase text-gold">
            Shop Collections
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-primary-foreground/70">
            <li>
              <Link to="/shop" className="hover:text-gold">
                Shop All Sarees
              </Link>
            </li>
            <li>
              <Link to="/shop?category=Luxury%20Soft%20Silk" className="hover:text-gold">
                Luxury Soft Silk
              </Link>
            </li>
            <li>
              <Link to="/shop?category=Floral%20%26%20Organza" className="hover:text-gold">
                Floral &amp; Organza
              </Link>
            </li>
            <li>
              <Link to="/shop?category=Handloom%20Cotton" className="hover:text-gold">
                Handloom Cotton
              </Link>
            </li>
            <li>
              <Link to="/shop?category=Kanchipuram%20Silk" className="hover:text-gold">
                Kanchipuram Silk
              </Link>
            </li>
            <li>
              <Link to="/shop?category=Powerloom%20Sarees" className="hover:text-gold">
                Powerloom Sarees
              </Link>
            </li>
            <li>
              <Link to="/shop?category=Wholesale%20Packs" className="hover:text-gold">
                Wholesale Packs
              </Link>
            </li>
            <li>
              <Link to="/track-order" className="hover:text-gold">
                Track Order &amp; Exchange
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold tracking-[0.2em] uppercase text-gold">
            Booking &amp; Policies
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-primary-foreground/70">
            <li>
              <Link to="/profile?tab=orders" className="hover:text-gold">
                Delivery in 5 Days
              </Link>
            </li>
            <li>
              <Link to="/profile?tab=orders" className="hover:text-gold">
                5-Day Saree Exchange Policy
              </Link>
            </li>
            <li>
              <Link to="/shop?category=Wholesale%20Packs" className="hover:text-gold">
                Wholesale &amp; Export Inquiries
              </Link>
            </li>
            <li>
              <a
                href="https://wa.me/c/919025457770"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-gold"
              >
                WhatsApp Catalog
              </a>
            </li>
            <li>
              <a
                href="https://www.instagram.com/cfhandlooms"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-gold"
              >
                @cfhandlooms Instagram
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold tracking-[0.2em] uppercase text-gold">
            Visit &amp; Booking
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-primary-foreground/70">
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <span>CF Handlooms — Arumanai, Kanyakumari District, Tamil Nadu</span>
            </li>
            <li className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <div className="space-y-1">
                <a href="tel:+918722152721" className="block hover:text-gold">
                  +91 87221 52721
                </a>
                <a href="tel:+919488333520" className="block hover:text-gold">
                  +91 94883 33520
                </a>
                <a
                  href="https://wa.me/c/919025457770"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block hover:text-gold"
                >
                  +91 90254 57770 (WhatsApp)
                </a>
              </div>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="h-4 w-4 shrink-0 text-gold" />
              <span>orders@cfhandlooms.com</span>
            </li>
          </ul>
          <p className="mt-4 text-xs text-primary-foreground/50">
            Import &amp; Export • Wholesale &amp; Retail
          </p>
        </div>
      </div>

      <div className="border-t border-primary-foreground/10 py-6 text-center text-xs text-primary-foreground/50">
        <p>
          © {new Date().getFullYear()} CF Handlooms (@cfhandlooms), Arumanai. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
