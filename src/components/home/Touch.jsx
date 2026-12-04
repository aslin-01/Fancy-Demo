import React, { useState } from "react";
import { toast } from "sonner";
import { theme } from "@/theme";

export function Touch() {
  const [email, setEmail] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email) {
      toast.success("Thank you for subscribing to CF Handlooms updates!");
      setEmail("");
    }
  };

  return (
    <section id="touch" className="bg-[#FFFDF9]">
      <div className={theme.layout.narrowContainer}>
        <p className={theme.typography.cursiveBanner}>Stay in Touch</p>
        <h2 className={`mt-2 ${theme.typography.h2Section}`}>
          Join the CF Handlooms Family
        </h2>
        <p className="mt-3 text-muted-foreground">
          Get first access to new Arumanai handloom &amp; powerloom drops, Luxury Soft Silk editions, and wholesale offers.
        </p>
        <form
          className="mx-auto mt-8 flex max-w-md overflow-hidden rounded-md border border-[#E6D5B8] bg-card shadow-xs transition-colors focus-within:border-[#B87D14]"
          onSubmit={handleSubmit}
        >
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your email address"
            className="w-full bg-transparent px-4 py-3.5 text-sm outline-none placeholder:text-muted-foreground"
          />
          <button
            type="submit"
            className="shrink-0 bg-gradient-to-r from-[#B87D14] to-[#8B5E0B] text-white px-6 text-sm font-medium tracking-[0.08em] uppercase transition-all duration-200 hover:from-[#C98704] hover:to-[#7A5108] hover:shadow-lg hover:shadow-[#B87D14]/30 active:scale-[0.98] cursor-pointer"
          >
            Subscribe
          </button>
        </form>
      </div>
    </section>
  );
}

export default Touch;
