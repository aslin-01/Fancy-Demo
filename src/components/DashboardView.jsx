import React, { useMemo, useState } from 'react';
import {
  IndianRupee,
  ShoppingBag,
  PackagePlus,
  PackageCheck,
  AlertTriangle,
  ArrowUpRight,
  Tv,
  Tag,
  ShieldCheck,
  Clock,
  CheckCircle2,
  XCircle,
  Truck,
  Layers,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { theme } from '../theme';

const ORDER_STATUS_BADGE = {
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  Processing: 'bg-sky-50 text-sky-800 border-sky-200',
  Shipped: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  Delivered: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Cancelled: 'bg-rose-50 text-rose-800 border-rose-200',
};

export function DashboardView({
  stats,
  products = [],
  orders = [],
  backendOnline = true,
  onNavigate,
  onNavigateProducts,
  onNavigateUserAccess,
}) {
  const [chartMetric, setChartMetric] = useState('revenue'); // 'revenue' | 'orders'

  const goTo = (tab) => {
    if (onNavigate) return onNavigate(tab);
    if (tab === 'products' && onNavigateProducts) return onNavigateProducts();
    if (tab === 'user-access' && onNavigateUserAccess) return onNavigateUserAccess();
  };

  const metrics = stats?.metrics || {};
  const revenueTrend = Array.isArray(stats?.revenueTrend) ? stats.revenueTrend : [];

  const totalProducts = products.length > 0 ? products.length : (metrics.totalProducts ?? 0);
  const inStockCount = useMemo(
    () => products.filter((p) => p.inStock && (p.stockCount ?? 0) > 0).length,
    [products]
  );
  const lowStockCount = useMemo(() => {
    if (products.length > 0) {
      return products.filter((p) => {
        const threshold =
          p.lowStockAlert !== undefined && p.lowStockAlert !== null && p.lowStockAlert !== ''
            ? Number(p.lowStockAlert)
            : 10;
        return (p.stockCount ?? 0) <= threshold || !p.inStock;
      }).length;
    }
    return metrics.lowStockCount ?? 0;
  }, [products, metrics.lowStockCount]);

  const recentOrders = useMemo(() => {
    if (Array.isArray(stats?.recentOrders) && stats.recentOrders.length > 0) {
      return stats.recentOrders.slice(0, 5);
    }
    return orders.slice(0, 5);
  }, [stats?.recentOrders, orders]);

  const totalOrders = metrics.totalOrders ?? orders.length ?? 0;
  const totalRevenue =
    metrics.totalRevenue ??
    orders
      .filter((o) => o.orderStatus !== 'Cancelled')
      .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
  const avgOrderValue =
    metrics.averageOrderValue ?? (totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0);

  const ordersByStatus = useMemo(() => {
    if (stats?.ordersByStatus) return stats.ordersByStatus;
    const counts = { Pending: 0, Processing: 0, Shipped: 0, Delivered: 0, Cancelled: 0 };
    orders.forEach((o) => {
      if (counts[o.orderStatus] !== undefined) counts[o.orderStatus] += 1;
    });
    return counts;
  }, [stats?.ordersByStatus, orders]);

  const categoryStats = useMemo(() => {
    if (Array.isArray(stats?.categoryStats) && stats.categoryStats.length > 0) {
      return stats.categoryStats;
    }
    const grouped = {};
    products.forEach((p) => {
      const cat = p.category || 'Uncategorized';
      if (!grouped[cat]) grouped[cat] = { name: cat, count: 0, total: 0 };
      grouped[cat].count += 1;
      grouped[cat].total += Number(p.price || 0);
    });
    return Object.values(grouped)
      .map((g) => ({ name: g.name, count: g.count, avgPrice: Math.round(g.total / g.count) }))
      .sort((a, b) => b.count - a.count);
  }, [stats?.categoryStats, products]);

  const activeOrdersCount = (ordersByStatus.Pending || 0) + (ordersByStatus.Processing || 0);
  const maxCategoryCount = Math.max(1, ...categoryStats.map((c) => c.count || 0));

  return (
    <div className="space-y-6">
      {/* ── Top Executive Header Bar ── */}
      <div className={`${theme.cards.section} !px-6 !py-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4`}>
        <div className="space-y-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className={theme.typography.pageTitle}>
              Store Dashboard
            </h1>
            <span
              className={
                backendOnline ? theme.badges.pillEmerald : theme.badges.pillRose
              }
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  backendOnline ? 'bg-emerald-500' : 'bg-rose-500'
                }`}
              />
              {backendOnline ? 'Live Sync' : 'Offline'}
            </span>
          </div>
          <p className={theme.typography.pageSubtitle}>
            Real-time snapshot of revenue, orders, stock health, and storefront operations.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap shrink-0">
          <button
            type="button"
            onClick={() => goTo('orders')}
            className={theme.buttons.outlineGoldMd}
          >
            <PackageCheck className="w-3.5 h-3.5" />
            <span>Orders</span>
          </button>
          <button
            type="button"
            onClick={() => goTo('add-product')}
            className={theme.buttons.solidGoldLg}
          >
            <PackagePlus className="w-3.5 h-3.5" />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {/* ── 4 Clean KPI Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Revenue */}
        <div className={theme.cards.kpi}>
          <div className="flex items-center justify-between">
            <span className={theme.typography.kpiLabel}>
              Total Revenue
            </span>
            <div className={theme.cards.kpiIcon}>
              <IndianRupee className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className={theme.typography.kpiValue}>
              ₹{Number(totalRevenue).toLocaleString('en-IN')}
            </div>
            <p className="text-xs text-[#6E5D47] mt-1">
              Avg order value: <span className="font-semibold text-[#8B5E0B]">₹{Number(avgOrderValue).toLocaleString('en-IN')}</span>
            </p>
          </div>
        </div>

        {/* Orders */}
        <button
          type="button"
          onClick={() => goTo('orders')}
          className={`text-left ${theme.cards.kpi} cursor-pointer group`}
        >
          <div className="flex items-center justify-between w-full">
            <span className={theme.typography.kpiLabel}>
              Total Orders
            </span>
            <div className={`${theme.cards.kpiIcon} group-hover:bg-[#B87D14] group-hover:text-white`}>
              <PackageCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="w-full">
            <div className="flex items-baseline justify-between gap-2">
              <span className={theme.typography.kpiValue}>
                {totalOrders}
              </span>
              <span className={theme.badges.tagGold}>
                {activeOrdersCount > 0 ? `${activeOrdersCount} Active` : `${ordersByStatus.Delivered || 0} Delivered`}
              </span>
            </div>
            <p className="text-xs text-[#6E5D47] mt-1 flex items-center gap-1">
              <span>View order pipeline</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#B87D14]" />
            </p>
          </div>
        </button>

        {/* Products */}
        <button
          type="button"
          onClick={() => goTo('products')}
          className={`text-left ${theme.cards.kpi} cursor-pointer group`}
        >
          <div className="flex items-center justify-between w-full">
            <span className={theme.typography.kpiLabel}>
              Catalog Products
            </span>
            <div className={`${theme.cards.kpiIcon} group-hover:bg-[#B87D14] group-hover:text-white`}>
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div className="w-full">
            <div className="flex items-baseline justify-between gap-2">
              <span className={`${theme.typography.kpiValue} !text-[#8B5E0B]`}>
                {totalProducts}
              </span>
              <span className={theme.badges.pill}>
                {inStockCount} In Stock
              </span>
            </div>
            <p className="text-xs text-[#6E5D47] mt-1 flex items-center gap-1">
              <span>Manage catalog inventory</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#B87D14]" />
            </p>
          </div>
        </button>

        {/* Low Stock */}
        <button
          type="button"
          onClick={() => goTo('low-stock')}
          className={`text-left ${theme.cards.kpi} cursor-pointer group`}
        >
          <div className="flex items-center justify-between w-full">
            <span className={theme.typography.kpiLabel}>
              Low Stock Alerts
            </span>
            <div className={`${theme.cards.kpiIcon} group-hover:bg-[#B87D14] group-hover:text-white`}>
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="w-full">
            <div className="flex items-baseline justify-between gap-2">
              <span className={theme.typography.kpiValue}>
                {lowStockCount}
              </span>
              <span
                className={
                  lowStockCount > 0 ? theme.badges.pillAmber : theme.badges.pillEmerald
                }
              >
                {lowStockCount > 0 ? 'Needs Restock' : 'All Healthy'}
              </span>
            </div>
            <p className="text-xs text-[#6E5D47] mt-1 flex items-center gap-1">
              <span>Check depletion alerts</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#B87D14]" />
            </p>
          </div>
        </button>
      </div>

      {/* ── Analytics & Status Pipeline Row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Revenue / Orders Chart */}
        <div className={`lg:col-span-7 ${theme.cards.section} flex flex-col justify-between`}>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h2 className={theme.typography.sectionTitle}>
                Performance Trajectory
              </h2>
              <p className={theme.typography.pageSubtitle}>
                6-month store {chartMetric === 'revenue' ? 'revenue' : 'order volume'} trend
              </p>
            </div>
            <div className="inline-flex rounded-lg border border-[#E6D5B8] bg-[#FAF7F2] p-0.5">
              <button
                type="button"
                onClick={() => setChartMetric('revenue')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                  chartMetric === 'revenue'
                    ? 'bg-gradient-to-r from-[#B87D14] to-[#8B5E0B] text-white shadow-xs'
                    : 'text-[#6E5D47] hover:text-[#12100D]'
                }`}
              >
                Revenue
              </button>
              <button
                type="button"
                onClick={() => setChartMetric('orders')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                  chartMetric === 'orders'
                    ? 'bg-gradient-to-r from-[#B87D14] to-[#8B5E0B] text-white shadow-xs'
                    : 'text-[#6E5D47] hover:text-[#12100D]'
                }`}
              >
                Orders
              </button>
            </div>
          </div>

          <div className="h-64 w-full">
            {revenueTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueTrend} margin={{ top: 8, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="heritageGoldFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#B87D14" stopOpacity={0.32} />
                      <stop offset="95%" stopColor="#B87D14" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E6D5B8" vertical={false} />
                  <XAxis dataKey="month" stroke="#6E5D47" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis
                    stroke="#6E5D47"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val) =>
                      chartMetric === 'revenue' ? `₹${(val / 1000).toFixed(0)}k` : val
                    }
                  />
                  <Tooltip
                    formatter={(val) =>
                      chartMetric === 'revenue'
                        ? [`₹${Number(val).toLocaleString('en-IN')}`, 'Revenue']
                        : [val, 'Orders']
                    }
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#E6D5B8',
                      borderRadius: '10px',
                      color: '#12100D',
                      boxShadow: '0 8px 24px -8px rgba(184,125,20,0.2)',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey={chartMetric}
                    stroke="#B87D14"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#heritageGoldFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full rounded-lg border border-dashed border-[#E6D5B8] bg-[#FAF7F2] flex flex-col items-center justify-center text-center p-6">
                <p className="text-sm font-medium text-[#12100D]">No chart data yet</p>
                <p className="text-xs text-[#6E5D47] mt-1">
                  Sales trajectory will appear here once backend metrics load.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Order Status Pipeline + Category Breakdown */}
        <div className={`lg:col-span-5 ${theme.cards.section} flex flex-col justify-between gap-5`}>
          {/* Order Pipeline */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className={theme.typography.sectionTitle}>
                Order Pipeline
              </h2>
              <button
                type="button"
                onClick={() => goTo('orders')}
                className={theme.buttons.linkAction}
              >
                <span>All Orders</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2.5">
              {[
                { label: 'Pending', value: ordersByStatus.Pending || 0, icon: Clock },
                { label: 'Processing', value: ordersByStatus.Processing || 0, icon: Layers },
                { label: 'Shipped', value: ordersByStatus.Shipped || 0, icon: Truck },
                { label: 'Delivered', value: ordersByStatus.Delivered || 0, icon: CheckCircle2 },
              ].map((st) => {
                const Icon = st.icon;
                return (
                  <div
                    key={st.label}
                    className={`${theme.cards.softTile} !py-2.5 !px-3 flex items-center justify-between`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Icon className="w-3.5 h-3.5 text-[#8B5E0B] shrink-0" />
                      <span className="text-xs font-medium text-[#4A3E2D] truncate">{st.label}</span>
                    </div>
                    <span className={`${theme.typography.subSectionTitle}`}>
                      {st.value}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Category Breakdown */}
          <div className="pt-4 border-t border-[#E6D5B8]/70">
            <div className="flex items-center justify-between mb-3">
              <h3 className={theme.typography.subSectionTitle}>
                Catalog Categories
              </h3>
              <span className="text-xs text-[#6E5D47]">{categoryStats.length} active</span>
            </div>

            {categoryStats.length > 0 ? (
              <div className="space-y-2.5">
                {categoryStats.slice(0, 4).map((cat) => (
                  <div key={cat.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#12100D] truncate">{cat.name}</span>
                      <span className="text-[#6E5D47] shrink-0">
                        {cat.count} items · ₹{Number(cat.avgPrice || 0).toLocaleString('en-IN')} avg
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-[#F5EEDB] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#B87D14] to-[#E5A922] transition-all duration-500"
                        style={{ width: `${Math.min(100, Math.round((cat.count / maxCategoryCount) * 100))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-[#E6D5B8] bg-[#FAF7F2] px-4 py-4 text-center">
                <p className="text-xs text-[#6E5D47]">
                  No products in catalog yet.{' '}
                  <button
                    type="button"
                    onClick={() => goTo('add-product')}
                    className="font-semibold text-[#8B5E0B] hover:underline cursor-pointer"
                  >
                    Add your first product
                  </button>
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── Bottom Row: Recent Orders & Quick Controls ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Orders Table */}
        <div className={`lg:col-span-7 ${theme.cards.section}`}>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className={theme.typography.sectionTitle}>
                Recent Orders
              </h2>
              <p className={theme.typography.pageSubtitle}>Latest customer transactions from storefront</p>
            </div>
            <button
              type="button"
              onClick={() => goTo('orders')}
              className={`${theme.buttons.linkAction} uppercase tracking-wider`}
            >
              <span>Manage ({totalOrders})</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentOrders.length > 0 ? (
            <div className={theme.table.scroll}>
              <table className={theme.table.cleanTable}>
                <thead>
                  <tr className="border-b border-[#E6D5B8] text-[11px] uppercase tracking-wider text-[#6E5D47]">
                    <th className="py-2.5 pr-3 font-semibold">Order</th>
                    <th className="py-2.5 px-3 font-semibold">Customer</th>
                    <th className="py-2.5 px-3 font-semibold">Items</th>
                    <th className="py-2.5 px-3 font-semibold">Total</th>
                    <th className="py-2.5 pl-3 font-semibold text-right">Status</th>
                  </tr>
                </thead>
                <tbody className={theme.table.body}>
                  {recentOrders.map((ord) => {
                    const badgeCls =
                      ORDER_STATUS_BADGE[ord.orderStatus] ||
                      'bg-[#F5EEDB] text-[#8B5E0B] border-[#E6D5B8]';
                    return (
                      <tr key={ord._id || ord.orderNumber} className={theme.table.rowHover}>
                        <td className="py-3 pr-3 font-semibold text-[#8B5E0B] whitespace-nowrap">
                          #{ord.orderNumber || String(ord._id || '').slice(-6).toUpperCase()}
                        </td>
                        <td className="py-3 px-3 text-[#12100D] font-medium truncate max-w-[150px]">
                          {ord.customerName || 'Guest Customer'}
                        </td>
                        <td className="py-3 px-3 text-[#6E5D47]">
                          {Array.isArray(ord.items) ? ord.items.length : 1} item(s)
                        </td>
                        <td className="py-3 px-3 font-semibold text-[#12100D] whitespace-nowrap tabular-nums">
                          ₹{Number(ord.totalAmount || 0).toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 pl-3 text-right">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${badgeCls}`}
                          >
                            {ord.orderStatus || 'Pending'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-[#E6D5B8] bg-[#FAF7F2] py-10 text-center">
              <p className="text-sm font-medium text-[#12100D]">No orders placed yet</p>
              <p className="text-xs text-[#6E5D47] mt-1">
                New customer orders will appear here automatically.
              </p>
            </div>
          )}
        </div>

        {/* Quick Modules & Latest Products */}
        <div className={`lg:col-span-5 ${theme.cards.section} space-y-5`}>
          <div>
            <h2 className={`${theme.typography.sectionTitle} mb-3`}>
              Quick Actions
            </h2>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { label: 'Add Product', tab: 'add-product', icon: PackagePlus },
                { label: 'Hero Banners', tab: 'hero-banner', icon: Tv },
                { label: 'Manage Offers', tab: 'offers', icon: Tag },
                { label: 'User Access', tab: 'user-access', icon: ShieldCheck },
              ].map((qa) => {
                const Icon = qa.icon;
                return (
                  <button
                    key={qa.tab}
                    type="button"
                    onClick={() => goTo(qa.tab)}
                    className={`flex items-center gap-2.5 ${theme.cards.softTile} text-left text-xs font-semibold text-[#12100D] hover:border-[#B87D14] hover:bg-[#F5EEDB] transition-colors cursor-pointer group`}
                  >
                    <div className="w-7 h-7 rounded-md bg-white border border-[#E6D5B8] flex items-center justify-center text-[#8B5E0B] group-hover:bg-[#B87D14] group-hover:text-white transition-colors shrink-0">
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <span className="truncate">{qa.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-[#E6D5B8]/70">
            <div className="flex items-center justify-between mb-3">
              <h3 className={theme.typography.subSectionTitle}>
                Recent Products
              </h3>
              <button
                type="button"
                onClick={() => goTo('products')}
                className={theme.buttons.linkAction}
              >
                <span>View All ({products.length})</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {products.length > 0 ? (
              <div className="space-y-2.5">
                {products.slice(0, 3).map((p) => (
                  <div
                    key={p._id || p.id}
                    className="rounded-lg border border-[#E6D5B8] p-2.5 bg-[#FAF7F2] flex items-center gap-3 hover:border-[#B87D14] transition-colors"
                  >
                    <img
                      src={p.image}
                      alt={p.name}
                      className="w-11 h-11 rounded-md object-cover border border-[#E6D5B8] shrink-0 bg-white"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[#12100D] truncate">{p.name}</p>
                      <p className="text-[11px] text-[#6E5D47] truncate">
                        {p.category} · Stock: {p.stockCount ?? 0}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-[#8B5E0B] shrink-0">
                      ₹{Number(p.price || 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-[#E6D5B8] bg-[#FAF7F2] px-4 py-4 text-center">
                <p className="text-xs text-[#6E5D47]">
                  Your product catalog is empty. Click <span className="font-semibold text-[#8B5E0B]">Add Product</span> above to publish new jewellery.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
