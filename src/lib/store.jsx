import { createContext, useCallback, useContext, useEffect, useState, useMemo, useRef } from "react";
import { productService } from "@/services/productService";

const API_BASE = "http://localhost:5000/api";
const CUSTOMER_TOKEN_KEY = "cf_customer_token";
const CUSTOMER_USER_KEY = "cf_customer_user";

const StoreContext = createContext(null);

const normalizeServerOrder = (remote) => ({
  orderId: remote.orderNumber || remote.orderId,
  orderStatus: remote.orderStatus || "Pending",
  status: remote.orderStatus || remote.status || "Pending",
  paymentMethod: remote.paymentMethod,
  paymentStatus: remote.paymentStatus,
  trackingNumber: remote.trackingNumber || "",
  notes: remote.notes || "",
  customerName: remote.customerName,
  customerPhone: remote.customerPhone,
  customerEmail: remote.customerEmail,
  shippingAddress: remote.shippingAddress,
  items: Array.isArray(remote.items) ? remote.items : [],
  subtotal: remote.subtotal,
  shippingFee: remote.shippingFee,
  totalAmount: remote.totalAmount,
  exchangeId: remote.exchangeId || "",
  exchangeCreditUsed: remote.exchangeCreditUsed ?? 0,
  deliveredAt:
    remote.deliveredAt ||
    (remote.orderStatus === "Delivered"
      ? remote.updatedAt || new Date().toISOString()
      : null),
  createdAt: remote.createdAt,
  updatedAt: remote.updatedAt,
});

function read(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

const EMPTY_PROFILE = {
  name: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  pin: "",
};

const isProfileComplete = (p) =>
  Boolean(
    p &&
    String(p.name || "").trim().length >= 2 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(p.email || "")) &&
    /^\d{10}$/.test(String(p.phone || "")) &&
    String(p.address || "").trim().length >= 8 &&
    String(p.city || "").trim().length > 0 &&
    String(p.state || "").trim().length > 0 &&
    /^\d{6}$/.test(String(p.pin || ""))
  );

export function StoreProvider({ children }) {
  const [allProducts, setAllProducts] = useState(() => productService.getAllProducts());
  const [productsLoaded, setProductsLoaded] = useState(() => Boolean(productService.productsLoaded));
  const [categories, setCategories] = useState(() => productService.getAllCategories());
  const [activeOffers, setActiveOffers] = useState([]);
  const [banners, setBanners] = useState([]);
  const [bannersLoaded, setBannersLoaded] = useState(false);
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [customerProfile, setCustomerProfile] = useState(EMPTY_PROFILE);
  const [customerOrders, setCustomerOrders] = useState([]);
  const [customerExchanges, setCustomerExchanges] = useState([]);
  const [hydrated, setHydrated] = useState(false);

  const [customerToken, setCustomerToken] = useState(() =>
    typeof window !== "undefined" ? window.localStorage.getItem(CUSTOMER_TOKEN_KEY) || "" : ""
  );
  const [customerUser, setCustomerUser] = useState(() => read(CUSTOMER_USER_KEY, null));
  const [authModalState, setAuthModalState] = useState({ open: false, reason: "" });

  const tokenRef = useRef(customerToken);
  const cartRef = useRef(cart);
  const wishlistRef = useRef(wishlist);
  const pendingAuthCallbackRef = useRef(null);

  useEffect(() => {
    tokenRef.current = customerToken;
  }, [customerToken]);

  useEffect(() => {
    cartRef.current = cart;
  }, [cart]);

  useEffect(() => {
    wishlistRef.current = wishlist;
  }, [wishlist]);

  const isCustomerLoggedIn = Boolean(customerToken && customerUser?.email);

  const syncCustomerStateToServer = useCallback(async (token, patch) => {
    const activeToken = token || tokenRef.current;
    if (!activeToken) return;
    try {
      await fetch(`${API_BASE}/auth/customer-state`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${activeToken}`,
        },
        body: JSON.stringify(patch),
        signal: AbortSignal.timeout(30000),
      });
    } catch {
      // keep local state on transient offline failure
    }
  }, []);

  const customerLogout = useCallback(() => {
    pendingAuthCallbackRef.current = null;
    tokenRef.current = "";
    cartRef.current = [];
    wishlistRef.current = [];
    setCustomerToken("");
    setCustomerUser(null);
    setCart([]);
    setWishlist([]);
    setCustomerProfile(EMPTY_PROFILE);
    setCustomerOrders([]);
    setCustomerExchanges([]);
    setAuthModalState({ open: false, reason: "" });
    if (typeof window !== "undefined") {
      [
        CUSTOMER_TOKEN_KEY,
        CUSTOMER_USER_KEY,
        "cf-cart",
        "vk-cart",
        "cf-wishlist",
        "vk-wishlist",
        "mf_customer_profile",
        "mf_customer_orders",
        "mf_customer_exchanges",
      ].forEach((k) => window.localStorage.removeItem(k));
    }
  }, []);

  const hydrateCustomerSession = useCallback((payload) => {
    if (!payload) return;
    const { token, user, orders, exchanges } = payload;

    if (token) {
      tokenRef.current = token;
      setCustomerToken(token);
      if (typeof window !== "undefined") {
        window.localStorage.setItem(CUSTOMER_TOKEN_KEY, token);
      }
    }

    if (user) {
      setCustomerUser(user);
      if (typeof window !== "undefined") {
        window.localStorage.setItem(CUSTOMER_USER_KEY, JSON.stringify(user));
      }

      const nextProfile = {
        name: String(user.name || "").trim(),
        email: String(user.email || "").trim(),
        phone: String(user.phone || "").replace(/\D/g, "").slice(0, 10),
        address: String(user.address?.street || "").trim(),
        city: String(user.address?.city || "").trim(),
        state: String(user.address?.state || "").trim(),
        pin: String(user.address?.pin || "").replace(/\D/g, "").slice(0, 6),
      };
      setCustomerProfile(nextProfile);
      if (typeof window !== "undefined") {
        window.localStorage.setItem("mf_customer_profile", JSON.stringify(nextProfile));
      }

      const nextWishlist = Array.isArray(user.wishlist) ? user.wishlist : [];
      const nextCart = Array.isArray(user.cart) ? user.cart : [];
      wishlistRef.current = nextWishlist;
      cartRef.current = nextCart;
      setWishlist(nextWishlist);
      setCart(nextCart);
      if (typeof window !== "undefined") {
        window.localStorage.setItem("cf-wishlist", JSON.stringify(nextWishlist));
        window.localStorage.setItem("cf-cart", JSON.stringify(nextCart));
      }
    }

    if (Array.isArray(orders)) {
      const normalizedOrders = orders.map(normalizeServerOrder);
      setCustomerOrders(normalizedOrders);
      if (typeof window !== "undefined") {
        window.localStorage.setItem("mf_customer_orders", JSON.stringify(normalizedOrders));
      }
    }

    if (Array.isArray(exchanges)) {
      setCustomerExchanges(exchanges);
      if (typeof window !== "undefined") {
        window.localStorage.setItem("mf_customer_exchanges", JSON.stringify(exchanges));
      }
    }
  }, []);

  const refreshCustomerSession = useCallback(
    async (explicitToken = "") => {
      const activeToken = explicitToken || tokenRef.current;
      if (!activeToken) return null;
      try {
        const res = await fetch(`${API_BASE}/auth/customer-me`, {
          headers: { Authorization: `Bearer ${activeToken}` },
          cache: "no-cache",
          signal: AbortSignal.timeout(35000),
        });
        if (res.status === 401 || res.status === 403) {
          customerLogout();
          return null;
        }
        const json = await res.json().catch(() => ({}));
        if (res.ok && json?.success && json.data) {
          hydrateCustomerSession(json.data);
          return json.data;
        }
      } catch {
        // Keep current session on temporary network issue
      }
      return null;
    },
    [customerLogout, hydrateCustomerSession]
  );

  const openCustomerLogin = useCallback((reason = "", onAuthenticated = null) => {
    pendingAuthCallbackRef.current =
      typeof onAuthenticated === "function" ? onAuthenticated : null;
    setAuthModalState({ open: true, reason });
  }, []);

  const closeCustomerLogin = useCallback(() => {
    pendingAuthCallbackRef.current = null;
    setAuthModalState({ open: false, reason: "" });
  }, []);

  const requireCustomerAuth = useCallback(
    (actionFn, reason = "Sign in with your Gmail OTP to continue.") => {
      if (tokenRef.current) {
        if (typeof actionFn === "function") actionFn();
        return true;
      }
      openCustomerLogin(reason, actionFn);
      return false;
    },
    [openCustomerLogin]
  );

  const sendCustomerOtp = useCallback(async (email) => {
    const cleanEmail = String(email || "").toLowerCase().trim();
    const res = await fetch(`${API_BASE}/auth/customer-send-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: cleanEmail }),
      signal: AbortSignal.timeout(35000),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.success) {
      throw new Error(data.message || "Could not send OTP to your Gmail.");
    }
    return data;
  }, []);

  const verifyCustomerOtp = useCallback(
    async (email, otp) => {
      const cleanEmail = String(email || "").toLowerCase().trim();
      const cleanOtp = String(otp || "").trim();
      const res = await fetch(`${API_BASE}/auth/customer-verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail, otp: cleanOtp }),
        signal: AbortSignal.timeout(35000),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success || !data.data) {
        throw new Error(data.message || "Invalid or expired OTP.");
      }
      hydrateCustomerSession(data.data);
      const pendingFn = pendingAuthCallbackRef.current;
      pendingAuthCallbackRef.current = null;
      setAuthModalState({ open: false, reason: "" });
      if (typeof pendingFn === "function") {
        setTimeout(() => pendingFn(data.data), 0);
      }
      return data.data;
    },
    [hydrateCustomerSession]
  );

  const refreshOffers = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/offers`, {
        cache: "no-cache",
        signal: AbortSignal.timeout(30000),
      });
      if (!res.ok) return [];
      const json = await res.json();
      if (json?.success && Array.isArray(json.data)) {
        setActiveOffers(json.data);
        return json.data;
      }
    } catch {
      // keep current state on transient network failure
    }
    return null;
  }, []);

  const refreshBanners = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/banners`, {
        cache: "no-cache",
        signal: AbortSignal.timeout(35000),
      });
      if (!res.ok) return [];
      const json = await res.json();
      const list = Array.isArray(json?.data) ? json.data : Array.isArray(json) ? json : [];
      const activeList = list.filter((b) => b.isActive !== false);
      setBanners(activeList);
      return activeList;
    } catch {
      return null;
    } finally {
      setBannersLoaded(true);
    }
  }, []);

  // Subscribe to productService updates and load active storefront offers & hero banners
  useEffect(() => {
    const unsubscribe = productService.subscribe(({ products: updatedProducts, categories: updatedCategories, productsLoaded: loaded }) => {
      setAllProducts(updatedProducts);
      setCategories(updatedCategories);
      if (loaded !== undefined) setProductsLoaded(Boolean(loaded));
    });

    refreshOffers();
    refreshBanners();
    const handleFocus = () => {
      refreshOffers();
      refreshBanners();
    };
    window.addEventListener("focus", handleFocus);

    return () => {
      window.removeEventListener("focus", handleFocus);
      unsubscribe();
    };
  }, [refreshOffers, refreshBanners]);

  // Hydrate authenticated customer session & history only when logged in
  useEffect(() => {
    const savedToken =
      typeof window !== "undefined" ? window.localStorage.getItem(CUSTOMER_TOKEN_KEY) || "" : "";
    const savedUser = read(CUSTOMER_USER_KEY, null);

    if (!savedToken || !savedUser?.email) {
      customerLogout();
      setHydrated(true);
      return;
    }

    const savedCart = read("cf-cart", []);
    const savedWishlist = read("cf-wishlist", []);
    const savedProfile = read("mf_customer_profile", null);
    const savedOrders = read("mf_customer_orders", []);
    const savedExchanges = read("mf_customer_exchanges", []);
    const validCart = Array.isArray(savedCart) ? savedCart : [];
    const validWishlist = Array.isArray(savedWishlist) ? savedWishlist : [];
    cartRef.current = validCart;
    wishlistRef.current = validWishlist;
    setCart(validCart);
    setWishlist(validWishlist);
    if (savedProfile && typeof savedProfile === "object") {
      setCustomerProfile({ ...EMPTY_PROFILE, ...savedProfile, email: savedUser.email });
    } else {
      setCustomerProfile({ ...EMPTY_PROFILE, name: savedUser.name || "", email: savedUser.email });
    }
    if (Array.isArray(savedOrders)) {
      setCustomerOrders(savedOrders);
    }
    if (Array.isArray(savedExchanges)) {
      setCustomerExchanges(savedExchanges);
    }
    setHydrated(true);
    refreshCustomerSession(savedToken);
  }, [customerLogout, refreshCustomerSession]);

  useEffect(() => {
    if (hydrated && customerToken) {
      window.localStorage.setItem("cf-cart", JSON.stringify(cart));
    }
  }, [cart, hydrated, customerToken]);

  useEffect(() => {
    if (hydrated && customerToken) {
      window.localStorage.setItem("cf-wishlist", JSON.stringify(wishlist));
    }
  }, [wishlist, hydrated, customerToken]);

  // Active products for the public storefront (with live non-expired offer prices applied)
  const products = useMemo(() => {
    const now = new Date();
    const validOffers = (activeOffers || []).filter((o) => {
      if (o.isActive === false) return false;
      if (o.validUntilDate && new Date(o.validUntilDate) < now) return false;
      return true;
    });

    return allProducts
      .filter((p) => p.isActive !== false && p.inStock !== false)
      .map((p) => {
        if (validOffers.length === 0) return p;

        const pId = String(p._id || "").trim();
        const pAltId = String(p.id || "").trim();
        const pSku = String(p.sku || "").trim().toLowerCase();
        const pCategory = String(p.category || "").toLowerCase().trim();

        const matchedOffer = validOffers.find((o) => {
          const selected = Array.isArray(o.selectedProducts)
            ? o.selectedProducts.map((id) => String(id).trim().toLowerCase())
            : [];
          if (
            (pId && selected.includes(pId.toLowerCase())) ||
            (pAltId && selected.includes(pAltId.toLowerCase())) ||
            (pSku && selected.includes(pSku))
          ) {
            return true;
          }
          if (o.applyToAllInCategory) {
            const offerCat = String(o.category || "All").toLowerCase().trim();
            return offerCat === "all" || offerCat === pCategory;
          }
          return false;
        });

        if (!matchedOffer) return p;

        const basePrice = Number(p.price || 0);
        const originalMrp = Math.max(Number(p.mrp || 0), basePrice);
        const val = Number(matchedOffer.discountValue || 0);
        let offerPrice = basePrice;
        if (val > 0 && basePrice > 0) {
          if (matchedOffer.discountType === "flat") {
            offerPrice = Math.max(1, basePrice - val);
          } else {
            offerPrice = Math.max(1, Math.round(basePrice * (1 - val / 100)));
          }
        }

        return {
          ...p,
          price: offerPrice,
          mrp: originalMrp > offerPrice ? originalMrp : p.mrp,
          hasActiveOffer: true,
          offerTitle: matchedOffer.title,
          offerBadge: matchedOffer.badge,
          offerValidUntilDate: matchedOffer.validUntilDate,
          offerValidTill: matchedOffer.validTill,
        };
      });
  }, [allProducts, activeOffers]);

  // Product actions
  const addProduct = async (data) => {
    return await productService.addProduct(data);
  };

  const updateProduct = async (id, updates) => {
    return await productService.updateProduct(id, updates);
  };

  const deleteProduct = async (id) => {
    return await productService.deleteProduct(id);
  };

  const toggleProductStatus = async (id) => {
    return await productService.toggleProductStatus(id);
  };

  const getProduct = (id) => {
    return productService.getProductById(id);
  };

  // Category actions
  const addCategory = async (data) => {
    return await productService.addCategory(data);
  };

  const updateCategory = async (slug, updates) => {
    return await productService.updateCategory(slug, updates);
  };

  const deleteCategory = async (slug) => {
    return await productService.deleteCategory(slug);
  };

  // Cart and Wishlist actions (protected by Gmail OTP login)
  const addToCart = (productId, qty = 1) => {
    const performAdd = () => {
      const current = Array.isArray(cartRef.current) ? cartRef.current : [];
      const line = current.find((l) => String(l.productId) === String(productId));
      const next = line
        ? current.map((l) =>
            String(l.productId) === String(productId) ? { ...l, qty: l.qty + qty } : l
          )
        : [...current, { productId, qty }];
      cartRef.current = next;
      setCart(next);
      syncCustomerStateToServer(tokenRef.current, { cart: next });
    };

    if (!tokenRef.current) {
      openCustomerLogin(
        "Sign in with your Gmail OTP to add items to your Cart.",
        performAdd
      );
      return false;
    }
    performAdd();
    return true;
  };

  const removeFromCart = (productId) => {
    const current = Array.isArray(cartRef.current) ? cartRef.current : [];
    const next = current.filter((l) => String(l.productId) !== String(productId));
    cartRef.current = next;
    setCart(next);
    syncCustomerStateToServer(tokenRef.current, { cart: next });
  };

  const setQty = (productId, qty) => {
    const current = Array.isArray(cartRef.current) ? cartRef.current : [];
    const next =
      qty <= 0
        ? current.filter((l) => String(l.productId) !== String(productId))
        : current.map((l) =>
            String(l.productId) === String(productId) ? { ...l, qty } : l
          );
    cartRef.current = next;
    setCart(next);
    syncCustomerStateToServer(tokenRef.current, { cart: next });
  };

  const clearCart = () => {
    cartRef.current = [];
    setCart([]);
    syncCustomerStateToServer(tokenRef.current, { cart: [] });
  };

  const saveCustomerProfile = (profileData) => {
    const verifiedEmail = customerUser?.email || profileData.email || "";
    const clean = {
      name: String(profileData.name || "").trim(),
      email: String(verifiedEmail).trim(),
      phone: String(profileData.phone || "").replace(/\D/g, "").slice(0, 10),
      address: String(profileData.address || "").trim(),
      city: String(profileData.city || "").trim(),
      state: String(profileData.state || "").trim(),
      pin: String(profileData.pin || "").replace(/\D/g, "").slice(0, 6),
    };
    setCustomerProfile(clean);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("mf_customer_profile", JSON.stringify(clean));
    }
    syncCustomerStateToServer(tokenRef.current, { profile: clean });
    return clean;
  };

  const clearCustomerProfile = () => {
    const reset = {
      ...EMPTY_PROFILE,
      name: customerUser?.name || "",
      email: customerUser?.email || "",
    };
    setCustomerProfile(reset);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("mf_customer_profile", JSON.stringify(reset));
    }
    syncCustomerStateToServer(tokenRef.current, { profile: reset });
  };

  const hasSavedAddress = useMemo(
    () => isProfileComplete(customerProfile),
    [customerProfile]
  );

  const addCustomerOrder = (order) => {
    setCustomerOrders((prev) => {
      const next = [order, ...prev];
      if (typeof window !== "undefined") {
        window.localStorage.setItem("mf_customer_orders", JSON.stringify(next));
      }
      return next;
    });
  };

  const updateCustomerOrder = useCallback((orderId, updates) => {
    setCustomerOrders((prev) => {
      const next = prev.map((ord) =>
        String(ord.orderId).toUpperCase() === String(orderId).toUpperCase()
          ? { ...ord, ...updates }
          : ord
      );
      if (typeof window !== "undefined") {
        window.localStorage.setItem("mf_customer_orders", JSON.stringify(next));
      }
      return next;
    });
  }, []);

  const fetchOrderTracking = useCallback(
    async (rawOrderId) => {
      const targetId = String(rawOrderId || "").trim().toUpperCase();
      if (!targetId) {
        throw new Error("Please enter an Order ID.");
      }

      const localMatch = customerOrders.find(
        (o) => String(o.orderId).toUpperCase() === targetId
      );

      try {
        const res = await fetch(`${API_BASE}/orders/${encodeURIComponent(targetId)}`, {
          signal: AbortSignal.timeout(35000),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.success && data.data) {
          const remote = data.data;
          const normalized = {
            ...(localMatch || {}),
            orderId: remote.orderNumber || targetId,
            orderStatus: remote.orderStatus || "Pending",
            status: remote.orderStatus || localMatch?.status || "Pending",
            paymentMethod: remote.paymentMethod || localMatch?.paymentMethod,
            paymentStatus: remote.paymentStatus || localMatch?.paymentStatus,
            trackingNumber: remote.trackingNumber || "",
            notes: remote.notes || localMatch?.notes || "",
            customerName: remote.customerName || localMatch?.customerName,
            customerPhone: remote.customerPhone || localMatch?.customerPhone,
            customerEmail: remote.customerEmail || localMatch?.customerEmail,
            shippingAddress: remote.shippingAddress || localMatch?.shippingAddress,
            items:
              Array.isArray(remote.items) && remote.items.length > 0
                ? remote.items
                : localMatch?.items || [],
            subtotal: remote.subtotal ?? localMatch?.subtotal,
            shippingFee: remote.shippingFee ?? localMatch?.shippingFee,
            totalAmount: remote.totalAmount ?? localMatch?.totalAmount,
            exchangeId: remote.exchangeId || localMatch?.exchangeId || "",
            exchangeCreditUsed:
              remote.exchangeCreditUsed ?? localMatch?.exchangeCreditUsed ?? 0,
            deliveredAt:
              remote.deliveredAt ||
              localMatch?.deliveredAt ||
              (remote.orderStatus === "Delivered"
                ? remote.updatedAt || new Date().toISOString()
                : null),
            createdAt: remote.createdAt || localMatch?.createdAt,
            updatedAt: remote.updatedAt,
          };

          if (localMatch) {
            updateCustomerOrder(targetId, normalized);
          }
          return normalized;
        }
        if (!res.ok && localMatch) {
          return localMatch;
        }
        throw new Error(data.message || `Order "${targetId}" was not found.`);
      } catch (err) {
        if (localMatch) {
          return localMatch;
        }
        throw new Error(
          err.message || `Unable to find order "${targetId}".`
        );
      }
    },
    [customerOrders, updateCustomerOrder]
  );

  const syncCustomerOrders = useCallback(async () => {
    if (!customerOrders.length) return [];
    const results = await Promise.allSettled(
      customerOrders.map(async (ord) => {
        const res = await fetch(
          `${API_BASE}/orders/${encodeURIComponent(ord.orderId)}`,
          { signal: AbortSignal.timeout(35000) }
        );
        if (!res.ok) return null;
        const json = await res.json().catch(() => null);
        if (json?.success && json?.data) {
          return {
            orderId: ord.orderId,
            updates: {
              orderStatus: json.data.orderStatus || ord.orderStatus || "Pending",
              status: json.data.orderStatus || ord.status || "Pending",
              paymentStatus: json.data.paymentStatus || ord.paymentStatus,
              trackingNumber: json.data.trackingNumber || "",
              notes: json.data.notes || ord.notes || "",
              exchangeId: json.data.exchangeId || ord.exchangeId || "",
              exchangeCreditUsed:
                json.data.exchangeCreditUsed ?? ord.exchangeCreditUsed ?? 0,
              totalAmount: json.data.totalAmount ?? ord.totalAmount,
              deliveredAt:
                json.data.deliveredAt ||
                ord.deliveredAt ||
                (json.data.orderStatus === "Delivered"
                  ? json.data.updatedAt || new Date().toISOString()
                  : null),
              updatedAt: json.data.updatedAt,
            },
          };
        }
        return null;
      })
    );

    const patches = new Map();
    results.forEach((r) => {
      if (r.status === "fulfilled" && r.value) {
        patches.set(String(r.value.orderId).toUpperCase(), r.value.updates);
      }
    });

    if (patches.size > 0) {
      setCustomerOrders((prev) => {
        const next = prev.map((ord) => {
          const patch = patches.get(String(ord.orderId).toUpperCase());
          return patch ? { ...ord, ...patch } : ord;
        });
        if (typeof window !== "undefined") {
          window.localStorage.setItem("mf_customer_orders", JSON.stringify(next));
        }
        return next;
      });
    }
    return patches;
  }, [customerOrders]);

  const cancelCustomerOrder = useCallback(
    async (rawOrderId, reason = "") => {
      const targetId = String(rawOrderId || "").trim().toUpperCase();
      const localMatch = customerOrders.find(
        (o) => String(o.orderId).toUpperCase() === targetId
      );

      let networkFailed = false;
      try {
        const res = await fetch(
          `${API_BASE}/orders/${encodeURIComponent(targetId)}/cancel`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ reason }),
            signal: AbortSignal.timeout(35000),
          }
        );
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.success && data.data) {
          const updated = {
            ...(localMatch || {}),
            orderId: data.data.orderNumber || targetId,
            orderStatus: "Cancelled",
            status: "Cancelled",
            paymentStatus: data.data.paymentStatus || localMatch?.paymentStatus,
            notes: data.data.notes || localMatch?.notes || "",
            cancelReason: reason,
            cancelledAt: new Date().toISOString(),
          };
          if (localMatch) {
            updateCustomerOrder(targetId, updated);
          }
          return updated;
        }
        // If backend has the order and explicitly rejects cancellation (e.g. already Shipped)
        if (res.status === 400) {
          throw new Error(data.message || "This order cannot be cancelled.");
        }
        // 404 when falling back to localStorage demo order (e.g. MF...)
        if (res.status === 404 && !localMatch) {
          throw new Error(data.message || "Order not found.");
        }
      } catch (err) {
        if (
          err.name === "TypeError" ||
          err.name === "TimeoutError" ||
          err.name === "AbortError"
        ) {
          networkFailed = true;
        } else if (!localMatch) {
          throw err;
        } else if (err.message && /cannot be cancelled|already cancelled/i.test(err.message)) {
          throw err;
        } else {
          networkFailed = true;
        }
      }

      // Offline / localStorage demo order fallback
      if (localMatch && (networkFailed || String(targetId).startsWith("MF"))) {
        const curStatus = localMatch.orderStatus || localMatch.status || "Pending";
        if (["Shipped", "Delivered", "Cancelled"].includes(curStatus)) {
          throw new Error(`Order cannot be cancelled because it is already ${curStatus}.`);
        }
        const nextPayStatus =
          localMatch.paymentStatus === "Paid"
            ? "Refunded"
            : localMatch.paymentStatus || "Pending";
        const updated = {
          ...localMatch,
          orderStatus: "Cancelled",
          status: "Cancelled",
          paymentStatus: nextPayStatus,
          cancelReason: reason,
          cancelledAt: new Date().toISOString(),
        };
        updateCustomerOrder(targetId, updated);
        return updated;
      }

      throw new Error("Could not cancel this order right now.");
    },
    [customerOrders, updateCustomerOrder]
  );

  const upsertCustomerExchange = useCallback((exchangeDoc) => {
    if (!exchangeDoc) return null;
    const key = String(
      exchangeDoc.requestNumber || exchangeDoc._id || ""
    ).toUpperCase();
    setCustomerExchanges((prev) => {
      const idx = prev.findIndex(
        (ex) =>
          String(ex.requestNumber || ex._id || "").toUpperCase() === key
      );
      const next =
        idx >= 0
          ? prev.map((ex, i) => (i === idx ? { ...ex, ...exchangeDoc } : ex))
          : [exchangeDoc, ...prev];
      if (typeof window !== "undefined") {
        window.localStorage.setItem(
          "mf_customer_exchanges",
          JSON.stringify(next)
        );
      }
      return next;
    });
    return exchangeDoc;
  }, []);

  const createCustomerExchange = useCallback(
    async (payload) => {
      let networkFailed = false;
      try {
        const res = await fetch(`${API_BASE}/exchanges`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: AbortSignal.timeout(45000),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.success && data.data) {
          return upsertCustomerExchange(data.data);
        }
        if (res.status >= 400 && res.status < 500) {
          throw new Error(
            data.message || "Unable to submit exchange request."
          );
        }
        networkFailed = true;
      } catch (err) {
        if (
          err.message &&
          !err.message.toLowerCase().includes("fetch") &&
          !err.message.toLowerCase().includes("timeout") &&
          err.name !== "AbortError"
        ) {
          throw err;
        }
        networkFailed = true;
      }

      if (networkFailed) {
        const reqNames =
          Array.isArray(payload.selectedItems) && payload.selectedItems.length > 0
            ? payload.selectedItems.map((it) => String(it.productName || "").trim())
            : [String(payload.productName || "").trim()];
        const duplicate = customerExchanges.find((ex) => {
          if (
            String(ex.orderNumber || "").toUpperCase() !==
            String(payload.orderNumber || "").toUpperCase()
          ) {
            return false;
          }
          const existingNames =
            Array.isArray(ex.selectedItems) && ex.selectedItems.length > 0
              ? ex.selectedItems.map((it) => String(it.productName || "").trim())
              : [String(ex.productName || "").trim()];
          return reqNames.some((n) => existingNames.includes(n));
        });
        if (duplicate) {
          throw new Error(
            `An exchange request (${duplicate.requestNumber}) already exists for this item.`
          );
        }
        const year = new Date().getFullYear();
        const seq = String(customerExchanges.length + 1).padStart(3, "0");
        const localExchange = {
          ...payload,
          _id: `local-exc-${Date.now()}`,
          requestNumber: `EXC-${year}-${seq}`,
          requestedProduct: "",
          status: "Pending Review",
          requestedAt: new Date().toISOString(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        return upsertCustomerExchange(localExchange);
      }

      throw new Error("Could not submit exchange request right now.");
    },
    [customerExchanges, upsertCustomerExchange]
  );

  const fetchExchangeById = useCallback(
    async (idOrReqNumber) => {
      const target = String(idOrReqNumber || "").trim();
      if (!target) throw new Error("Missing exchange reference.");

      const localMatch = customerExchanges.find(
        (ex) =>
          String(ex.requestNumber || "").toUpperCase() ===
            target.toUpperCase() || String(ex._id || "") === target
      );

      try {
        const res = await fetch(
          `${API_BASE}/exchanges/${encodeURIComponent(target)}`,
          { signal: AbortSignal.timeout(35000) }
        );
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.success && data.data) {
          return upsertCustomerExchange(data.data);
        }
        if (localMatch) return localMatch;
        throw new Error(data.message || "Exchange request not found.");
      } catch (err) {
        if (localMatch) return localMatch;
        throw new Error(err.message || "Unable to load exchange details.");
      }
    },
    [customerExchanges, upsertCustomerExchange]
  );

  const fetchOrderExchanges = useCallback(
    async (orderNumber) => {
      const cleanOrder = String(orderNumber || "").trim().toUpperCase();
      if (!cleanOrder) return [];
      try {
        const res = await fetch(
          `${API_BASE}/exchanges?orderNumber=${encodeURIComponent(cleanOrder)}`,
          { signal: AbortSignal.timeout(35000) }
        );
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.success && Array.isArray(data.data)) {
          data.data.forEach((doc) => upsertCustomerExchange(doc));
          return data.data;
        }
      } catch {
        // Ignore network errors and fall back to cached exchanges
      }
      return customerExchanges.filter(
        (ex) => String(ex.orderNumber || "").toUpperCase() === cleanOrder
      );
    },
    [customerExchanges, upsertCustomerExchange]
  );

  const selectExchangeReplacement = useCallback(
    async (idOrReqNumber, payload) => {
      const target = String(idOrReqNumber || "").trim();
      if (!target) throw new Error("Missing exchange request reference.");

      let networkFailed = false;
      try {
        const res = await fetch(
          `${API_BASE}/exchanges/${encodeURIComponent(target)}/select-replacement`,
          {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
            signal: AbortSignal.timeout(35000),
          }
        );
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.success && data.data) {
          return upsertCustomerExchange(data.data);
        }
        if (res.status >= 400 && res.status < 500) {
          throw new Error(
            data.message || "Could not confirm replacement product."
          );
        }
        networkFailed = true;
      } catch (err) {
        if (
          err.message &&
          !err.message.toLowerCase().includes("fetch") &&
          !err.message.toLowerCase().includes("timeout") &&
          err.name !== "AbortError"
        ) {
          throw err;
        }
        networkFailed = true;
      }

      if (networkFailed) {
        const existing = customerExchanges.find(
          (ex) =>
            String(ex.requestNumber || "").toUpperCase() ===
              target.toUpperCase() || String(ex._id || "") === target
        );
        if (!existing) throw new Error("Exchange request not found.");
        const originalCredit = Number(existing.originalAmount || 0);
        const newPrice = Number(payload.replacementAmount || 0);
        if (newPrice < originalCredit) {
          throw new Error(
            `Replacement product price must be ₹${originalCredit} or higher.`
          );
        }
        const extra = Math.max(0, newPrice - originalCredit);
        const updated = {
          ...existing,
          replacementProductId: payload.replacementProductId || "",
          replacementProductName: payload.replacementProductName || "",
          replacementProductImage: payload.replacementProductImage || "",
          replacementAmount: newPrice,
          requestedProduct: `${payload.replacementProductName} (₹${newPrice.toLocaleString("en-IN")})`,
          extraAmountPaid: extra,
          extraPaymentMethod: extra > 0 ? payload.paymentMethod || "" : "",
          extraPaymentStatus: extra > 0 ? "Paid" : "Not Required",
          extraPaymentRef: extra > 0 ? payload.paymentRef || `EX${Date.now().toString().slice(-6)}` : "",
          replacementOrderNumber: `VK-EX-${Math.floor(100000 + Math.random() * 900000)}`,
          replacementSelectedAt: new Date().toISOString(),
          status: "Replacement Ordered",
          updatedAt: new Date().toISOString(),
        };
        return upsertCustomerExchange(updated);
      }

      throw new Error("Could not complete replacement order right now.");
    },
    [customerExchanges, upsertCustomerExchange]
  );

  const syncCustomerExchanges = useCallback(async () => {
    const orderNumbers = Array.from(
      new Set([
        ...customerExchanges.map((ex) => String(ex.orderNumber || "").toUpperCase()),
        ...customerOrders.map((ord) => String(ord.orderId || "").toUpperCase()),
      ])
    ).filter(Boolean);
    if (orderNumbers.length === 0) return [];
    await Promise.allSettled(
      orderNumbers.map((ordNo) => fetchOrderExchanges(ordNo))
    );
    return true;
  }, [customerExchanges, customerOrders, fetchOrderExchanges]);

  const verifyExchangeCode = useCallback(
    async (rawCode, cartSubtotal = 0) => {
      const cleanCode = String(rawCode || "").trim().toUpperCase();
      if (!cleanCode) {
        throw new Error("Please enter an Exchange Product ID.");
      }

      let networkFailed = false;
      try {
        const res = await fetch(
          `${API_BASE}/exchanges/code/${encodeURIComponent(cleanCode)}?subtotal=${Number(
            cartSubtotal || 0
          )}`,
          { signal: AbortSignal.timeout(35000) }
        );
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.success && data.data) {
          return upsertCustomerExchange(data.data);
        }
        if (res.status >= 400 && res.status < 500) {
          throw new Error(data.message || `Exchange ID "${cleanCode}" is invalid.`);
        }
        networkFailed = true;
      } catch (err) {
        if (
          err.message &&
          !err.message.toLowerCase().includes("fetch") &&
          !err.message.toLowerCase().includes("timeout") &&
          err.name !== "AbortError"
        ) {
          throw err;
        }
        networkFailed = true;
      }

      if (networkFailed) {
        const localEx = customerExchanges.find(
          (ex) =>
            String(ex.exchangeId || "").toUpperCase() === cleanCode ||
            String(ex.requestNumber || "").toUpperCase() === cleanCode
        );
        if (!localEx) {
          throw new Error(`Exchange ID "${cleanCode}" was not found.`);
        }
        if (["Replacement Ordered", "Exchanged"].includes(localEx.status)) {
          throw new Error(`Exchange ID "${cleanCode}" has already been redeemed.`);
        }
        if (localEx.status !== "Selection Unlocked") {
          throw new Error(
            `Exchange ID "${cleanCode}" is not unlocked for checkout yet (status: ${localEx.status}).`
          );
        }
        const credit = Number(localEx.originalAmount || 0);
        if (Number(cartSubtotal || 0) < credit) {
          const shortfall = Math.max(0, credit - Number(cartSubtotal || 0));
          throw new Error(
            `Order amount ₹${Number(cartSubtotal || 0).toLocaleString("en-IN")} is below your Exchange amount ₹${credit.toLocaleString("en-IN")}. Add ₹${shortfall.toLocaleString("en-IN")} more.`
          );
        }
        return localEx;
      }

      throw new Error("Unable to verify Exchange ID right now.");
    },
    [customerExchanges, upsertCustomerExchange]
  );

  const markExchangeRedeemed = useCallback(
    (exchangeDocOrCode, orderDetails = {}) => {
      if (exchangeDocOrCode && typeof exchangeDocOrCode === "object") {
        return upsertCustomerExchange(exchangeDocOrCode);
      }
      const cleanCode = String(exchangeDocOrCode || "").trim().toUpperCase();
      const existing = customerExchanges.find(
        (ex) => String(ex.exchangeId || "").toUpperCase() === cleanCode
      );
      if (!existing) return null;
      return upsertCustomerExchange({
        ...existing,
        status: "Replacement Ordered",
        replacementOrderNumber: orderDetails.orderId || "",
        replacementAmount: Number(orderDetails.subtotal || 0),
        replacementProductName: orderDetails.replacementSummary || "",
        extraAmountPaid: Number(orderDetails.totalAmount || 0),
        extraPaymentStatus: Number(orderDetails.totalAmount || 0) > 0 ? "Paid" : "Not Required",
        replacementSelectedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    },
    [customerExchanges, upsertCustomerExchange]
  );

  useEffect(() => {
    if (!hydrated || customerOrders.length === 0) return;
    syncCustomerExchanges();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  const toggleWishlist = (productId) => {
    const performToggle = () => {
      const current = Array.isArray(wishlistRef.current) ? wishlistRef.current : [];
      const exists = current.some((id) => String(id) === String(productId));
      const next = exists
        ? current.filter((id) => String(id) !== String(productId))
        : [...current, productId];
      wishlistRef.current = next;
      setWishlist(next);
      syncCustomerStateToServer(tokenRef.current, { wishlist: next });
    };

    if (!tokenRef.current) {
      openCustomerLogin(
        "Sign in with your Gmail OTP to save sarees to your Wishlist.",
        performToggle
      );
      return false;
    }
    performToggle();
    return true;
  };

  const cartCount = useMemo(() => {
    return cart.reduce((s, l) => {
      const exists = products.some(
        (p) => String(p.id) === String(l.productId) || String(p._id) === String(l.productId),
      );
      return s + (exists ? Number(l.qty || 0) : 0);
    }, 0);
  }, [cart, products]);

  const wishlistCount = useMemo(() => {
    return products.filter((p) =>
      wishlist.some(
        (wId) => String(p.id) === String(wId) || String(p._id) === String(wId),
      ),
    ).length;
  }, [wishlist, products]);

  const subtotal = useMemo(() => {
    return cart.reduce((s, l) => {
      const p = products.find(
        (pr) => String(pr.id) === String(l.productId) || String(pr._id) === String(l.productId),
      );
      return s + (p ? p.price * l.qty : 0);
    }, 0);
  }, [cart, products]);

  return (
    <StoreContext.Provider
      value={{
        // Public reactive products (active only)
        products,
        productsLoaded,
        // All products (for admin management)
        allProducts,
        // Dynamic categories
        categories,
        offers: activeOffers,
        refreshOffers,
        banners,
        bannersLoaded,
        refreshBanners,
        // Product CRUD operations
        addProduct,
        updateProduct,
        deleteProduct,
        toggleProductStatus,
        getProduct,
        // Category CRUD operations
        addCategory,
        updateCategory,
        deleteCategory,
        // Cart & Wishlist
        cart,
        wishlist,
        wishlistCount,
        addToCart,
        removeFromCart,
        setQty,
        clearCart,
        toggleWishlist,
        cartCount,
        subtotal,
        // Customer Auth & Session
        customerUser,
        customerToken,
        isCustomerLoggedIn,
        authModalState,
        openCustomerLogin,
        closeCustomerLogin,
        requireCustomerAuth,
        sendCustomerOtp,
        verifyCustomerOtp,
        refreshCustomerSession,
        customerLogout,
        // Customer Personal Info, Delivery Address & Orders
        customerProfile,
        hasSavedAddress,
        saveCustomerProfile,
        clearCustomerProfile,
        customerOrders,
        addCustomerOrder,
        updateCustomerOrder,
        fetchOrderTracking,
        syncCustomerOrders,
        cancelCustomerOrder,
        customerExchanges,
        createCustomerExchange,
        fetchExchangeById,
        fetchOrderExchanges,
        selectExchangeReplacement,
        syncCustomerExchanges,
        verifyExchangeCode,
        markExchangeRedeemed,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
