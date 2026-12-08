import React from "react";
import { Loader2, Mail, ShieldCheck } from "lucide-react";
import { useStore } from "@/lib/store";
import { theme } from "@/theme";

export function CustomerAuthGate({
  title = "Sign In with Gmail OTP",
  description = "Verify your Gmail address with a quick 6-digit OTP to view your orders, wishlist, cart, and account history.",
  reason = "Sign in with your Gmail OTP to access your account history.",
}) {
  const { openCustomerLogin, authHydrated } = useStore();

  if (!authHydrated) {
    return (
      <div className={theme.auth.gateContainer}>
        <div className={`${theme.auth.gateCard} py-12`}>
          <Loader2 className="h-6 w-6 animate-spin text-[#B87D14] mx-auto" />
        </div>
      </div>
    );
  }

  return (
    <div className={theme.auth.gateContainer}>
      <div className={theme.auth.gateCard}>
        <div className={theme.icons.circleGold}>
          <ShieldCheck className="h-6 w-6 text-[#B87D14]" />
        </div>

        <div className="space-y-2">
          <p className={theme.typography.metaMuted}>Customer Verification</p>
          <h1 className={theme.typography.h2Section}>{title}</h1>
          <div className={theme.dividers.goldCentered} />
          <p className={`pt-2 ${theme.typography.bodyMuted}`}>{description}</p>
        </div>

        <div className="pt-2">
          <button
            type="button"
            onClick={() => openCustomerLogin(reason)}
            className={theme.buttons.primaryWide}
          >
            <Mail className="h-4 w-4" />
            <span>Sign In with Gmail OTP</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default CustomerAuthGate;
