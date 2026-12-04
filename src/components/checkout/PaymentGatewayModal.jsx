import React, { useEffect, useState } from "react";
import {
  Building2,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  ShieldCheck,
  Smartphone,
  X,
} from "lucide-react";
import { formatINR } from "@/data/products";
import { detectCardNetwork } from "@/lib/paymentUtils";
import { theme } from "@/theme";

export function PaymentGatewayModal({
  open,
  payment,
  paymentState,
  total,
  onClose,
  onAuthorized,
}) {
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState("");
  const [bankUserId, setBankUserId] = useState("");
  const [bankPin, setBankPin] = useState("");
  const [bankError, setBankError] = useState("");
  const [upiConfirmed, setUpiConfirmed] = useState(false);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (open) {
      setOtp("");
      setOtpError("");
      setBankUserId("");
      setBankPin("");
      setBankError("");
      setUpiConfirmed(false);
      setProcessing(false);
    }
  }, [open, payment]);

  if (!open) return null;

  const cardDigits = String(paymentState.cardNumber || "").replace(/\D/g, "");
  const cardLast4 = cardDigits.slice(-4) || "XXXX";
  const cardNetwork = detectCardNetwork(cardDigits) || "Card";

  const isModalReady =
    payment === "card"
      ? otp.length === 6
      : payment === "netbanking"
        ? bankUserId.trim().length > 0 && bankPin.trim().length >= 4
        : payment === "upi"
          ? upiConfirmed
          : true;

  const triggerAuthorization = () => {
    setProcessing(true);
    const refId = `PAY${Date.now().toString().slice(-8)}`;
    setTimeout(() => {
      setProcessing(false);
      onAuthorized(refId);
    }, 650);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (processing) return;

    if (payment === "card") {
      if (otp.length !== 6) {
        setOtpError("Enter the 6-digit OTP to authorize your card payment.");
        return;
      }
      setOtpError("");
      triggerAuthorization();
      return;
    }

    if (payment === "netbanking") {
      if (!bankUserId.trim() || bankPin.trim().length < 4) {
        setBankError("Enter your Customer ID and at least a 4-character password/PIN.");
        return;
      }
      setBankError("");
      triggerAuthorization();
      return;
    }

    if (payment === "upi") {
      if (!upiConfirmed) return;
      triggerAuthorization();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-md rounded-xl border border-[#E6D5B8] bg-card p-6 shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          disabled={processing}
          aria-label="Cancel payment verification"
          className="absolute right-4 top-4 rounded-full p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground disabled:opacity-40 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Merchant & Amount Header */}
        <div className="flex items-center gap-3 border-b border-border pb-4 pr-8">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#FAF7F2] border border-[#E6D5B8] text-[#B87D14]">
            {payment === "card" && <CreditCard className="h-5 w-5" />}
            {payment === "netbanking" && <Building2 className="h-5 w-5" />}
            {payment === "upi" && <Smartphone className="h-5 w-5" />}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Madha Fancy Secure Gateway
            </p>
            <h3 className="font-display text-xl font-semibold text-foreground truncate">
              {payment === "card" && `${cardNetwork} 3D Secure Verification`}
              {payment === "netbanking" && `${paymentState.selectedBank}`}
              {payment === "upi" &&
                (paymentState.upiMode === "qr"
                  ? "Confirm UPI QR Payment"
                  : `${paymentState.upiApp} Collect Request`)}
            </h3>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between rounded-lg bg-[#FAF7F2] border border-[#E6D5B8] px-4 py-3 text-sm">
          <span className="text-muted-foreground">Payable Amount</span>
          <span className="text-lg font-bold text-[#B87D14]">{formatINR(total)}</span>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {/* CARD OTP STEP */}
          {payment === "card" && (
            <>
              <div className="rounded-lg border border-border bg-muted/30 p-3 text-xs space-y-1">
                <p className="font-medium text-foreground">
                  Card: {cardNetwork} ending in <span className="font-mono">•••• {cardLast4}</span>
                </p>
                <p className="text-muted-foreground">
                  An OTP has been sent to your bank-registered mobile number.
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <label className={theme.forms.label}>
                    Enter 6-Digit Bank OTP <span className="text-[#B87D14]">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setOtp("123456");
                      setOtpError("");
                    }}
                    className="text-[11px] font-semibold text-[#B87D14] hover:underline cursor-pointer"
                  >
                    Fill Demo OTP (123456)
                  </button>
                </div>
                <input
                  type="tel"
                  inputMode="numeric"
                  required
                  maxLength={6}
                  autoFocus
                  value={otp}
                  onChange={(e) => {
                    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6));
                    setOtpError("");
                  }}
                  placeholder="Enter 6-digit OTP"
                  className={`mt-1.5 text-center font-mono text-base tracking-[0.35em] ${
                    otpError ? theme.forms.inputError : theme.forms.input
                  }`}
                />
                {otpError && <p className={theme.forms.errorText}>{otpError}</p>}
              </div>
            </>
          )}

          {/* NET BANKING PORTAL STEP */}
          {payment === "netbanking" && (
            <>
              <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/30 px-3.5 py-2.5 text-xs">
                <span className="text-muted-foreground">
                  Bank Portal: <strong className="text-foreground">{paymentState.selectedBank}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setBankUserId("CUST849201");
                    setBankPin("1234");
                    setBankError("");
                  }}
                  className="font-semibold text-[#B87D14] hover:underline cursor-pointer"
                >
                  Use Demo Login
                </button>
              </div>

              <div>
                <label className={theme.forms.label}>
                  Customer ID / User ID <span className="text-[#B87D14]">*</span>
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={bankUserId}
                  onChange={(e) => {
                    setBankUserId(e.target.value);
                    setBankError("");
                  }}
                  placeholder="Enter bank customer ID"
                  className={`mt-1.5 ${
                    bankError ? theme.forms.inputError : theme.forms.input
                  }`}
                />
              </div>

              <div>
                <label className={theme.forms.label}>
                  Transaction Password / IPIN <span className="text-[#B87D14]">*</span>
                </label>
                <input
                  type="password"
                  required
                  value={bankPin}
                  onChange={(e) => {
                    setBankPin(e.target.value);
                    setBankError("");
                  }}
                  placeholder="Enter password / PIN"
                  className={`mt-1.5 ${
                    bankError ? theme.forms.inputError : theme.forms.input
                  }`}
                />
                {bankError && <p className={theme.forms.errorText}>{bankError}</p>}
              </div>
            </>
          )}

          {/* UPI APPROVAL STEP */}
          {payment === "upi" && (
            <div className="space-y-3">
              {paymentState.upiMode === "id" ? (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-4 space-y-2 text-xs">
                  <div className="flex items-center gap-2 font-semibold text-emerald-800">
                    <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                    <span>Collect Request Sent to {paymentState.upiApp}</span>
                  </div>
                  <p className="text-emerald-900">
                    Open <strong>{paymentState.upiApp}</strong> on your phone and approve the request from{" "}
                    <strong>Madha Fancy</strong> to{" "}
                    <span className="font-mono font-semibold">{paymentState.upiId}</span>.
                  </p>
                </div>
              ) : (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-4 space-y-1.5 text-xs">
                  <div className="flex items-center gap-2 font-semibold text-emerald-800">
                    <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                    <span>UTR Reference Recorded</span>
                  </div>
                  <p className="text-emerald-900">
                    UTR Number: <span className="font-mono font-semibold">{paymentState.upiUtr}</span>
                  </p>
                </div>
              )}

              <label className="flex items-start gap-2.5 rounded-lg border border-[#E6D5B8] bg-[#FAF7F2] p-3 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={upiConfirmed}
                  onChange={(e) => setUpiConfirmed(e.target.checked)}
                  className={`mt-0.5 ${theme.forms.checkbox}`}
                />
                <span className="text-foreground leading-relaxed">
                  I have completed and approved this{" "}
                  <strong className="text-[#B87D14]">{formatINR(total)}</strong> UPI payment.{" "}
                  <span className="text-[#B87D14] font-semibold">*</span>
                </span>
              </label>
            </div>
          )}

          <div className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
            <Lock className="h-3 w-3 text-[#B87D14]" />
            <span>Encrypted Session &bull; Madha Fancy &amp; Gold Covering</span>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={processing}
              className={`sm:w-1/3 ${theme.buttons.secondarySm}`}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!isModalReady || processing}
              className={`sm:w-2/3 ${theme.buttons.primaryWide} disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-md`}
            >
              {processing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Verifying Payment...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" />
                  <span>
                    {payment === "card" && `Verify & Pay ${formatINR(total)}`}
                    {payment === "netbanking" && `Authorize & Pay ${formatINR(total)}`}
                    {payment === "upi" &&
                      (paymentState.upiMode === "qr"
                        ? "Confirm Payment & Place Order"
                        : `Approve & Pay ${formatINR(total)}`)}
                  </span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
