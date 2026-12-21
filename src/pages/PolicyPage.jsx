import React from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  FileText,
  RotateCcw,
  Truck,
  Sparkles,
  Phone,
  Mail,
  MapPin,
  ArrowRight,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { theme } from "@/theme";
import { ZariDivider } from "@/components/common/ZariDivider";

const POLICY_TABS = [
  {
    key: "privacy",
    path: "/privacy-policy",
    label: "Privacy Policy",
    icon: ShieldCheck,
  },
  {
    key: "terms",
    path: "/terms-and-conditions",
    label: "Terms & Conditions",
    icon: FileText,
  },
  {
    key: "replacement",
    path: "/replacement-policy",
    label: "Cancellation & Replacement",
    icon: RotateCcw,
  },
  {
    key: "shipping",
    path: "/shipping-policy",
    label: "Shipping & Delivery",
    icon: Truck,
  },
];

const POLICIES = {
  privacy: {
    eyebrow: "Your Trust & Data",
    title: "Privacy Policy",
    subtitle:
      "How CF Handlooms collects, safeguards, and uses your personal and order information across our Arumanai storefront.",
    effectiveDate: "December 2026",
    highlights: [
      { label: "Sign-In Method", value: "Passwordless Gmail OTP + HttpOnly Session" },
      { label: "Payment Security", value: "Processed via Authorised Payment Partners" },
      { label: "Data Sharing", value: "Order Fulfillment & Delivery Partners Only" },
    ],
    sections: [
      {
        heading: "1. Information We Collect",
        paragraphs: [
          "When you browse CF Handlooms, sign in via Gmail OTP, save sarees to your wishlist or cart, submit a contact inquiry, request an exchange, or place an order, we collect only the details needed to serve your order accurately.",
        ],
        bullets: [
          "Identity & Contact Details: Full name, email address, and 10-digit mobile/WhatsApp number.",
          "Delivery Information: Street address, city, state, and 6-digit PIN code for dispatch across India.",
          "Order, Review & Exchange Records: Purchased saree items, order numbers, tracking status, product reviews, and exchange reason notes or uploaded condition photos.",
          "Session Cookie: A secure, HttpOnly authentication cookie (cf_customer_session) used solely to keep your storefront account, wishlist, cart, and order history signed in safely.",
        ],
      },
      {
        heading: "2. How We Use Your Information",
        paragraphs: [
          "Your details are used strictly for operating CF Handlooms Retail, Wholesale, and Import/Export services from our Arumanai showroom:",
        ],
        bullets: [
          "Sending one-time verification codes (OTP) to sign in securely without passwords.",
          "Processing and delivering retail saree orders, wholesale boutique bundles, and replacement exchanges.",
          "Providing real-time order updates, dispatch tracking, and customer support over phone, email, or WhatsApp (+91 90254 57770).",
          "Maintaining accurate invoicing, accounting, and tax compliance records.",
        ],
      },
      {
        heading: "3. Payment Data Security",
        paragraphs: [
          "CF Handlooms does not store your full Debit/Credit Card numbers, CVV codes, UPI PINs, or Net Banking credentials on our servers.",
          "Online payments made via UPI, Credit/Debit Cards, or Net Banking are handled through encrypted, PCI-DSS compliant payment gateway checkout channels. We retain only your payment reference/transaction ID and payment status to reconcile your order and track any approved exchange credit.",
        ],
      },
      {
        heading: "4. Information Sharing & Third Parties",
        paragraphs: [
          "We never sell, rent, or trade your personal information to marketers or unrelated third parties. Customer data is shared only when strictly necessary with:",
        ],
        bullets: [
          "Courier and logistics partners to deliver your sarees to your saved shipping address.",
          "Authorized payment processors to verify transactions and reconcile failed payment attempts.",
          "Regulatory or legal authorities if required under applicable Indian law.",
        ],
      },
      {
        heading: "5. Data Retention & Contact for Privacy Requests",
        paragraphs: [
          "You may review and update your delivery name, mobile number, and saved address anytime inside your Customer Profile after signing in. Order and transaction histories are retained as needed for 5-day exchange support, customer service, and statutory bookkeeping.",
          "For any privacy question, data correction, or deletion request, email orders@cfhandlooms.com or contact our Arumanai desk at +91 87221 52721.",
        ],
      },
    ],
  },

  terms: {
    eyebrow: "Storefront Guidelines",
    title: "Terms & Conditions",
    subtitle:
      "Clear ordering, pricing, craft authenticity, and service terms governing purchases from CF Handlooms, Arumanai.",
    effectiveDate: "December 2026",
    highlights: [
      { label: "Business Name", value: "CF Handlooms — Arumanai, Tamil Nadu" },
      { label: "Currency", value: "All Storefront Prices Listed in INR (₹)" },
      { label: "Service Scope", value: "Retail, Wholesale & Import / Export" },
    ],
    sections: [
      {
        heading: "1. About CF Handlooms",
        paragraphs: [
          "This website is operated by CF Handlooms (@cfhandlooms), located in Arumanai, Kanyakumari District, Tamil Nadu, India. By accessing this storefront, placing an order, or requesting an exchange, you agree to the terms outlined on this page along with our Privacy, Shipping, and Cancellation & Replacement policies.",
        ],
      },
      {
        heading: "2. Product Descriptions & Handloom Authenticity",
        paragraphs: [
          "Our collections feature handloom and powerloom sarees including silk, soft silk, floral, organza, zari border, and bridal weaves crafted with heritage care.",
          "Because handloom dyeing and photography lighting can vary slightly across screens, minor variations in shade, zari sheen, or weave texture are natural hallmarks of authentic loom craftsmanship and do not constitute manufacturing defects.",
        ],
      },
      {
        heading: "3. Pricing, Availability & Taxes",
        paragraphs: [
          "All product prices shown on CF Handlooms are listed in Indian Rupees (INR / ₹). Shipping charges (₹149 for retail orders below ₹5,000, and complimentary shipping at ₹5,000 or above) are clearly displayed in your Cart and Checkout summary before payment.",
          "Stock availability updates alongside showroom and warehouse inventory. Once payment is completed, orders are strictly covered under our Replacement / Exchange Only policy — in the rare event an item becomes unavailable after payment, our team will issue full Exchange ID store credit so you can choose another saree of equal or higher value.",
        ],
      },
      {
        heading: "4. Account Sign-In & Order Acceptance",
        paragraphs: [
          "Checkout, order tracking, and exchange submissions require verification via your registered Gmail OTP and a valid Indian delivery address with a 10-digit mobile number and 6-digit PIN code.",
          "Wholesale boutique packs and international Import/Export consignments confirmed via WhatsApp (+91 90254 57770) or our Contact desk follow the agreed quantity, loom batch, and freight terms shared at booking.",
        ],
      },
      {
        heading: "5. Permitted Use & Governing Law",
        paragraphs: [
          "Storefront photography, product designs, brand emblems, and descriptions belong to CF Handlooms and may not be reproduced commercially without written consent.",
          "All transactions and disputes arising from purchases on this website are governed by the laws of India, with jurisdiction in Kanyakumari District, Tamil Nadu.",
        ],
      },
    ],
  },

  replacement: {
    eyebrow: "Exchange-Only Assurance",
    title: "Cancellation & Replacement Policy",
    subtitle:
      "CF Handlooms follows a strict Replacement / Exchange Only policy. Once paid, money is not returned — eligible orders receive Exchange ID credit to purchase another saree.",
    effectiveDate: "December 2026",
    highlights: [
      { label: "Policy Type", value: "Replacement / Exchange Only" },
      { label: "Replacement Window", value: "5 Days from Delivery Date" },
      { label: "Exchange Credit", value: "100% Item Value Towards Another Product" },
    ],
    sections: [
      {
        heading: "1. Replacement / Exchange Only Policy",
        paragraphs: [
          "Please note that CF Handlooms operates strictly on a Replacement / Exchange Only policy. Once an order payment is completed, money is not returned to your bank account, UPI ID, or card.",
          "Instead, eligible customers receive full Exchange Product ID credit equal to the paid value, which can be used exclusively to purchase another saree of equal or higher price from our storefront (paying only any extra price difference, if applicable).",
        ],
      },
      {
        heading: "2. Order Cancellation Before Dispatch",
        paragraphs: [
          "If you wish to change or cancel a retail order before it has been dispatched, contact our Arumanai desk at orders@cfhandlooms.com or +91 90254 57770 with your Order Number (e.g., VK-XXXXXXXX), or use your Order History / Track Order page.",
          "Pre-dispatch cancellations on paid orders automatically generate a unique Exchange ID credit for your full paid amount toward another product of your choice. Once an order is marked Shipped/Dispatched, cancellation is no longer available and eligible orders proceed through our 5-day post-delivery replacement process below.",
        ],
      },
      {
        heading: "3. 5-Day Replacement & Saree Exchange Eligibility",
        paragraphs: [
          "CF Handlooms offers a 5-day exchange and replacement window starting from the date your order is marked Delivered. Requests can be submitted through the Storefront Exchange Portal (/exchange) or via Customer Orders for the following verified reasons:",
        ],
        bullets: [
          "Damaged in transit or defective weave/fabric upon arrival.",
          "Wrong saree, wrong colour, or wrong variant delivered compared to your order.",
          "Size/drape mismatch or colour discrepancy verified during inspection.",
        ],
      },
      {
        heading: "4. Return Condition & Owner Inspection Workflow",
        paragraphs: [
          "To pass inspection at our Arumanai weave center, returned sarees must be completely unused, unwashed, unaltered (no blouse piece cut or fall/pico stitched), and returned with original tags and packaging intact.",
        ],
        bullets: [
          "Step 1 — Submit Request: Upload your reason and product photo within 5 days of delivery.",
          "Step 2 — Approval & Return: Once accepted, ship or hand over the saree back to our Arumanai store.",
          "Step 3 — Inspection & Selection Unlocked: Upon physical verification, a unique Exchange ID credit equal to your original item value is unlocked so you can select and order another saree of equal or higher value (paying only the extra price difference, if any).",
        ],
      },
      {
        heading: "5. Technical Payment Deductions & Non-Eligible Items",
        paragraphs: [
          "For any unsuccessful or duplicate technical transaction where money is debited by your bank or UPI app without an order being confirmed, the payment gateway / bank handles reversal directly according to standard banking timelines.",
          "Sarees submitted after the 5-day post-delivery window, items that have been worn, washed, scented, stained, or had their blouse piece detached, and confirmed wholesale/export lots are not eligible for replacement unless received damaged.",
          "For assistance with a replacement or Exchange ID, write to orders@cfhandlooms.com or call +91 87221 52721 (Mon–Sat, 9:30 AM – 8:00 PM IST).",
        ],
      },
    ],
  },

  shipping: {
    eyebrow: "Arumanai to Your Doorstep",
    title: "Shipping & Delivery Policy",
    subtitle:
      "Dispatch timelines, standard 5-day domestic delivery coverage, shipping fee thresholds, and live order tracking.",
    effectiveDate: "December 2026",
    highlights: [
      { label: "Standard Delivery Time", value: "5 Days Across India" },
      { label: "Free Shipping Threshold", value: "Orders ₹5,000 & Above" },
      { label: "Standard Shipping Fee", value: "₹149 (Orders Below ₹5,000)" },
    ],
    sections: [
      {
        heading: "1. Order Processing & Dispatch Time",
        paragraphs: [
          "Every retail saree order undergoes a quality and zari-finish check at our Arumanai, Kanyakumari District showroom before careful protective folding and packaging.",
          "Confirmed orders placed Monday through Saturday (before 4:00 PM IST) are typically processed and dispatched within 1–2 business days. Orders placed on Sundays or Tamil Nadu public holidays begin processing on the next working day.",
        ],
      },
      {
        heading: "2. Estimated Delivery Timeline",
        paragraphs: [
          "Standard doorstep delivery across India takes up to 5 days from order confirmation for serviceable PIN codes:",
        ],
        bullets: [
          "Tamil Nadu, Kerala & Nearby South India PINs: Typically 2–4 working days.",
          "Rest of India (Metro & Tier-2/3 Cities): Typically 3–5 days from dispatch.",
          "Wholesale Boutique Packs & International Export Orders: Custom cargo/air-freight transit schedules are shared on WhatsApp or email prior to final billing.",
        ],
      },
      {
        heading: "3. Shipping Fee Structure",
        paragraphs: [
          "Shipping fees are calculated transparently in your Cart and Checkout summary before payment:",
        ],
        bullets: [
          "Orders of ₹5,000 or more: FREE domestic shipping across India.",
          "Orders below ₹5,000: Flat ₹149 shipping & protective packaging fee.",
          "Verified Replacement Exchange Orders: Shipping fee is ₹0 (waived when redeeming a Selection Unlocked Exchange ID).",
        ],
      },
      {
        heading: "4. Order Tracking & Delivery Verification",
        paragraphs: [
          "Once your parcel is handed over to our courier partner, your order status updates to Shipped with a courier tracking number visible inside Track Order (/track-order) and Customer Profile -> Orders.",
          "Please ensure your 10-digit mobile number and complete PIN code are entered accurately at checkout so our delivery partners can reach you without delay.",
        ],
      },
      {
        heading: "5. Damaged Parcels & Delivery Assistance",
        paragraphs: [
          "If the outer parcel appears tampered with or visibly damaged upon arrival, please record a quick unboxing photo/video and contact our Arumanai desk immediately at +91 87221 52721, +91 90254 57770 (WhatsApp), or orders@cfhandlooms.com so we can coordinate a prompt replacement or resolution.",
        ],
      },
    ],
  },
};

export function PolicyPage({ policyKey }) {
  const policy = POLICIES[policyKey] || POLICIES.privacy;

  return (
    <div className={theme.sections.pageRoot}>
      {/* Top Luxury Editorial Header — matches ContactPage & OfferPage */}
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
            <p className={theme.typography.cursiveBanner}>{policy.eyebrow}</p>
            <h1 className={theme.typography.h1Hero}>{policy.title}</h1>
            <p className={theme.typography.heroLead}>{policy.subtitle}</p>
          </div>
        </div>
      </section>

      {/* Quick Policy Navigation Strip */}
      <section className={theme.sections.champagneBand}>
        <div className="mx-auto max-w-7xl px-4 py-5">
          <div className="flex flex-wrap items-center justify-center sm:justify-between gap-3">
            <div className="flex flex-wrap items-center justify-center gap-2">
              {POLICY_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = tab.key === policyKey;
                return (
                  <Link
                    key={tab.key}
                    to={tab.path}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold transition-all ${
                      isActive
                        ? theme.badges.filterChipActive
                        : "rounded-full border border-border bg-card text-foreground/80 hover:border-[#B87D14] hover:text-[#4D3004]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{tab.label}</span>
                  </Link>
                );
              })}
            </div>
            <span className="text-xs text-muted-foreground">
              Last Updated: <strong className="text-foreground">{policy.effectiveDate}</strong>
            </span>
          </div>
        </div>
      </section>

      {/* Key Highlights + Full Policy Content */}
      <div className={theme.layout.pageContainer}>
        {/* Highlight Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 mb-8">
          {policy.highlights.map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-border bg-card p-5 shadow-2xs"
            >
              <p className={theme.typography.metaMuted}>{item.label}</p>
              <p className="mt-1.5 font-display text-lg font-semibold text-foreground">
                {item.value}
              </p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_340px] items-start">
          {/* Policy Sections */}
          <article className="rounded-lg border border-border bg-card p-6 sm:p-8 space-y-8 shadow-2xs">
            {policy.sections.map((section, idx) => (
              <section key={section.heading} className="space-y-3">
                {idx > 0 && <ZariDivider className="mb-6" />}
                <h2 className="font-display text-2xl font-semibold text-foreground">
                  {section.heading}
                </h2>
                {section.paragraphs?.map((para, pIdx) => (
                  <p key={pIdx} className={theme.typography.bodyBase}>
                    {para}
                  </p>
                ))}
                {Array.isArray(section.bullets) && section.bullets.length > 0 && (
                  <ul className="mt-2 space-y-2.5 pt-1">
                    {section.bullets.map((bullet, bIdx) => (
                      <li
                        key={bIdx}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-foreground/85"
                      >
                        <CheckCircle2 className="h-4 w-4 shrink-0 mt-1 text-[#B87D14]" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </article>

          {/* Store & Support Sidebar */}
          <aside className="space-y-6 lg:sticky lg:top-24">
            <div className={theme.cards.padded}>
              <p className={theme.typography.metaMuted}>Official Store Desk</p>
              <h3 className={`mt-1 ${theme.typography.h3Card}`}>
                CF Handlooms Support
              </h3>
              <div className={theme.dividers.goldLeft} />

              <ul className="mt-5 space-y-4 text-sm text-muted-foreground">
                <li className="flex items-start gap-3">
                  <MapPin className={theme.icons.goldListIcon} />
                  <span>
                    CF Handlooms — Arumanai, Kanyakumari District, Tamil Nadu, India
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <Phone className={theme.icons.goldListIcon} />
                  <div className="space-y-1">
                    <a href="tel:+918722152721" className={`block ${theme.typography.linkGold}`}>
                      +91 87221 52721
                    </a>
                    <a href="tel:+919488333520" className={`block ${theme.typography.linkGold}`}>
                      +91 94883 33520
                    </a>
                    <a
                      href="https://wa.me/919025457770"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`block ${theme.typography.linkGold}`}
                    >
                      +91 90254 57770 (WhatsApp)
                    </a>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Mail className={theme.icons.goldListIcon} />
                  <a
                    href="mailto:orders@cfhandlooms.com"
                    className={`break-all ${theme.typography.linkGold}`}
                  >
                    orders@cfhandlooms.com
                  </a>
                </li>
                <li className="flex items-start gap-3">
                  <Clock className={theme.icons.goldListIcon} />
                  <span>Mon – Sat: 9:30 AM – 8:00 PM IST</span>
                </li>
              </ul>

              <div className="mt-6 pt-5 border-t border-border flex flex-col gap-2.5">
                <Link to="/contact" className={theme.buttons.primaryWide}>
                  <span>Contact Our Desk</span>
                  <ArrowRight className={`h-4 w-4 ${theme.icons.arrowForward}`} />
                </Link>
                <Link
                  to="/track-order"
                  className={`${theme.buttons.secondarySm} w-full text-center`}
                >
                  Track Order &amp; 5-Day Exchange
                </Link>
              </div>
            </div>

            <div className="rounded-lg border border-border bg-[#F8F0E3]/70 p-5 space-y-2.5">
              <p className={theme.typography.h3Sidebar}>Quick Actions</p>
              <div className="flex flex-col gap-2 text-sm">
                <Link to="/shop" className={`inline-flex items-center gap-1.5 ${theme.typography.linkGold}`}>
                  <ArrowRight className="h-3.5 w-3.5 text-[#B87D14]" />
                  <span>Browse Handloom Collections</span>
                </Link>
                <Link to="/exchange" className={`inline-flex items-center gap-1.5 ${theme.typography.linkGold}`}>
                  <ArrowRight className="h-3.5 w-3.5 text-[#B87D14]" />
                  <span>Open 5-Day Saree Exchange</span>
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export function PrivacyPolicyPage() {
  return <PolicyPage policyKey="privacy" />;
}

export function TermsConditionsPage() {
  return <PolicyPage policyKey="terms" />;
}

export function ReplacementPolicyPage() {
  return <PolicyPage policyKey="replacement" />;
}

export function ShippingPolicyPage() {
  return <PolicyPage policyKey="shipping" />;
}

export default PolicyPage;
