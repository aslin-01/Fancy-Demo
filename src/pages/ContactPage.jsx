import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  Instagram,
  Clock,
  Truck,
  Globe,
  Send,
  CheckCircle2,
  ArrowRight,
  ExternalLink,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { theme } from "@/theme";

const INQUIRY_TOPICS = [
  "Retail Saree Inquiry",
  "Wholesale & Boutique Packs",
  "Import & Export Orders",
  "Order Tracking & 5-Day Exchange",
  "General Support",
];

const INITIAL_FORM = {
  name: "",
  email: "",
  phone: "",
  topic: INQUIRY_TOPICS[0],
  message: "",
};

const REACH_CARD_CLASS =
  "rounded-lg border border-border bg-card p-4 flex items-start gap-4 text-left transition-shadow hover:shadow-lg hover:border-[#E6D5B8] sm:block sm:p-6 sm:text-center";
const REACH_ICON_CLASS =
  "shrink-0 grid h-11 w-11 place-items-center rounded-full bg-[#F5EEDB] border border-[#E6D5B8] sm:mx-auto sm:h-14 sm:w-14";

export function ContactPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      next.name = "Please enter your full name.";
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = "Please enter a valid email address.";
    }
    if (!form.phone.trim() || !/^\+?[\d\s-]{10,15}$/.test(form.phone.trim())) {
      next.phone = "Please enter a valid 10-digit contact number.";
    }
    if (!form.message.trim() || form.message.trim().length < 10) {
      next.message = "Please share a few details (at least 10 characters).";
    }
    return next;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setSubmitted(true);
    toast.success("Thank you! Your message has been received by CF Handlooms.");
  };

  const whatsappDirectMessage = `https://wa.me/919025457770?text=${encodeURIComponent(
    `Hello CF Handlooms,\nName: ${form.name || "-"}\nTopic: ${form.topic}\nMessage: ${form.message || "I would like to inquire about your saree collections."}`
  )}`;

  return (
    <div className={theme.sections.pageRoot}>
      {/* Top Luxury Editorial Header */}
      <section className={theme.sections.heroDark}>
        <div className={theme.sections.heroDarkOverlay} />
        <div className="absolute -left-20 -bottom-20 w-72 h-72 bg-[#B87D14]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -right-20 -top-20 w-72 h-72 bg-[#E5A922]/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 w-full mx-auto max-w-7xl px-4 text-center sm:text-left">
          <div className="max-w-2xl space-y-3">
            <div className={theme.badges.heroPill}>
              <Sparkles className="w-3.5 h-3.5 text-[#F5D061] shrink-0" />
              <span>CF HANDLOOMS • ARUMANAI</span>
            </div>
            <p className={theme.typography.cursiveBanner}>Weave &amp; Connect</p>
            <h1 className={theme.typography.h1Hero}>Contact CF Handlooms</h1>
            <p className={theme.typography.heroLead}>
              Reach out for Retail orders, Wholesale boutique bundles, Import &amp; Export consignments, or assistance with your delivery and 5-day exchange.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Info Highlight Cards */}
      <section className={theme.sections.champagneBand}>
        <div className={theme.layout.sectionCompact}>
          <div className={theme.sections.sectionHeaderCenter}>
            <p className={theme.typography.cursiveEyebrow}>Direct Assistance</p>
            <h2 className={`mt-1 ${theme.typography.h2Section}`}>
              Ways to Reach Us
            </h2>
            <div className={theme.dividers.goldCentered} />
          </div>

          <div className={theme.layout.gridFeaturesResponsive}>
            <div className={REACH_CARD_CLASS}>
              <div className={REACH_ICON_CLASS}>
                <MapPin className="h-5 w-5 sm:h-6 sm:w-6 text-[#B87D14]" />
              </div>
              <div className="min-w-0 flex-1 sm:mt-4">
                <h3 className={theme.typography.h3Card}>Visit Showroom</h3>
                <p className={`mt-1 sm:mt-2 ${theme.typography.bodyMuted} leading-relaxed`}>
                  CF Handlooms — Arumanai, Kanyakumari District, Tamil Nadu
                </p>
              </div>
            </div>

            <div className={REACH_CARD_CLASS}>
              <div className={REACH_ICON_CLASS}>
                <Phone className="h-5 w-5 sm:h-6 sm:w-6 text-[#B87D14]" />
              </div>
              <div className="min-w-0 flex-1 sm:mt-4">
                <h3 className={theme.typography.h3Card}>Call Our Desk</h3>
                <div className={`mt-1 sm:mt-2 ${theme.typography.bodyMuted} space-y-1`}>
                  <a href="tel:+918722152721" className={`block ${theme.typography.linkGold}`}>
                    +91 87221 52721
                  </a>
                  <a href="tel:+919488333520" className={`block ${theme.typography.linkGold}`}>
                    +91 94883 33520
                  </a>
                </div>
              </div>
            </div>

            <div className={REACH_CARD_CLASS}>
              <div className={REACH_ICON_CLASS}>
                <MessageCircle className="h-5 w-5 sm:h-6 sm:w-6 text-[#B87D14]" />
              </div>
              <div className="min-w-0 flex-1 sm:mt-4">
                <h3 className={theme.typography.h3Card}>WhatsApp Catalog</h3>
                <p className={`mt-1 sm:mt-2 ${theme.typography.bodyMuted}`}>
                  <a
                    href="https://wa.me/c/919025457770"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`underline underline-offset-4 ${theme.typography.linkGold}`}
                  >
                    +91 90254 57770
                  </a>
                </p>
                <p className={`mt-1 ${theme.typography.bodyMuted} text-xs`}>
                  Quick booking &amp; wholesale photos
                </p>
              </div>
            </div>

            <div className={REACH_CARD_CLASS}>
              <div className={REACH_ICON_CLASS}>
                <Mail className="h-5 w-5 sm:h-6 sm:w-6 text-[#B87D14]" />
              </div>
              <div className="min-w-0 flex-1 sm:mt-4">
                <h3 className={theme.typography.h3Card}>Email &amp; Social</h3>
                <p className={`mt-1 sm:mt-2 ${theme.typography.bodyMuted} break-all`}>
                  <a
                    href="mailto:orders@cfhandlooms.com"
                    className={theme.typography.linkGold}
                  >
                    orders@cfhandlooms.com
                  </a>
                </p>
                <p className={`mt-1 ${theme.typography.bodyMuted} text-xs`}>
                  <a
                    href="https://www.instagram.com/cfhandlooms"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1 ${theme.typography.linkGold}`}
                  >
                    <Instagram className="h-3.5 w-3.5" />
                    <span>@cfhandlooms</span>
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Contact Form & Store Operations Workspace */}
      <div className={theme.layout.pageContainer}>
        <div className={theme.layout.splitWorkspace}>
          {/* Left Column: Formal Inquiry Form */}
          <div className={theme.cards.paddedEqual}>
            <div className={theme.sections.cardHeaderBordered}>
              <p className={theme.typography.metaMuted}>Direct Inquiry</p>
              <h2 className={`mt-1 ${theme.typography.h2Section}`}>
                Send Us a Message
              </h2>
              <div className={theme.dividers.goldLeft} />
              <p className={`mt-3 ${theme.typography.bodyMuted}`}>
                Complete the form below for retail orders, wholesale packs, or support. Our Arumanai team responds within one business day.
              </p>
            </div>

            {submitted ? (
              <div className="flex flex-1 flex-col justify-between space-y-5">
                <div
                  className={`rounded-sm border p-4 sm:p-5 flex items-start gap-3 ${theme.colors.status.success}`}
                >
                  <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
                  <div className="space-y-1 min-w-0">
                    <p className="font-semibold text-sm">
                      Message received — Thank you, {form.name}!
                    </p>
                    <p className="text-xs leading-relaxed opacity-90 break-words">
                      Our CF Handlooms desk will reach out via {form.email} or {form.phone} shortly. For faster responses on wholesale packs or live availability, you can also send this inquiry directly on WhatsApp.
                    </p>
                  </div>
                </div>

                <div className={`${theme.layout.actionRowResponsive} flex-wrap ${theme.sections.cardFooterBordered}`}>
                  <a
                    href={whatsappDirectMessage}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${theme.buttons.primary} w-full sm:w-auto`}
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>Continue on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setForm(INITIAL_FORM);
                      setErrors({});
                      setSubmitted(false);
                    }}
                    className={`${theme.buttons.outline} w-full sm:w-auto`}
                  >
                    Send Another Message
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-1 flex-col space-y-5" noValidate>
                <div className={theme.layout.formGrid2}>
                  <div>
                    <label htmlFor="contact-name" className={theme.forms.label}>
                      Full Name *
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      className={`mt-1.5 ${errors.name ? theme.forms.inputError : theme.forms.input}`}
                    />
                    {errors.name && (
                      <p className={theme.forms.errorText}>{errors.name}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="contact-phone" className={theme.forms.label}>
                      Phone / WhatsApp *
                    </label>
                    <input
                      id="contact-phone"
                      name="phone"
                      type="tel"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="+91 98765 43210"
                      className={`mt-1.5 ${errors.phone ? theme.forms.inputError : theme.forms.input}`}
                    />
                    {errors.phone && (
                      <p className={theme.forms.errorText}>{errors.phone}</p>
                    )}
                  </div>
                </div>

                <div className={theme.layout.formGrid2}>
                  <div>
                    <label htmlFor="contact-email" className={theme.forms.label}>
                      Email Address *
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className={`mt-1.5 ${errors.email ? theme.forms.inputError : theme.forms.input}`}
                    />
                    {errors.email && (
                      <p className={theme.forms.errorText}>{errors.email}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="contact-topic" className={theme.forms.label}>
                      Inquiry Type
                    </label>
                    <select
                      id="contact-topic"
                      name="topic"
                      value={form.topic}
                      onChange={handleChange}
                      className={`mt-1.5 w-full ${theme.forms.select}`}
                    >
                      {INQUIRY_TOPICS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-1 flex-col">
                  <label htmlFor="contact-message" className={theme.forms.label}>
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={6}
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Share your saree requirement, bulk quantity, order ID, or question..."
                    className={`mt-1.5 flex-1 min-h-[140px] ${errors.message ? theme.forms.textareaError : theme.forms.textarea}`}
                  />
                  {errors.message && (
                    <p className={theme.forms.errorText}>{errors.message}</p>
                  )}
                </div>

                <div className={`${theme.layout.actionRowResponsive} ${theme.sections.cardFooterBordered}`}>
                  <button type="submit" className={theme.buttons.primaryWide}>
                    <Send className="h-4 w-4 shrink-0" />
                    <span>Send Message</span>
                  </button>
                  <a
                    href={whatsappDirectMessage}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${theme.buttons.outline} w-full sm:w-auto shrink-0`}
                  >
                    <MessageCircle className="h-4 w-4 shrink-0" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </form>
            )}
          </div>

          {/* Right Column: Store Hours, Services & Location Card */}
          <div className={theme.layout.stackEqualCol}>
            <div className={theme.cards.padded}>
              <h3 className={theme.typography.h3Card}>Store &amp; Dispatch Desk</h3>
              <div className={theme.dividers.goldLeft} />

              <ul className="mt-5 space-y-4">
                <li className="flex items-start gap-3">
                  <Clock className={theme.icons.goldListIcon} />
                  <div>
                    <p className={theme.typography.itemTitle}>
                      Business Hours
                    </p>
                    <p className={theme.typography.bodyMuted}>
                      Monday – Saturday: 9:30 AM – 8:00 PM IST
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <Truck className={theme.icons.goldListIcon} />
                  <div>
                    <p className={theme.typography.itemTitle}>
                      Delivery &amp; 5-Day Exchange
                    </p>
                    <p className={theme.typography.bodyMuted}>
                      Doorstep delivery in 5 days across India along with a 5-day saree exchange window.
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <Globe className={theme.icons.goldListIcon} />
                  <div>
                    <p className={theme.typography.itemTitle}>
                      Wholesale &amp; Import / Export
                    </p>
                    <p className={theme.typography.bodyMuted}>
                      Direct loom pricing for boutique resellers, wedding bulk packs, and international export consignments.
                    </p>
                  </div>
                </li>
              </ul>

              <div className={`mt-6 pt-5 border-t border-border ${theme.layout.actionRowResponsive} flex-wrap`}>
                <Link
                  to="/track-order"
                  className={`${theme.buttons.secondarySm} w-full sm:w-auto text-center`}
                >
                  Track Order &amp; Exchange
                </Link>
                <Link
                  to="/shop"
                  className={`${theme.buttons.secondarySm} w-full sm:w-auto text-center inline-flex items-center justify-center`}
                >
                  <span>Browse Sarees</span>
                  <ArrowRight className="h-3.5 w-3.5 ml-1" />
                </Link>
              </div>
            </div>

            <div className={theme.cards.champagneEqual}>
              <div>
                <div className={theme.layout.flexBetween}>
                  <span className={theme.badges.discount}>Arumanai Showroom</span>
                  <span className={theme.typography.metaMuted}>Tamil Nadu</span>
                </div>
                <h3 className={`mt-4 ${theme.typography.h3Card}`}>
                  CF Handlooms Heritage Store
                </h3>
                <p className={`mt-2 ${theme.typography.bodyBase}`}>
                  Arumanai, Kanyakumari District, Tamil Nadu — India. Visit our weave center or book video-call saree selections directly via WhatsApp.
                </p>
              </div>
              <a
                href="https://maps.google.com/?q=Arumanai,+Kanyakumari,+Tamil+Nadu"
                target="_blank"
                rel="noopener noreferrer"
                className={`mt-5 w-full ${theme.buttons.outline}`}
              >
                <span>Open in Google Maps</span>
                <ExternalLink className="h-4 w-4 shrink-0" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ContactPage;
