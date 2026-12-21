import React, { useState } from "react";
import {
  Building2,
  CheckCircle2,
  CreditCard,
  Eye,
  EyeOff,
  Lock,
  QrCode,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { formatINR } from "@/lib/utils";
import {
  OTHER_BANKS,
  PAYMENT_METHODS,
  POPULAR_BANKS,
  UPI_APPS,
  detectCardNetwork,
  formatCardNumber,
  formatExpiryInput,
  validateUpiId,
} from "@/lib/paymentUtils";
import { theme } from "@/theme";

const METHOD_ICONS = {
  upi: Smartphone,
  card: CreditCard,
  netbanking: Building2,
};

function BrandQrIllustration({ total }) {
  return (
    <div className="mx-auto flex flex-col items-center rounded-lg border border-[#E6D5B8] bg-white p-4 shadow-xs w-fit">
      <svg
        viewBox="0 0 120 120"
        className="h-36 w-36 text-[#12100D]"
        role="img"
        aria-label={`UPI QR Code for ${formatINR(total)}`}
      >
        <rect width="120" height="120" fill="#FFFFFF" />
        {/* Top-left finder */}
        <rect x="8" y="8" width="32" height="32" rx="3" fill="none" stroke="currentColor" strokeWidth="4" />
        <rect x="16" y="16" width="16" height="16" rx="1.5" fill="#B87D14" />
        {/* Top-right finder */}
        <rect x="80" y="8" width="32" height="32" rx="3" fill="none" stroke="currentColor" strokeWidth="4" />
        <rect x="88" y="16" width="16" height="16" rx="1.5" fill="#B87D14" />
        {/* Bottom-left finder */}
        <rect x="8" y="80" width="32" height="32" rx="3" fill="none" stroke="currentColor" strokeWidth="4" />
        <rect x="16" y="88" width="16" height="16" rx="1.5" fill="#B87D14" />

        {/* Timing & data modules */}
        <rect x="48" y="10" width="6" height="6" fill="currentColor" />
        <rect x="60" y="10" width="6" height="6" fill="currentColor" />
        <rect x="54" y="20" width="6" height="6" fill="currentColor" />
        <rect x="68" y="22" width="6" height="6" fill="currentColor" />
        <rect x="48" y="32" width="12" height="6" fill="currentColor" />
        <rect x="66" y="34" width="6" height="6" fill="currentColor" />

        <rect x="10" y="48" width="6" height="6" fill="currentColor" />
        <rect x="22" y="48" width="10" height="6" fill="currentColor" />
        <rect x="14" y="60" width="8" height="6" fill="currentColor" />
        <rect x="28" y="62" width="8" height="6" fill="currentColor" />
        <rect x="10" y="70" width="12" height="4" fill="currentColor" />

        <rect x="48" y="48" width="24" height="24" rx="4" fill="#FAF7F2" stroke="#B87D14" strokeWidth="2" />
        <text
          x="60"
          y="63"
          textAnchor="middle"
          fontSize="10"
          fontWeight="700"
          fill="#B87D14"
        >
          UPI
        </text>

        <rect x="80" y="48" width="8" height="6" fill="currentColor" />
        <rect x="94" y="48" width="16" height="6" fill="currentColor" />
        <rect x="82" y="60" width="6" height="10" fill="currentColor" />
        <rect x="94" y="62" width="10" height="6" fill="currentColor" />
        <rect x="106" y="58" width="6" height="14" fill="currentColor" />

        <rect x="48" y="80" width="6" height="10" fill="currentColor" />
        <rect x="60" y="82" width="10" height="6" fill="currentColor" />
        <rect x="48" y="96" width="12" height="6" fill="currentColor" />
        <rect x="66" y="94" width="8" height="10" fill="currentColor" />
        <rect x="52" y="106" width="10" height="6" fill="currentColor" />

        <rect x="80" y="80" width="12" height="12" rx="2" fill="currentColor" />
        <rect x="98" y="80" width="14" height="6" fill="currentColor" />
        <rect x="96" y="92" width="6" height="14" fill="currentColor" />
        <rect x="80" y="100" width="10" height="10" fill="#B87D14" />
        <rect x="106" y="98" width="6" height="14" fill="currentColor" />
      </svg>
      <p className="mt-2 text-xs font-semibold text-foreground">
        Scan &amp; Pay {formatINR(total)}
      </p>
      <p className="text-[11px] text-muted-foreground font-mono">
        cfhandlooms@icici
      </p>
    </div>
  );
}

export function PaymentSection({
  payment,
  onSelectPayment,
  paymentState,
  onChangeState,
  errors,
  onClearError,
  total,
  razorpayEnabled = false,
}) {
  const [showCvv, setShowCvv] = useState(false);
  const [upiVerified, setUpiVerified] = useState(false);

  const detectedNetwork = detectCardNetwork(paymentState.cardNumber);
  const isAmex = detectedNetwork === "Amex";

  const handleUpiAppPick = (app) => {
    const currentId = String(paymentState.upiId || "").trim();
    const prefix = currentId.includes("@") ? currentId.split("@")[0] : currentId;
    const nextId = prefix ? `${prefix}${app.handle}` : "";
    onChangeState({
      upiApp: app.name,
      upiId: nextId,
    });
    setUpiVerified(false);
    onClearError("upiId");
  };

  const handleVerifyUpi = () => {
    const err = validateUpiId(paymentState.upiId);
    if (err) {
      setUpiVerified(false);
      onChangeState({ upiVerified: false });
      onClearError("upiId", err);
      return;
    }
    setUpiVerified(true);
    onChangeState({ upiVerified: true });
    onClearError("upiId");
  };

  return (
    <section className={theme.cards.padded}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-2xl font-semibold">Payment Method</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Choose your preferred payment method and complete its verification step below.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF7F2] border border-[#E6D5B8] px-3 py-1 text-[11px] font-medium text-[#8B5E0B]">
          <Lock className="h-3 w-3 text-[#B87D14]" />
          <span>256-Bit Encrypted Checkout</span>
        </span>
      </div>

      {/* Method Selector Grid */}
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {PAYMENT_METHODS.map((m) => {
          const Icon = METHOD_ICONS[m.value];
          const active = payment === m.value;
          return (
            <label
              key={m.value}
              className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition-all ${
                active
                  ? "border-[#B87D14] bg-[#FAF7F2] ring-1 ring-[#B87D14]/30 shadow-xs"
                  : "border-border bg-card hover:border-[#E6D5B8]"
              }`}
            >
              <input
                type="radio"
                name="payment"
                value={m.value}
                checked={active}
                onChange={() => onSelectPayment(m.value)}
                className={`mt-1 ${theme.forms.radio}`}
              />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      active ? "text-[#B87D14]" : "text-muted-foreground"
                    }`}
                  />
                  <span>{m.label}</span>
                </span>
                <span className="mt-0.5 block text-xs text-muted-foreground">
                  {m.desc}
                </span>
              </span>
            </label>
          );
        })}
      </div>

      {/* Method-Specific Details Panel */}
      {razorpayEnabled ? (
        <div className="mt-6 rounded-xl border border-[#E6D5B8] bg-[#FAF7F2]/70 p-5 flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 shrink-0 text-[#B87D14] mt-0.5" />
          <div className="space-y-1 text-xs leading-relaxed text-foreground/85">
            <p className="font-semibold text-sm text-foreground">
              Secured by Razorpay Checkout ({formatINR(total)})
            </p>
            <p>
              Clicking the payment button below will open Razorpay&apos;s official encrypted checkout where you can complete payment via{" "}
              <strong>UPI / QR (GPay, PhonePe, Paytm)</strong>,{" "}
              <strong>Credit / Debit Card</strong>, or <strong>Net Banking</strong>.
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-6 rounded-xl border border-[#E6D5B8] bg-[#FAF7F2]/55 p-5">
        {/* 1. UPI FLOW */}
        {payment === "upi" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  Pay Instantly via UPI
                </h3>
                <p className="text-xs text-muted-foreground">
                  All fields marked <span className="text-[#B87D14] font-semibold">*</span> are required before proceeding
                </p>
              </div>
              <div className="inline-flex rounded-md border border-[#E6D5B8] bg-white p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    onChangeState({ upiMode: "id" });
                    onClearError("upiId");
                    onClearError("upiUtr");
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 font-medium transition-colors cursor-pointer ${
                    paymentState.upiMode === "id"
                      ? theme.badges.goldShade
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" />
                  <span>UPI ID</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onChangeState({ upiMode: "qr" });
                    onClearError("upiId");
                    onClearError("upiUtr");
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 font-medium transition-colors cursor-pointer ${
                    paymentState.upiMode === "qr"
                      ? theme.badges.goldShade
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <QrCode className="h-3.5 w-3.5" />
                  <span>Scan QR</span>
                </button>
              </div>
            </div>

            {paymentState.upiMode === "id" ? (
              <div className="space-y-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                    Select UPI App <span className="text-[#B87D14]">*</span>
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {UPI_APPS.map((app) => {
                      const isSelected = paymentState.upiApp === app.name;
                      return (
                        <button
                          key={app.id}
                          type="button"
                          onClick={() => {
                            handleUpiAppPick(app);
                            onClearError("upiApp");
                          }}
                          className={`rounded-md border px-3 py-2 text-left text-xs transition-all cursor-pointer ${
                            isSelected
                              ? "border-[#B87D14] bg-white font-semibold text-[#B87D14] shadow-xs"
                              : "border-border bg-white/80 text-foreground hover:border-[#E6D5B8]"
                          }`}
                        >
                          <span className="block">{app.name}</span>
                          <span className="text-[10px] text-muted-foreground">
                            {app.handle}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {errors.upiApp && (
                    <p className={theme.forms.errorText}>{errors.upiApp}</p>
                  )}
                </div>

                <div>
                  <label className={theme.forms.label}>
                    Enter Your UPI ID (VPA) <span className="text-[#B87D14]">*</span>
                  </label>
                  <div className="mt-1.5 flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      required
                      value={paymentState.upiId}
                      onChange={(e) => {
                        setUpiVerified(false);
                        onChangeState({
                          upiId: e.target.value.replace(/\s+/g, "").toLowerCase(),
                          upiVerified: false,
                        });
                        onClearError("upiId");
                      }}
                      placeholder={`e.g. yourname${
                        UPI_APPS.find((a) => a.name === paymentState.upiApp)?.handle ||
                        "@okicici"
                      }`}
                      className={
                        errors.upiId ? theme.forms.inputError : theme.forms.input
                      }
                    />
                    <button
                      type="button"
                      onClick={handleVerifyUpi}
                      className={`shrink-0 inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${theme.buttons.secondarySm}`}
                    >
                      {upiVerified ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                          <span className="text-emerald-700 font-semibold">Verified</span>
                        </>
                      ) : (
                        <span>Verify ID</span>
                      )}
                    </button>
                  </div>
                  {errors.upiId ? (
                    <p className={theme.forms.errorText}>{errors.upiId}</p>
                  ) : upiVerified ? (
                    <p className="mt-1.5 text-xs font-medium text-emerald-700">
                      UPI ID verified. Click <strong>Pay {formatINR(total)} via UPI</strong> to approve in {paymentState.upiApp || "your UPI app"}.
                    </p>
                  ) : (
                    <p className="mt-1.5 text-[11px] text-muted-foreground">
                      Select your app and enter a valid UPI ID (e.g. name@okicici) to continue.
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-[auto_1fr] items-start pt-1">
                <BrandQrIllustration total={total} />
                <div className="space-y-3 text-xs text-muted-foreground">
                  <p className="font-semibold text-sm text-foreground">
                    How UPI QR Payment Works:
                  </p>
                  <ol className="list-decimal pl-4 space-y-1">
                    <li>Open Google Pay, PhonePe, Paytm, or BHIM on your phone.</li>
                    <li>
                      Scan the QR code to pay{" "}
                      <strong className="text-foreground">{formatINR(total)}</strong>.
                    </li>
                    <li>Enter the 12-digit UTR / transaction ID from your UPI app below.</li>
                  </ol>
                  <div>
                    <label className={theme.forms.label}>
                      12-Digit UTR / Transaction Ref <span className="text-[#B87D14]">*</span>
                    </label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      required
                      maxLength={12}
                      value={paymentState.upiUtr || ""}
                      onChange={(e) => {
                        onChangeState({
                          upiUtr: e.target.value.replace(/\D/g, "").slice(0, 12),
                        });
                        onClearError("upiUtr");
                      }}
                      placeholder="Enter 12-digit numeric UTR"
                      className={`mt-1.5 font-mono ${
                        errors.upiUtr ? theme.forms.inputError : theme.forms.input
                      }`}
                    />
                    {errors.upiUtr && (
                      <p className={theme.forms.errorText}>{errors.upiUtr}</p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 2. CARD FLOW */}
        {payment === "card" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  Enter Credit or Debit Card Details
                </h3>
                <p className="text-xs text-muted-foreground">
                  Supports Visa, Mastercard, RuPay &amp; American Express
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                {["Visa", "Mastercard", "RuPay", "Amex"].map((brand) => (
                  <span
                    key={brand}
                    className={`rounded px-2 py-0.5 text-[10px] font-bold border transition-colors ${
                      detectedNetwork === brand
                        ? theme.badges.goldShade
                        : "border-border bg-white text-muted-foreground"
                    }`}
                  >
                    {brand}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={theme.forms.label}>
                  Card Number <span className="text-[#B87D14]">*</span>
                </label>
                <div className="relative mt-1.5">
                  <input
                    type="tel"
                    inputMode="numeric"
                    autoComplete="cc-number"
                    required
                    value={paymentState.cardNumber}
                    onChange={(e) => {
                      onChangeState({
                        cardNumber: formatCardNumber(e.target.value),
                      });
                      onClearError("cardNumber");
                    }}
                    placeholder="1234 5678 9012 3456"
                    maxLength={isAmex ? 17 : 19}
                    className={`pr-24 font-mono tracking-wider ${
                      errors.cardNumber ? theme.forms.inputError : theme.forms.input
                    }`}
                  />
                  {detectedNetwork && (
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 rounded bg-[#FAF7F2] border border-[#E6D5B8] px-2 py-0.5 text-[11px] font-semibold text-[#B87D14]">
                      {detectedNetwork}
                    </span>
                  )}
                </div>
                {errors.cardNumber && (
                  <p className={theme.forms.errorText}>{errors.cardNumber}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className={theme.forms.label}>
                  Name on Card <span className="text-[#B87D14]">*</span>
                </label>
                <input
                  type="text"
                  autoComplete="cc-name"
                  required
                  value={paymentState.cardName}
                  onChange={(e) => {
                    const cleanName = e.target.value.replace(/[^a-zA-Z\s.'-]/g, "");
                    onChangeState({ cardName: cleanName });
                    onClearError("cardName");
                  }}
                  placeholder="Cardholder full name"
                  className={`mt-1.5 ${
                    errors.cardName ? theme.forms.inputError : theme.forms.input
                  }`}
                />
                {errors.cardName && (
                  <p className={theme.forms.errorText}>{errors.cardName}</p>
                )}
              </div>

              <div>
                <label className={theme.forms.label}>
                  Expiry Date (MM/YY) <span className="text-[#B87D14]">*</span>
                </label>
                <input
                  type="tel"
                  inputMode="numeric"
                  autoComplete="cc-exp"
                  required
                  value={paymentState.cardExpiry}
                  onChange={(e) => {
                    onChangeState({
                      cardExpiry: formatExpiryInput(e.target.value),
                    });
                    onClearError("cardExpiry");
                  }}
                  placeholder="MM/YY"
                  maxLength={5}
                  className={`mt-1.5 font-mono ${
                    errors.cardExpiry ? theme.forms.inputError : theme.forms.input
                  }`}
                />
                {errors.cardExpiry && (
                  <p className={theme.forms.errorText}>{errors.cardExpiry}</p>
                )}
              </div>

              <div>
                <label className={theme.forms.label}>
                  {isAmex ? "CVV (4 Digits)" : "CVV (3 Digits)"}{" "}
                  <span className="text-[#B87D14]">*</span>
                </label>
                <div className="relative mt-1.5">
                  <input
                    type={showCvv ? "tel" : "password"}
                    inputMode="numeric"
                    autoComplete="cc-csc"
                    required
                    value={paymentState.cardCvv}
                    onChange={(e) => {
                      const digits = e.target.value
                        .replace(/\D/g, "")
                        .slice(0, isAmex ? 4 : 3);
                      onChangeState({ cardCvv: digits });
                      onClearError("cardCvv");
                    }}
                    placeholder={isAmex ? "••••" : "•••"}
                    maxLength={isAmex ? 4 : 3}
                    className={`pr-10 font-mono ${
                      errors.cardCvv ? theme.forms.inputError : theme.forms.input
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowCvv((s) => !s)}
                    aria-label={showCvv ? "Hide CVV" : "Show CVV"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    {showCvv ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {errors.cardCvv && (
                  <p className={theme.forms.errorText}>{errors.cardCvv}</p>
                )}
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs text-emerald-800">
              <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-emerald-700" />
              <span>
                You will complete a quick <strong>3D Secure OTP verification</strong> before payment is captured. Full card details are never stored.
              </span>
            </div>
          </div>
        )}

        {/* 3. NET BANKING FLOW */}
        {payment === "netbanking" && (
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                Select Your Bank for Net Banking
              </h3>
              <p className="text-xs text-muted-foreground">
                You will authenticate safely inside your bank&apos;s portal to pay{" "}
                <strong className="text-foreground">{formatINR(total)}</strong>.
              </p>
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                Popular Banks <span className="text-[#B87D14]">*</span>
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {POPULAR_BANKS.map((bank) => {
                  const selected = paymentState.selectedBank === bank.name;
                  return (
                    <button
                      key={bank.code}
                      type="button"
                      onClick={() => {
                        onChangeState({ selectedBank: bank.name });
                        onClearError("selectedBank");
                      }}
                      className={`flex items-center gap-3 rounded-lg border p-3 text-left transition-all cursor-pointer ${
                        selected
                          ? "border-[#B87D14] bg-white ring-1 ring-[#B87D14]/30 shadow-xs"
                          : "border-border bg-white/80 hover:border-[#E6D5B8]"
                      }`}
                    >
                      <span
                        className={`inline-flex h-8 min-w-[3.25rem] shrink-0 items-center justify-center rounded-md px-2 text-[10px] font-bold tracking-wide ${
                          selected
                            ? theme.badges.goldShade
                            : "bg-[#FAF7F2] text-[#8B5E0B] border border-[#E6D5B8]"
                        }`}
                      >
                        {bank.short}
                      </span>
                      <span className="min-w-0 flex-1 text-xs font-medium text-foreground leading-snug">
                        {bank.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className={theme.forms.label}>Or Choose Another Bank</label>
              <select
                value={
                  OTHER_BANKS.includes(paymentState.selectedBank)
                    ? paymentState.selectedBank
                    : ""
                }
                onChange={(e) => {
                  if (e.target.value) {
                    onChangeState({ selectedBank: e.target.value });
                    onClearError("selectedBank");
                  }
                }}
                className={`mt-1.5 w-full ${
                  errors.selectedBank ? theme.forms.inputError : theme.forms.input
                }`}
              >
                <option value="">-- Select other Indian banks --</option>
                {OTHER_BANKS.map((bankName) => (
                  <option key={bankName} value={bankName}>
                    {bankName}
                  </option>
                ))}
              </select>
              {errors.selectedBank && (
                <p className={theme.forms.errorText}>{errors.selectedBank}</p>
              )}
            </div>

            {paymentState.selectedBank && (
              <div className="flex items-center justify-between gap-3 rounded-lg border border-[#E6D5B8] bg-white px-4 py-3 text-xs">
                <span className="flex items-center gap-2 font-medium text-foreground">
                  <Building2 className="h-4 w-4 text-[#B87D14]" />
                  <span>
                    Selected Bank: <strong>{paymentState.selectedBank}</strong>
                  </span>
                </span>
                <span className="text-emerald-700 font-semibold">Ready</span>
              </div>
            )}
          </div>
        )}
        </div>
      )}
    </section>
  );
}
