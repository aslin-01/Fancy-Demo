import React, { useEffect, useState } from "react";
import { Mail, ShieldCheck, ArrowRight, RotateCcw, X, Loader2, Lock } from "lucide-react";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { theme } from "@/theme";

export function CustomerLoginModal() {
  const {
    authModalState,
    closeCustomerLogin,
    sendCustomerOtp,
    verifyCustomerOtp,
    isCustomerLoggedIn,
  } = useStore();

  const [step, setStep] = useState("email"); // "email" | "otp"
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [infoMsg, setInfoMsg] = useState("");
  const [devOtpHint, setDevOtpHint] = useState("");
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    setStep("email");
    setEmail("");
    setOtp("");
    setErrorMsg("");
    setInfoMsg("");
    setDevOtpHint("");
    setLoading(false);
    setCooldown(0);
  }, [authModalState.open, isCustomerLoggedIn]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  useEffect(() => {
    if (!authModalState.open) return;
    const onEsc = (e) => {
      if (e.key === "Escape" && !loading) {
        closeCustomerLogin();
      }
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [authModalState.open, loading, closeCustomerLogin]);

  if (!authModalState.open) return null;

  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    const cleanEmail = email.toLowerCase().trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg("Please enter a valid Gmail address.");
      return;
    }

    setLoading(true);
    setErrorMsg("");
    setInfoMsg("");
    setDevOtpHint("");
    try {
      const res = await sendCustomerOtp(cleanEmail);
      setStep("otp");
      setCooldown(30);
      setInfoMsg(res.message || `6-digit OTP sent to ${cleanEmail}`);
      if (res.devOtp) {
        setDevOtpHint(String(res.devOtp));
      }
      toast.success(`OTP sent to ${cleanEmail}`);
    } catch (err) {
      setErrorMsg(err.message || "Failed to send OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const cleanOtp = otp.trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      setErrorMsg("Please enter the 6-digit OTP sent to your Gmail.");
      return;
    }

    setLoading(true);
    setErrorMsg("");
    try {
      await verifyCustomerOtp(email, cleanOtp);
      toast.success("Signed in successfully!");
    } catch (err) {
      setErrorMsg(err.message || "Invalid or expired OTP.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={theme.auth.modalBackdrop}
      onClick={() => !loading && closeCustomerLogin()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="customer-otp-modal-title"
    >
      <div
        className={theme.auth.modalPanel}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={theme.auth.modalHeader}>
          <div className="min-w-0">
            <p className={theme.typography.metaMuted}>CF Handlooms Account</p>
            <h2
              id="customer-otp-modal-title"
              className={`mt-1 ${theme.typography.h3Card}`}
            >
              {step === "email" ? "Sign In with Gmail OTP" : "Verify 6-Digit OTP"}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCustomerLogin}
            disabled={loading}
            aria-label="Close sign in dialog"
            className="rounded-md p-1.5 text-muted-foreground hover:bg-white hover:text-foreground transition-colors cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className={theme.auth.modalBody}>
          {authModalState.reason && (
            <div className={theme.auth.noticeBanner}>
              <Lock className="h-4 w-4 text-[#B87D14] shrink-0 mt-0.5" />
              <span>{authModalState.reason}</span>
            </div>
          )}

          {errorMsg && (
            <div className={`rounded-sm border px-3.5 py-2.5 text-xs ${theme.colors.status.error}`}>
              {errorMsg}
            </div>
          )}

          {infoMsg && step === "otp" && (
            <div className={`rounded-sm border px-3.5 py-2.5 text-xs ${theme.colors.status.success}`}>
              {infoMsg}
              {devOtpHint && (
                <p className="mt-1 font-mono font-bold">
                  Verification OTP: {devOtpHint}
                </p>
              )}
            </div>
          )}

          {step === "email" ? (
            <form onSubmit={handleSendOtp} className="space-y-4" noValidate>
              <div>
                <label htmlFor="customer-otp-email" className={theme.forms.label}>
                  Gmail Address *
                </label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    id="customer-otp-email"
                    type="email"
                    autoComplete="off"
                    autoFocus
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errorMsg) setErrorMsg("");
                    }}
                    placeholder="yourname@gmail.com"
                    className={`${errorMsg ? theme.forms.inputError : theme.forms.input} pl-9`}
                  />
                </div>
                <p className={`mt-1.5 text-xs ${theme.typography.bodyMuted}`}>
                  We will send a 6-digit one-time passcode to your Gmail. No password needed.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={theme.buttons.primaryWide}
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Sending OTP...</span>
                  </>
                ) : (
                  <>
                    <span>Send OTP</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4" noValidate>
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="customer-otp-code" className={theme.forms.label}>
                    Enter 6-Digit OTP *
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setStep("email");
                      setOtp("");
                      setErrorMsg("");
                    }}
                    className="text-xs font-medium text-[#8B5E0B] hover:underline cursor-pointer"
                  >
                    Change Gmail
                  </button>
                </div>

                <input
                  id="customer-otp-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  autoFocus
                  value={otp}
                  onChange={(e) => {
                    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6));
                    if (errorMsg) setErrorMsg("");
                  }}
                  placeholder="••••••"
                  className={`mt-2 ${theme.auth.otpInput}`}
                />
              </div>

              <button
                type="submit"
                disabled={loading || otp.length < 6}
                className={theme.buttons.primaryWide}
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4" />
                    <span>Verify &amp; Continue</span>
                  </>
                )}
              </button>

              <div className="flex items-center justify-between pt-2 border-t border-border text-xs">
                <span className={theme.typography.bodyMuted}>
                  Didn&apos;t receive the email?
                </span>
                <button
                  type="button"
                  disabled={loading || cooldown > 0}
                  onClick={() => handleSendOtp()}
                  className="inline-flex items-center gap-1 font-semibold text-[#8B5E0B] hover:underline disabled:opacity-50 disabled:no-underline cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{cooldown > 0 ? `Resend in ${cooldown}s` : "Resend OTP"}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default CustomerLoginModal;
