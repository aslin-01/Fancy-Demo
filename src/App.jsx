import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Calendar, Clock, LogOut, ChevronRight, ChevronDown } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { ProductsView } from './components/ProductsView';
import { OrdersPage } from './pages/OrdersPage';
import { ReturnsPage } from './pages/ReturnsPage';
import { LowStockPage } from './pages/LowStockPage';
import { UserAccessView } from './components/UserAccessView';
import { HeroBannerView } from './components/HeroBannerView';
import { OffersView } from './components/OffersView';
import { WebsiteUsersPage } from './pages/WebsiteUsersPage';
import { AddProductPage } from './pages/AddProductPage';
import { ReviewsPage } from './pages/ReviewsPage';
import { api } from './services/api';
import { useAuth } from './context/AuthContext';
import { LoginPage } from './pages/LoginPage';
import { Toast } from './components/Toast';
import { theme } from './theme';

function HeaderClock() {
  const [currentTime, setCurrentTime] = useState(() => new Date());

  useEffect(() => {
    const clock = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(clock);
  }, []);

  return (
    <div className="hidden md:flex items-center gap-3 px-3 py-1.5 rounded-lg bg-[#FAF7F2] border border-[#E6D5B8] text-xs font-medium text-[#12100D] tabular-nums">
      <span className="inline-flex items-center gap-1.5">
        <Calendar className="w-3.5 h-3.5 text-[#8B5E0B]" />
        {currentTime.toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })}
      </span>
      <span className="w-px h-3.5 bg-[#E6D5B8]" />
      <span className="inline-flex items-center gap-1.5">
        <Clock className="w-3.5 h-3.5 text-[#8B5E0B]" />
        {currentTime.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        })}
      </span>
    </div>
  );
}

export function App() {
  const { user, isAuthenticated, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' | 'products' | 'orders' | 'user-access'
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [returnsCount, setReturnsCount] = useState(0);
  const [pendingReviewsCount, setPendingReviewsCount] = useState(0);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [backendOnline, setBackendOnline] = useState(true);

  // Add / Edit Product page state
  const [editingProduct, setEditingProduct] = useState(null);

  // Toast Notification state
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = 'success', duration = 6000) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), message, type, duration });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, duration);
  }, []);

  // Handle Tab Switch (clears editing state if navigating away)
  const handleTabChange = (tabId) => {
    if (tabId !== 'add-product') {
      setEditingProduct(null);
    }
    setActiveTab(tabId);
  };

  useEffect(() => {
    if (user?.allowedPages && Array.isArray(user.allowedPages) && user.allowedPages.length > 0) {
      const effectiveTab = activeTab === 'add-product' ? 'products' : activeTab;
      const isSuperAdmin = /super\s*admin/i.test(user?.role || '');
      const canSeeReviews =
        effectiveTab === 'reviews' && user.allowedPages.includes('products');
      const canSeeWebsiteUsers =
        effectiveTab === 'website-users' &&
        (user.allowedPages.includes('users') || user.allowedPages.includes('user-access'));
      if (!isSuperAdmin && !user.allowedPages.includes(effectiveTab) && !canSeeReviews && !canSeeWebsiteUsers) {
        setActiveTab(user.allowedPages[0]);
      }
    }
  }, [user, activeTab]);

  // Fetch all initial data in parallel for fast dashboard startup
  const loadData = useCallback(async (isSilent = false) => {
    if (!isSilent) setIsRefreshing(true);
    try {
      const [health, productsRes, ordersRes, exchangesRes, reviewsRes, statsRes] = await Promise.all([
        api.checkHealth().catch(() => ({ online: false, data: null })),
        api.getProducts().catch(() => ({ data: [] })),
        api.getOrders().catch(() => ({ data: [] })),
        api.getExchanges().catch(() => ({ data: [] })),
        api.getReviews().catch(() => ({ data: [], counts: { pending: 0 } })),
        api.getDashboardStats().catch(() => null),
      ]);

      setBackendOnline(Boolean(health?.online));

      const rawProducts = Array.isArray(productsRes?.data)
        ? productsRes.data
        : Array.isArray(productsRes)
        ? productsRes
        : [];
      setProducts(rawProducts);

      const fetchedOrders = Array.isArray(ordersRes?.data)
        ? ordersRes.data
        : Array.isArray(ordersRes)
        ? ordersRes
        : [];
      setOrders(fetchedOrders);

      const fetchedExchanges = Array.isArray(exchangesRes?.data)
        ? exchangesRes.data
        : Array.isArray(exchangesRes)
        ? exchangesRes
        : [];
      setReturnsCount(fetchedExchanges.length);

      setPendingReviewsCount(Number(reviewsRes?.counts?.pending || 0));

      if (statsRes?.data) {
        setStats(statsRes.data);
      }
    } catch (err) {
      console.error('Error fetching data from backend:', err);
      setBackendOnline(false);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    loadData();

    // Periodic health check every 30s
    const timer = setInterval(() => {
      api.checkHealth().then((h) => setBackendOnline(h.online));
    }, 30000);

    return () => clearInterval(timer);
  }, [loadData, isAuthenticated]);

  // Handle Add Product opening (navigate to Add Product page)
  const handleOpenAddProduct = () => {
    setEditingProduct(null);
    setActiveTab('add-product');
  };

  // Handle Edit Product opening (navigate to Add/Edit Product page & hydrate full gallery)
  const handleEditProduct = async (product) => {
    setEditingProduct(product);
    setActiveTab('add-product');
    const pid = product?._id || product?.id;
    if (product?._isSummary && pid) {
      try {
        const res = await api.getProductById(pid);
        if (res?.data) {
          setEditingProduct(res.data);
        }
      } catch (err) {
        console.warn('Failed to load full product details for editing:', err);
      }
    }
  };

  // Handle Product Added / Updated
  const handleProductSuccess = (savedProduct) => {
    showToast(
      `Product "${savedProduct.name}" is now live!`,
      'success'
    );
    loadData(true);
  };

  // Handle Delete Product
  const handleDeleteProduct = async (product) => {
    try {
      await api.deleteProduct(product._id || product.id);
      setProducts((prev) => prev.filter((p) => (p._id || p.id) !== (product._id || product.id)));
      showToast(`Product "${product.name}" removed from store`, 'info');
      loadData(true);
    } catch (err) {
      showToast(`Failed to delete product: ${err.message}`, 'error');
    }
  };

  if (!isAuthenticated) {
    return (
      <>
        <LoginPage onNotify={showToast} />
        <Toast toast={toast} onClose={() => setToast(null)} />
      </>
    );
  }

  return (
    <div className={`min-h-screen bg-[#FAF7F2] flex text-[#12100D] ${theme.fonts.body} selection:bg-[#B87D14] selection:text-white`}>
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        productCount={products.length}
        orderCount={orders.length}
        returnsCount={returnsCount}
        pendingReviewsCount={pendingReviewsCount}
        allowedPages={user?.allowedPages}
        user={user}
        onLogout={logout}
        lowStockCount={
          products.filter((p) => {
            const threshold = p.lowStockAlert !== undefined && p.lowStockAlert !== null && p.lowStockAlert !== ''
              ? Number(p.lowStockAlert)
              : 10;
            return (p.stockCount ?? 0) <= threshold || !p.inStock;
          }).length
        }
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Global Top Header aligned flush with CF Handlooms sidebar divider */}
        <header className="h-14 px-8 bg-white/95 backdrop-blur-sm border-b border-[#E6D5B8] flex items-center justify-between sticky top-0 z-20 shrink-0 print:hidden">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-[#8B5E0B] hidden sm:inline">
              CF Handlooms
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-[#D4BC94] hidden sm:inline shrink-0" />
            <h2 className="font-display text-sm sm:text-base font-bold text-[#12100D] tracking-tight truncate">
              {({
                dashboard: 'Dashboard',
                products: 'Products',
                'low-stock': 'Low Stock',
                'add-product': editingProduct ? 'Edit Product' : 'Add Product',
                orders: 'Orders',
                returns: 'Exchange',
                'hero-banner': 'Hero Banner',
                offers: 'Offers',
                reviews: 'Customer Reviews',
                'website-users': 'Website Users',
                'user-access': 'User Access',
              }[activeTab] || 'Admin Portal')}
            </h2>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <HeaderClock />

            {user?.name && (
              <div className="relative group hidden sm:block">
                <div className="flex items-center gap-2 pl-2.5 pr-2.5 py-1 rounded-lg bg-[#F5EEDB]/70 border border-[#E6D5B8] group-hover:border-[#B87D14] transition-colors cursor-pointer">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#B87D14] to-[#8B5E0B] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="leading-tight">
                    <p className="text-xs font-semibold text-[#12100D] leading-none">
                      {user.name}
                    </p>
                    {user.role && (
                      <p className="text-[10px] font-medium text-[#8B5E0B] leading-none mt-0.5">
                        {user.role}
                      </p>
                    )}
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-[#6E5D47] group-hover:text-[#8B5E0B] transition-transform duration-150 group-hover:rotate-180 ml-0.5" />
                </div>

                {/* Hover Mega-Menu Dropdown */}
                <div className="absolute right-0 top-full pt-2 w-56 opacity-0 invisible translate-y-1 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 transition-all duration-150 z-50">
                  <div className="bg-white rounded-xl border border-[#E6D5B8] shadow-lg overflow-hidden">
                    <div className="px-4 py-3 bg-[#FAF7F2] border-b border-[#E6D5B8]">
                      <p className="text-xs font-bold text-[#12100D] truncate">
                        {user.name}
                      </p>
                      {user.email && (
                        <p className="text-[11px] text-[#6E5D47] truncate mt-0.5">
                          {user.email}
                        </p>
                      )}
                      {user.role && (
                        <span className="inline-block mt-1.5 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#F5EEDB] text-[#8B5E0B] border border-[#E6D5B8]">
                          {user.role}
                        </span>
                      )}
                    </div>
                    <div className="p-1.5">
                      <button
                        type="button"
                        onClick={logout}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Dynamic Page Views */}
        <main className="p-8 flex-1 overflow-y-auto print:p-0 print:overflow-visible">
          {activeTab === 'dashboard' && (
            <DashboardView
              stats={stats}
              products={products}
              orders={orders}
              backendOnline={backendOnline}
              onNavigate={handleTabChange}
              onNavigateProducts={() => setActiveTab('products')}
              onNavigateUserAccess={() => setActiveTab('user-access')}
            />
          )}

          {activeTab === 'products' && (
            <ProductsView
              products={products}
              loading={loading}
              onOpenAddProduct={handleOpenAddProduct}
              onEditProduct={handleEditProduct}
              onDeleteProduct={handleDeleteProduct}
              onRefresh={() => loadData(true)}
            />
          )}

          {activeTab === 'low-stock' && (
            <LowStockPage
              products={products}
              onEditProduct={handleEditProduct}
              onRefresh={() => loadData(true)}
              onNotify={showToast}
            />
          )}

          {activeTab === 'add-product' && (
            <AddProductPage
              initialProduct={editingProduct}
              products={products}
              onBack={() => {
                setEditingProduct(null);
                setActiveTab('products');
              }}
              onSuccess={handleProductSuccess}
              onAddAnother={() => {
                setEditingProduct(null);
              }}
            />
          )}

          {activeTab === 'orders' && (
            <OrdersPage
              orders={orders}
              onOrderUpdated={() => loadData(true)}
              onNotify={showToast}
            />
          )}

          {activeTab === 'returns' && (
            <ReturnsPage onNotify={showToast} orders={orders} />
          )}

          {activeTab === 'hero-banner' && (
            <HeroBannerView onNotify={showToast} />
          )}

          {activeTab === 'offers' && (
            <OffersView onNotify={showToast} />
          )}

          {activeTab === 'reviews' && (
            <ReviewsPage
              onNotify={showToast}
              onReviewsUpdated={() => loadData(true)}
            />
          )}

          {activeTab === 'website-users' && (
            <WebsiteUsersPage orders={orders} />
          )}

          {activeTab === 'user-access' && <UserAccessView />}
        </main>
      </div>

    </div>
  );
}

export default App;
