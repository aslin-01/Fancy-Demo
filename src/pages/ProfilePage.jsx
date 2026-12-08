import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeftRight,
  ArrowRight,
  CheckCircle2,
  Edit3,
  Heart,
  MapPin,
  Package,
  PackageSearch,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  User,
  X,
  LogOut,
  Mail,
} from "lucide-react";
import { toast } from "sonner";
import { formatINR } from "@/lib/utils";
import { CustomerAuthGate } from "@/components/auth/CustomerAuthGate";
import { ProductCard } from "@/components/common/ProductCard";
import { SuggestionInput } from "@/components/common/SuggestionInput";
import {
  ALL_INDIAN_CITIES,
  INDIA_STATES_CITIES,
  INDIAN_STATES,
} from "@/lib/indiaLocations";
import {
  TRACK_STEPS,
  getStatusBadgeClasses,
  normalizeOrderStatus,
} from "@/components/orders/OrderTracker";
import {
  formatShortDate,
  getExchangeStatusBadgeClasses,
  getExchangeWindowInfo,
  isExchangeActionRequired,
  normalizeExchangeStatus,
} from "@/lib/exchangeUtils";
import { useStore } from "@/lib/store";
import { theme } from "@/theme";

const NUMERIC_LIMITS = { phone: 10, pin: 6 };

const TABS = [
  { id: "address", label: "Personal Info & Address", icon: MapPin },
  { id: "orders", label: "My Orders", icon: Package },
  { id: "wishlist", label: "My Wishlist", icon: Heart },
];

export function ProfilePage() {
  const {
    customerProfile,
    hasSavedAddress,
    saveCustomerProfile,
    clearCustomerProfile,
    customerOrders,
    syncCustomerOrders,
    customerExchanges,
    fetchOrderExchanges,
    syncCustomerExchanges,
    wishlist,
    products,
    cartCount,
    isCustomerLoggedIn,
    customerUser,
    refreshCustomerSession,
    customerLogout,
  } = useStore();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const returnPath = searchParams.get("return");
  const tabParam = searchParams.get("tab") || "address";

  const [activeTab, setActiveTab] = useState(
    TABS.some((t) => t.id === tabParam) ? tabParam : "address"
  );
  const [syncingOrders, setSyncingOrders] = useState(false);
  const [form, setForm] = useState(customerProfile);
  const [errors, setErrors] = useState({});
  const [isEditing, setIsEditing] = useState(() => !hasSavedAddress);

  useEffect(() => {
    if (TABS.some((t) => t.id === tabParam)) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  useEffect(() => {
    if (isCustomerLoggedIn && activeTab === "orders") {
      refreshCustomerSession();
      if (customerOrders.length > 0) {
        syncCustomerOrders();
        syncCustomerExchanges();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, isCustomerLoggedIn]);

  useEffect(() => {
    setForm(customerProfile);
    setIsEditing(!hasSavedAddress);
  }, [customerProfile, hasSavedAddress]);

  const wishedProducts = useMemo(
    () =>
      (products || []).filter((p) =>
        wishlist.includes(p.id || p._id)
      ),
    [products, wishlist]
  );

  const citySuggestions = useMemo(() => {
    const stateText = String(form.state || "").trim().toLowerCase();
    const matchedState = INDIAN_STATES.find(
      (st) => st.toLowerCase() === stateText
    );
    if (matchedState) {
      return INDIA_STATES_CITIES[matchedState].map((city) => ({
        value: city,
        label: city,
      }));
    }
    return ALL_INDIAN_CITIES.map(({ city, state }) => ({
      value: city,
      label: city,
      meta: state,
    }));
  }, [form.state]);

  const set = (k) => (e) => {
    const limit = NUMERIC_LIMITS[k];
    const val = limit
      ? e.target.value.replace(/\D/g, "").slice(0, limit)
      : e.target.value;
    setForm((f) => ({ ...f, [k]: val }));
    if (errors[k]) {
      setErrors((prev) => ({ ...prev, [k]: "" }));
    }
  };

  const validate = () => {
    const errs = {};
    if (form.name.trim().length < 2) errs.name = "Please enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      errs.email = "Enter a valid email address.";
    if (!/^\d{10}$/.test(form.phone))
      errs.phone = "Enter a valid 10-digit phone number.";
    if (form.address.trim().length < 8)
      errs.address = "Please enter your complete delivery address.";
    if (!form.city.trim()) errs.city = "Required.";
    if (!form.state.trim()) errs.state = "Required.";
    if (!/^\d{6}$/.test(form.pin)) errs.pin = "Enter a valid 6-digit PIN.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!validate()) return;
    saveCustomerProfile(form);
    setIsEditing(false);
    toast.success("Personal information & delivery address saved! All orders will be delivered to this address.");
    if (returnPath) {
      navigate(returnPath);
    }
  };

  const handleCancelEdit = () => {
    setForm(customerProfile);
    setErrors({});
    setIsEditing(false);
  };

  const handleClear = () => {
    clearCustomerProfile();
    setForm({
      name: "",
      email: "",
      phone: "",
      address: "",
      city: "",
      state: "",
      pin: "",
    });
    setErrors({});
    toast.info("Saved delivery address cleared.");
  };

  const field = (label, key, props = {}) => (
    <div>
      <label className={theme.forms.label}>{label}</label>
      <input
        value={form[key] || ""}
        onChange={set(key)}
        className={`mt-1.5 ${errors[key] ? theme.forms.inputError : theme.forms.input}`}
        {...props}
      />
      {errors[key] && (
        <p className={theme.forms.errorText}>{errors[key]}</p>
      )}
    </div>
  );

  if (!isCustomerLoggedIn) {
    return (
      <CustomerAuthGate
        title="Sign In to Your Account"
        description="Verify your Gmail with a 6-digit OTP to view your orders, wishlist, saved delivery address, and exchange history."
        reason="Sign in with your Gmail OTP to access your account and order history."
      />
    );
  }

  const handleSignOut = () => {
    customerLogout();
    toast.info("Signed out of your account.");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-10">
      {/* Account Header */}
      <div className="relative flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className={`${theme.typography.cursiveBanner} pr-28 sm:pr-0`}>My Account</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-foreground break-words">
            {customerProfile.name
              ? `Welcome, ${customerProfile.name}`
              : "Customer Account & Delivery"}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <span className={`${theme.auth.verifiedBadge} max-w-full`}>
              <Mail className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{customerUser?.email || customerProfile.email}</span>
            </span>
          </div>
          <div className={theme.dividers.goldLeft} />
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className={`absolute top-0 right-0 sm:static shrink-0 ${theme.buttons.dangerOutlineSm}`}
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* E-Commerce Account Overview Stats & Navigation Tabs */}
      <div className="mt-5 sm:mt-8 flex flex-wrap items-center gap-2 sm:gap-3 border-b border-border pb-3.5 sm:pb-4">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          const count =
            tab.id === "orders"
              ? customerOrders.length
              : tab.id === "wishlist"
                ? wishedProducts.length
                : null;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 sm:gap-2 rounded-full px-3.5 py-2 sm:px-5 sm:py-2.5 text-[11px] sm:text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${isActive
                ? theme.badges.goldShade
                : "bg-white text-muted-foreground border border-[#E6D5B8] hover:border-[#B87D14] hover:text-[#B87D14]"
                }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
              {count !== null && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${isActive
                    ? "bg-[#4D3004]/15 text-[#4D3004]"
                    : "bg-[#FAF7F2] text-[#B87D14]"
                    }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: PERSONAL INFORMATION & DELIVERY ADDRESS */}
      {activeTab === "address" && (
        <div className="mt-5 sm:mt-8 max-w-3xl">
          {!hasSavedAddress || isEditing ? (
            <form onSubmit={handleSave} className="rounded-lg border border-border bg-card p-4 sm:p-6">
              <div className="flex items-start justify-between gap-2.5 pb-3.5 sm:pb-4 border-b border-border">
                <div className="flex min-w-0 flex-1 items-start sm:items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FAF7F2] border border-[#E6D5B8] text-[#B87D14]">
                    <User className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-display text-xl sm:text-2xl font-semibold leading-snug">
                      {hasSavedAddress
                        ? "Edit Personal Information & Address"
                        : "Personal Information & Delivery Address"}
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Every product you order will be delivered strictly to this saved address.
                    </p>
                  </div>
                </div>

                {hasSavedAddress && (
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className={`shrink-0 inline-flex items-center gap-1.5 text-xs ${theme.buttons.secondarySm}`}
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>Cancel</span>
                  </button>
                )}
              </div>

              <div className="mt-4 sm:mt-6 grid gap-4 sm:gap-5 sm:grid-cols-2">
                {field("Full Name", "name", { placeholder: "Meera Krishnan" })}
                {field("Email (Verified)", "email", {
                  type: "email",
                  placeholder: "you@gmail.com",
                  readOnly: true,
                  disabled: true,
                })}
                {field("Phone", "phone", {
                  type: "tel",
                  inputMode: "numeric",
                  maxLength: 10,
                  placeholder: "10-digit mobile",
                })}
                {field("PIN Code", "pin", {
                  type: "tel",
                  inputMode: "numeric",
                  maxLength: 6,
                  placeholder: "6-digit PIN",
                })}
                <div className="sm:col-span-2">
                  <label className={theme.forms.label}>Delivery Address</label>
                  <textarea
                    value={form.address || ""}
                    onChange={set("address")}
                    rows={3}
                    placeholder="House / flat no., building name, street, landmark"
                    className={`mt-1.5 ${errors.address ? theme.forms.textareaError : theme.forms.textarea
                      }`}
                  />
                  {errors.address && (
                    <p className={theme.forms.errorText}>{errors.address}</p>
                  )}
                </div>
                <SuggestionInput
                  label="City"
                  value={form.city || ""}
                  onChange={set("city")}
                  onSelect={(item) => {
                    setForm((f) => ({
                      ...f,
                      city: item.value,
                      state: f.state?.trim() ? f.state : item.meta || f.state,
                    }));
                    setErrors((prev) => ({
                      ...prev,
                      city: "",
                      ...(item.meta ? { state: "" } : {}),
                    }));
                  }}
                  options={citySuggestions}
                  placeholder="Erode"
                  error={errors.city}
                />
                <SuggestionInput
                  label="State"
                  value={form.state || ""}
                  onChange={set("state")}
                  onSelect={(item) => {
                    setForm((f) => ({ ...f, state: item.value }));
                    if (errors.state) {
                      setErrors((prev) => ({ ...prev, state: "" }));
                    }
                  }}
                  options={INDIAN_STATES}
                  placeholder="Tamil Nadu"
                  error={errors.state}
                />
              </div>

              <div className="mt-5 sm:mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-4 border-t border-border">
                <button
                  type="submit"
                  className={`inline-flex w-full sm:w-auto items-center justify-center gap-2 ${theme.buttons.primary}`}
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Save Delivery Address</span>
                </button>

                {hasSavedAddress && (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="inline-flex items-center justify-center gap-1.5 py-1 text-xs font-semibold text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Clear Saved Address</span>
                  </button>
                )}
              </div>
            </form>
          ) : (
            <div className="rounded-lg border border-border bg-card p-4 sm:p-6">
              <div className="flex items-start justify-between gap-2.5 pb-3.5 sm:pb-4 border-b border-border">
                <div className="flex min-w-0 flex-1 items-start sm:items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FAF7F2] border border-[#E6D5B8] text-[#B87D14]">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-display text-xl sm:text-2xl font-semibold text-foreground leading-snug">
                      Saved Personal &amp; Delivery Details
                    </h2>
                    <div className="mt-1.5 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#B87D14]/55 bg-[linear-gradient(90deg,#FAF7F2_0%,#F4E6CE_55%,#ECD7AC_100%)] px-2.5 py-0.5 text-[10.5px] sm:text-[11px] font-semibold text-[#6B4506]">
                      <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                      <span>Verified Delivery Address</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className={`shrink-0 inline-flex items-center gap-1.5 text-xs font-semibold ${theme.buttons.secondarySm}`}
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
              </div>

              <div className="mt-4 sm:mt-6 grid gap-3.5 sm:gap-4 sm:grid-cols-2 rounded-xl border border-[#E6D5B8] bg-[#FAF7F2]/70 p-3.5 sm:p-5 text-sm">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Full Name
                  </p>
                  <p className="mt-1 font-semibold text-foreground">
                    {customerProfile.name}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Email
                  </p>
                  <p className="mt-1 font-semibold text-foreground break-all sm:break-normal">
                    {customerProfile.email}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Phone Number
                  </p>
                  <p className="mt-1 font-semibold text-foreground">
                    {customerProfile.phone}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    PIN Code
                  </p>
                  <p className="mt-1 font-semibold text-foreground">
                    {customerProfile.pin}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Delivery Address
                  </p>
                  <p className="mt-1 font-medium text-foreground leading-relaxed">
                    {customerProfile.address}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    City
                  </p>
                  <p className="mt-1 font-semibold text-foreground">
                    {customerProfile.city}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    State
                  </p>
                  <p className="mt-1 font-semibold text-foreground">
                    {customerProfile.state}
                  </p>
                </div>
              </div>

              <p className="mt-4 text-xs text-muted-foreground leading-relaxed">
                All orders placed on CF Handlooms will be delivered within 5 days strictly to this address. Click <strong>Edit</strong> above whenever you want to update your details.
              </p>

              <div className="mt-5 sm:mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-4 border-t border-border">
                {cartCount > 0 ? (
                  <Link
                    to="/checkout"
                    className={`inline-flex w-full sm:w-auto items-center justify-center gap-2 ${theme.buttons.primary}`}
                  >
                    <ShoppingBag className="h-4 w-4" />
                    <span>Proceed to Checkout</span>
                  </Link>
                ) : (
                  <Link
                    to="/shop"
                    className={`inline-flex w-full sm:w-auto items-center justify-center gap-2 ${theme.buttons.primary}`}
                  >
                    <ShoppingBag className="h-4 w-4" />
                    <span>Shop Sarees</span>
                  </Link>
                )}

                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex items-center justify-center gap-1.5 py-1 text-xs font-semibold text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Clear Saved Address</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MY ORDERS */}
      {activeTab === "orders" && (
        <div className="mt-5 sm:mt-8 space-y-4 sm:space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E6D5B8] bg-[#FAF7F2]/70 px-4 py-3 sm:px-5 sm:py-3.5">
            <div>
              <p className="text-sm font-semibold text-foreground">
                Order Tracking &amp; Cancellation
              </p>
              <p className="text-xs text-muted-foreground">
                Click any order card below to view its live delivery timeline or cancel before dispatch.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {customerOrders.length > 0 && (
                <button
                  type="button"
                  disabled={syncingOrders}
                  onClick={async () => {
                    setSyncingOrders(true);
                    await Promise.all([
                      syncCustomerOrders(),
                      syncCustomerExchanges(),
                    ]);
                    setSyncingOrders(false);
                    toast.success("Order & exchange statuses refreshed.");
                  }}
                  className={`inline-flex items-center gap-1.5 text-xs ${theme.buttons.secondarySm}`}
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${syncingOrders ? "animate-spin" : ""}`} />
                  <span>{syncingOrders ? "Refreshing..." : "Refresh Status"}</span>
                </button>
              )}
              <Link
                to="/track-order"
                className={`inline-flex items-center gap-1.5 text-xs ${theme.buttons.secondarySm}`}
              >
                <PackageSearch className="h-3.5 w-3.5 text-[#B87D14]" />
                <span>Track Any Order ID</span>
              </Link>
            </div>
          </div>

          {customerOrders.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#E6D5B8] bg-white py-16 text-center space-y-3">
              <Package className="h-10 w-10 text-[#B87D14]/40 mx-auto" />
              <p className="font-display text-2xl font-semibold text-foreground">
                No Orders Placed Yet
              </p>
              <p className="text-xs text-muted-foreground">
                Once you place an order, it will appear here along with live tracking and cancellation options.
              </p>
              <Link
                to="/shop"
                className={`mt-2 inline-flex ${theme.buttons.primary}`}
              >
                Explore Sarees
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {customerOrders.map((order) => {
                const liveStatus = normalizeOrderStatus(order);
                const isCancelled = liveStatus === "Cancelled";
                const items = order.items || [];
                const firstItem = items[0];
                const totalQty = items.reduce((sum, it) => sum + (it.qty || 1), 0);
                const stepIdx = Math.max(
                  0,
                  TRACK_STEPS.findIndex((s) => s.key === liveStatus)
                );
                const exchangeInfo = getExchangeWindowInfo(order);
                const orderExchange = customerExchanges.find(
                  (ex) =>
                    String(ex.orderNumber || "").toUpperCase() ===
                    String(order.orderId || "").toUpperCase()
                );
                const replacementExchange = customerExchanges.find(
                  (ex) =>
                    (order.exchangeId &&
                      String(ex.exchangeId || "").toUpperCase() ===
                        String(order.exchangeId || "").toUpperCase()) ||
                    String(ex.replacementOrderNumber || "").toUpperCase() ===
                      String(order.orderId || "").toUpperCase()
                );
                const exchangeCredit = Number(
                  order.exchangeCreditUsed ||
                    (replacementExchange ? replacementExchange.originalAmount : 0) ||
                    0
                );
                const extraPaid = Number(order.totalAmount || 0);
                const totalPaidIncludingExchange = extraPaid + exchangeCredit;

                return (
                  <div
                    key={order.orderId}
                    role="button"
                    tabIndex={0}
                    onClick={() =>
                      navigate(
                        `/track-order?order=${encodeURIComponent(order.orderId)}`
                      )
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        navigate(
                          `/track-order?order=${encodeURIComponent(order.orderId)}`
                        );
                      }
                    }}
                    className="group flex flex-col justify-between rounded-xl border border-border bg-card p-4 sm:p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#B87D14] hover:shadow-[0_12px_30px_-14px_rgba(184,125,20,0.28)] cursor-pointer"
                  >
                    <div className="space-y-4">
                      {/* Card Top: Order ID & Status */}
                      <div className="flex items-start justify-between gap-2 border-b border-border pb-3">
                        <div className="min-w-0">
                          <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                            Order ID
                          </p>
                          <p className="font-mono text-sm font-bold text-foreground truncate">
                            {order.orderId}
                          </p>
                          <p className="text-[11px] text-muted-foreground mt-0.5">
                            {new Date(order.createdAt).toLocaleDateString("en-IN", {
                              dateStyle: "medium",
                            })}
                          </p>
                        </div>
                        <span
                          className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getStatusBadgeClasses(
                            liveStatus
                          )}`}
                        >
                          {liveStatus}
                        </span>
                      </div>

                      {/* Card Middle: Item Thumbnail Preview */}
                      <div className="flex items-center gap-3">
                        {firstItem?.image ? (
                          <img
                            src={firstItem.image}
                            alt={firstItem.name}
                            className="h-14 w-14 rounded-lg object-cover border border-[#E6D5B8] shrink-0"
                          />
                        ) : (
                          <div className="grid h-14 w-14 shrink-0 place-items-center rounded-lg bg-[#FAF7F2] border border-[#E6D5B8] text-[#B87D14]">
                            <Package className="h-5 w-5" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-foreground truncate">
                            {firstItem?.name || "CF Handlooms Saree Order"}
                          </p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {totalQty} item{totalQty > 1 ? "s" : ""}
                            {items.length > 1 ? ` • +${items.length - 1} more` : ""}
                          </p>
                          {order.paymentMethod && (
                            <p className="text-[11px] text-muted-foreground mt-0.5">
                              {order.paymentLabel || order.paymentMethod.toUpperCase()}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Mini Progress Dots */}
                      {!isCancelled && (
                        <div className="space-y-1.5 pt-1">
                          <div className="flex items-center gap-1.5">
                            {TRACK_STEPS.map((st, idx) => (
                              <span
                                key={st.key}
                                className={`h-1.5 flex-1 rounded-full ${idx <= stepIdx ? theme.badges.goldBar : "bg-[#F5EEDB]"
                                  }`}
                              />
                            ))}
                          </div>
                          <p className="text-[11px] text-muted-foreground">
                            {TRACK_STEPS[stepIdx]?.label}
                          </p>
                        </div>
                      )}

                      {/* 5-Day Exchange Status / Window Info for Delivered Orders */}
                      {replacementExchange || order.exchangeId ? (
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#B87D14]/45 bg-[#FAF7F2] px-3 py-2 text-[11px]">
                          <span className="inline-flex items-center gap-1 font-medium text-[#8B5E0B]">
                            <ArrowLeftRight className="h-3 w-3" />
                            <span>
                              Exchange Replacement
                              {replacementExchange?.productName
                                ? ` (${replacementExchange.productName})`
                                : ""}
                            </span>
                          </span>
                          <span className="font-mono font-semibold text-foreground">
                            {order.exchangeId || replacementExchange?.exchangeId}
                          </span>
                        </div>
                      ) : orderExchange ? (
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E6D5B8] bg-[#FAF7F2]/80 px-3 py-2 text-[11px]">
                          <span className="font-mono font-semibold text-foreground">
                            {orderExchange.exchangeId || orderExchange.requestNumber}
                          </span>
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getExchangeStatusBadgeClasses(
                              orderExchange.status
                            )}`}
                          >
                            {normalizeExchangeStatus(orderExchange.status)}
                          </span>
                        </div>
                      ) : (
                        exchangeInfo.isDelivered &&
                        exchangeInfo.isEligible && (
                          <div className="rounded-lg border border-emerald-200/80 bg-emerald-50/50 px-3 py-1.5 text-[11px] text-emerald-800">
                            Exchange open &bull; {exchangeInfo.daysRemaining} day
                            {exchangeInfo.daysRemaining > 1 ? "s" : ""} left (until{" "}
                            {formatShortDate(exchangeInfo.expiresAt)})
                          </div>
                        )
                      )}
                    </div>

                    {/* Card Footer: Price Breakdown, Exchange CTA, & Track CTA */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                      <div className="min-w-0 shrink-0">
                        <span className="block text-[15px] leading-tight font-bold text-[#12100D] whitespace-nowrap">
                          {formatINR(totalPaidIncludingExchange)}
                        </span>
                        {exchangeCredit > 0 && (
                          <span className="block text-[9.5px] leading-tight text-[#6E5D47] whitespace-nowrap mt-0.5">
                            Exch. {formatINR(exchangeCredit)}
                            {extraPaid > 0 ? ` + Extra ${formatINR(extraPaid)}` : " (Full Credit)"}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {orderExchange ? (
                          <Link
                            to={`/exchange/${encodeURIComponent(
                              orderExchange.requestNumber || orderExchange._id
                            )}`}
                            onClick={(e) => e.stopPropagation()}
                            className={
                              isExchangeActionRequired(orderExchange)
                                ? `${theme.buttons.primarySm} !py-1 !px-2.5 !text-[10px] whitespace-nowrap`
                                : `inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-[#B87D14]/60 bg-[#FAF7F2] text-[#8B5E0B] ${theme.badges.goldHover} px-2 py-1 text-[10px] font-semibold transition-colors`
                            }
                          >
                            <ArrowLeftRight className="h-2.5 w-2.5 shrink-0" />
                            <span>
                              {isExchangeActionRequired(orderExchange)
                                ? "Select Replacement"
                                : "Exchange Details"}
                            </span>
                          </Link>
                        ) : (
                          exchangeInfo.isEligible && (
                            <Link
                              to={`/exchange?order=${encodeURIComponent(
                                order.orderId
                              )}`}
                              onClick={(e) => e.stopPropagation()}
                              className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-[#B87D14]/60 bg-white px-2 py-1 text-[10px] font-semibold text-[#8B5E0B] ${theme.badges.goldHover} transition-colors`}
                            >
                              <ArrowLeftRight className="h-2.5 w-2.5 shrink-0" />
                              <span>Exchange</span>
                            </Link>
                          )
                        )}
                        <span className="inline-flex items-center gap-0.5 whitespace-nowrap text-[11px] font-semibold text-foreground group-hover:text-[#B87D14] transition-colors">
                          <span>Track Timeline</span>
                          <ArrowRight className="h-3 w-3 shrink-0 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: WISHLIST */}
      {activeTab === "wishlist" && (
        <div className="mt-5 sm:mt-8">
          {wishedProducts.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#E6D5B8] bg-white py-16 text-center space-y-3">
              <Heart className="h-10 w-10 text-[#B87D14]/40 mx-auto" />
              <p className="font-display text-2xl font-semibold text-foreground">
                Your Wishlist is Empty
              </p>
              <p className="text-xs text-muted-foreground">
                Tap the heart icon on any CF Handlooms saree to save it here.
              </p>
              <Link
                to="/shop"
                className={`mt-2 inline-flex ${theme.buttons.primary}`}
              >
                Explore Sarees
              </Link>
            </div>
          ) : (
            <div className={theme.layout.grid4Cols}>
              {wishedProducts.map((p) => (
                <ProductCard
                  key={p.id || p._id}
                  product={p}
                  imageAspect="aspect-square"
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default ProfilePage;
