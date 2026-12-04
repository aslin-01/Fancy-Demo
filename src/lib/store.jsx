import { createContext, useCallback, useContext, useEffect, useState, useMemo } from "react";
import { productService } from "@/services/productService";

const API_BASE = "http://localhost:5000/api";

const StoreContext = createContext(null);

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
  const [categories, setCategories] = useState(() => productService.getAllCategories());
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [customerProfile, setCustomerProfile] = useState(EMPTY_PROFILE);
  const [customerOrders, setCustomerOrders] = useState([]);
  const [hydrated, setHydrated] = useState(false);

  // Subscribe to productService updates
  useEffect(() => {
    const unsubscribe = productService.subscribe(({ products: updatedProducts, categories: updatedCategories }) => {
      setAllProducts(updatedProducts);
      setCategories(updatedCategories);
    });
    return unsubscribe;
  }, []);

  // Hydrate cart, wishlist, customer delivery profile, and orders
  useEffect(() => {
    const savedCart = read("cf-cart", null) || read("vk-cart", []);
    const savedWishlist = read("cf-wishlist", null) || read("vk-wishlist", []);
    const savedProfile = read("mf_customer_profile", null);
    const savedOrders = read("mf_customer_orders", []);
    setCart(savedCart);
    setWishlist(savedWishlist);
    if (savedProfile && typeof savedProfile === "object") {
      setCustomerProfile({ ...EMPTY_PROFILE, ...savedProfile });
    }
    if (Array.isArray(savedOrders)) {
      setCustomerOrders(savedOrders);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) {
      window.localStorage.setItem("cf-cart", JSON.stringify(cart));
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (hydrated) {
      window.localStorage.setItem("cf-wishlist", JSON.stringify(wishlist));
    }
  }, [wishlist, hydrated]);

  // Active products for the public storefront
  const products = useMemo(() => {
    return allProducts.filter((p) => p.isActive !== false && p.inStock !== false);
  }, [allProducts]);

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

  // Cart and Wishlist actions
  const addToCart = (productId, qty = 1) =>
    setCart((prev) => {
      const line = prev.find((l) => l.productId === productId);
      if (line)
        return prev.map((l) =>
          l.productId === productId ? { ...l, qty: l.qty + qty } : l,
        );
      return [...prev, { productId, qty }];
    });

  const removeFromCart = (productId) =>
    setCart((prev) => prev.filter((l) => l.productId !== productId));

  const setQty = (productId, qty) =>
    setCart((prev) =>
      qty <= 0
        ? prev.filter((l) => l.productId !== productId)
        : prev.map((l) => (l.productId === productId ? { ...l, qty } : l)),
    );

  const clearCart = () => setCart([]);

  const saveCustomerProfile = (profileData) => {
    const clean = {
      name: String(profileData.name || "").trim(),
      email: String(profileData.email || "").trim(),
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
    return clean;
  };

  const clearCustomerProfile = () => {
    setCustomerProfile(EMPTY_PROFILE);
    if (typeof window !== "undefined") {
      window.localStorage.removeItem("mf_customer_profile");
    }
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
          signal: AbortSignal.timeout(4000),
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
          { signal: AbortSignal.timeout(3500) }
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
            signal: AbortSignal.timeout(5000),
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

  const toggleWishlist = (productId) =>
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId],
    );

  const cartCount = cart.reduce((s, l) => s + l.qty, 0);

  const subtotal = useMemo(() => {
    return cart.reduce((s, l) => {
      const p = allProducts.find((pr) => pr.id === l.productId || pr._id === l.productId);
      return s + (p ? p.price * l.qty : 0);
    }, 0);
  }, [cart, allProducts]);

  return (
    <StoreContext.Provider
      value={{
        // Public reactive products (active only)
        products,
        // All products (for admin management)
        allProducts,
        // Dynamic categories
        categories,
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
        addToCart,
        removeFromCart,
        setQty,
        clearCart,
        toggleWishlist,
        cartCount,
        subtotal,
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
