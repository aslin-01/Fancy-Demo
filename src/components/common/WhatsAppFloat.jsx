import React from "react";

const WHATSAPP_URL = `https://wa.me/919025457770?text=${encodeURIComponent(
  "Hello CF Handlooms, I would like to inquire about your saree collections."
)}`;

/**
 * Floating WhatsApp quick-chat button pinned to the bottom-right corner with
 * gentle floating motion, expanding pulse halo, and periodic icon nudge.
 */
export function WhatsAppFloat() {
  return (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      title="Chat with CF Handlooms on WhatsApp"
      className="group animate-wa-float fixed bottom-6 right-6 z-50 flex h-12 w-12 items-center justify-center rounded-full border border-[#E5A922]/40 bg-[#25D366] text-white shadow-lg shadow-black/25 transition-all duration-300 hover:scale-110 hover:bg-[#1EBE5D] hover:shadow-xl hover:shadow-[#25D366]/40 active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#E5A922]"
    >
      {/* Expanding pulse ring behind the button */}
      <span
        aria-hidden="true"
        className="animate-wa-pulse pointer-events-none absolute inset-0 rounded-full bg-[#25D366]"
      />
      <svg
        viewBox="0 0 32 32"
        fill="currentColor"
        aria-hidden="true"
        className="animate-wa-wiggle relative z-10 h-6 w-6 transition-transform duration-300 group-hover:scale-110"
      >
        <path d="M16.004 3.2c-7.06 0-12.8 5.74-12.8 12.8 0 2.256.59 4.458 1.71 6.398L3.1 28.8l6.564-1.722a12.74 12.74 0 0 0 6.34 1.682h.006c7.058 0 12.796-5.74 12.796-12.8 0-3.418-1.33-6.632-3.748-9.05A12.71 12.71 0 0 0 16.004 3.2Zm7.46 18.21c-.314.884-1.824 1.69-2.536 1.796-.648.096-1.468.136-2.368-.15-.546-.174-1.246-.404-2.142-.79-3.77-1.628-6.232-5.43-6.42-5.68-.188-.252-1.532-2.04-1.532-3.89 0-1.852.97-2.762 1.314-3.138.344-.376.752-.47 1.002-.47.25 0 .502.002.72.012.232.012.542-.088.848.646.314.752 1.066 2.602 1.16 2.79.094.188.156.408.032.658-.126.25-.188.408-.376.626-.188.22-.396.49-.564.658-.188.188-.384.392-.164.768.218.376.972 1.604 2.088 2.598 1.434 1.278 2.644 1.674 3.02 1.862.376.188.596.156.814-.094.22-.25.94-1.096 1.19-1.472.25-.376.502-.314.846-.188.344.126 2.194 1.034 2.57 1.222.376.188.626.282.72.438.094.156.094.908-.22 1.792Z" />
      </svg>
    </a>
  );
}

export default WhatsAppFloat;
