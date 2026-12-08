import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { ChevronUp } from "lucide-react";
import { theme } from "@/theme";

export function ScrollToTop() {
  const [visible, setVisible] = useState(false);
  const { pathname, search } = useLocation();
  const category = new URLSearchParams(search).get("category") || "";

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    document.documentElement.scrollTop = 0;
  }, [pathname, category]);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 300);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollUp = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <button
      type="button"
      onClick={scrollUp}
      aria-label="Scroll back to top"
      title="Back to top"
      className={`fixed bottom-[5.25rem] right-[26px] z-50 flex h-11 w-11 items-center justify-center rounded-full border border-[#E5A922]/40 bg-[#0C0A07] text-white shadow-lg shadow-[#B87D14]/30 transition-all duration-300 ${theme.badges.goldHover} hover:scale-110 hover:shadow-[#B87D14]/50 active:scale-95 focus:outline-none focus:ring-2 focus:ring-[#E5A922] ${
        visible
          ? "opacity-100 translate-y-0 pointer-events-auto"
          : "opacity-0 translate-y-4 pointer-events-none"
      }`}
    >
      <ChevronUp className="h-5 w-5" />
    </button>
  );
}

export default ScrollToTop;
