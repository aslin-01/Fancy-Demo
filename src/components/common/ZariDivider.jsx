import React from "react";

/**
 * Heritage zari weave flourish divider matching CF Handlooms section headers.
 */
export function ZariDivider({ className = "" }) {
  return (
    <div
      className={`flex items-center gap-3 sm:gap-4 ${className}`}
      aria-hidden="true"
    >
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#E6D5B8] to-[#B87D14]/80" />
      <svg
        viewBox="0 0 80 14"
        className="h-3.5 w-16 shrink-0 text-[#B87D14]"
        fill="none"
      >
        <path
          d="M2 7C14 7 18 2 27 2C34 2 37 5.5 40 7C43 5.5 46 2 53 2C62 2 66 7 78 7"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M2 7C14 7 18 12 27 12C34 12 37 8.5 40 7C43 8.5 46 12 53 12C62 12 66 7 78 7"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.55"
        />
        <circle cx="40" cy="7" r="2" fill="#C89B49" />
      </svg>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#E6D5B8] to-[#B87D14]/80" />
    </div>
  );
}

export default ZariDivider;
