import React, { useState, useMemo, useEffect } from 'react';
import {
  AlertTriangle,
  PackageX,
  Search,
  SquarePen,
  Eye,
  X,
  ShieldAlert,
  Layers,
  CheckCircle2,
  Star,
} from 'lucide-react';
import { theme } from '../theme';
import { api } from '../services/api';
import { CustomDropdown } from '../components/CustomDropdown';
import { Pagination, usePagination } from '../components/Pagination';

// ─── Threshold Config & Helpers ───────────────────────────────────────────────
export function getAlertThreshold(product) {
  if (product && product.lowStockAlert !== undefined && product.lowStockAlert !== null && product.lowStockAlert !== '') {
    const val = Number(product.lowStockAlert);
    if (!isNaN(val)) return Math.max(0, val);
  }
  return 10; // Default alert threshold if not set
}

// ─── Alert Level Helper ───────────────────────────────────────────────────────
function getAlertLevel(product) {
  const count = product.stockCount ?? 0;
  if (!product.inStock || count === 0) return 'out';

  const threshold = getAlertThreshold(product);
  // ONLY show when product stock is below or equal to its low stock alert threshold
  if (count > threshold) return null;

  if (count <= 3) return 'critical';
  return 'low';
}

const LEVEL_CONFIG = {
  out:      { label: 'Out of Stock', classes: 'text-rose-800 bg-rose-50 border border-rose-300',     dot: 'bg-rose-500',     icon: PackageX,       sort: 0 },
  critical: { label: 'Critical',     classes: 'text-rose-700 bg-rose-50 border border-rose-200',     dot: 'bg-rose-400',     icon: ShieldAlert,    sort: 1 },
  low:      { label: 'Low Stock',    classes: 'text-amber-800 bg-amber-50 border border-amber-200',  dot: 'bg-amber-500',    icon: AlertTriangle,  sort: 2 },
};

const FILTER_TABS = ['All Alerts', 'Out of Stock', 'Critical (≤3)', 'Low Stock'];

// ─── Alert Badge ──────────────────────────────────────────────────────────────
function AlertBadge({ level }) {
  const cfg = LEVEL_CONFIG[level];
  if (!cfg) return null;
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide whitespace-nowrap ${cfg.classes}`}>
      <Icon className="w-3 h-3" />
      {cfg.label}
    </span>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export function LowStockPage({ products = [], onEditProduct, onRefresh }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('All Alerts');
  const [viewingProduct, setViewingProduct] = useState(null);

  const productPool = products;

  // Derive alerted products
  const alertedProducts = useMemo(() => {
    return productPool
      .map((p) => ({ ...p, _alertLevel: getAlertLevel(p) }))
      .filter((p) => p._alertLevel !== null)
      .sort((a, b) => {
        const sa = LEVEL_CONFIG[a._alertLevel]?.sort ?? 99;
        const sb = LEVEL_CONFIG[b._alertLevel]?.sort ?? 99;
        if (sa !== sb) return sa - sb;
        return (a.stockCount ?? 0) - (b.stockCount ?? 0);
      });
  }, [productPool]);

  // Count per level
  const counts = useMemo(() => ({
    out:      alertedProducts.filter((p) => p._alertLevel === 'out').length,
    critical: alertedProducts.filter((p) => p._alertLevel === 'critical').length,
    low:      alertedProducts.filter((p) => p._alertLevel === 'low').length,
    total:    alertedProducts.length,
  }), [alertedProducts]);

  // Active filter
  const filtered = useMemo(() => {
    let list = alertedProducts;

    if (activeFilter === 'Out of Stock')     list = list.filter((p) => p._alertLevel === 'out');
    if (activeFilter === 'Critical (≤3)')    list = list.filter((p) => p._alertLevel === 'critical');
    if (activeFilter === 'Low Stock')        list = list.filter((p) => p._alertLevel === 'low');

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          (p.name   || '').toLowerCase().includes(q) ||
          (p.sku    || '').toLowerCase().includes(q) ||
          (p.fabric || '').toLowerCase().includes(q) ||
          (p.category || '').toLowerCase().includes(q)
      );
    }
    return list;
  }, [alertedProducts, activeFilter, searchQuery]);

  const {
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    totalPages,
    paginatedItems: paginatedAlerts,
  } = usePagination(filtered, 10);

  return (
    <div className="space-y-6">
      <div className={theme.cards.unified}>
        {/* ── Single-Row Card Header ── */}
        <div className={theme.cards.headerRow}>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className={theme.typography.pageTitle}>
                Low Stock Alerts
              </h1>
              <span className={theme.badges.pill}>
                <AlertTriangle className="w-3 h-3 text-[#8B5E0B]" />
                {alertedProducts.length} {alertedProducts.length === 1 ? 'Alert' : 'Alerts'}
              </span>
              {counts.out > 0 && (
                <span className={theme.badges.pillRose}>
                  {counts.out} Out of Stock
                </span>
              )}
              {counts.critical > 0 && (
                <span className={theme.badges.pillAmber}>
                  {counts.critical} Critical
                </span>
              )}
            </div>
            <p className={theme.typography.pageSubtitle}>
              Monitor out-of-stock and low-inventory products, restock quantities, and manage catalog availability.
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
            <div className={theme.forms.searchWrap}>
              <Search className={theme.forms.searchIcon} />
              <input
                type="text"
                placeholder="Search name, SKU, fabric..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={theme.forms.searchInput}
              />
            </div>

            <CustomDropdown
              value={activeFilter}
              onChange={(val) => setActiveFilter(val)}
              options={FILTER_TABS.map((tab) => ({
                value: tab,
                label:
                  tab === 'All Alerts'
                    ? `All Alerts (${alertedProducts.length})`
                    : tab === 'Out of Stock'
                    ? `Out of Stock (${counts.out})`
                    : tab === 'Critical (≤3)'
                    ? `Critical (≤3) (${counts.critical})`
                    : `Low Stock (${counts.low})`,
              }))}
              allowCustom={false}
              searchable={false}
              placeholder="All Alerts"
              className="w-full sm:w-auto min-w-[170px]"
              triggerClassName="!h-10 !text-xs"
            />
          </div>
        </div>

        {/* ── No Alerts State ── */}
        {alertedProducts.length === 0 ? (
          <div className="text-center py-20 px-6 space-y-4 rounded-b-xl">
            <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7 text-emerald-600" />
            </div>
            <div>
              <h3 className={theme.typography.emptyTitle}>All Products Well Stocked!</h3>
              <p className={theme.typography.bodyMuted}>
                Every active product is above the low-stock alert threshold.
              </p>
            </div>
          </div>
        ) : (
          <div className={theme.table.wrapper}>
            <div className={theme.table.scroll}>
              <table className={theme.table.cleanTable}>
                <thead>
                  <tr className={theme.table.headRow}>
                    <th className={theme.table.headCellFirst}>Image</th>
                    <th className={theme.table.headCell}>Product</th>
                    <th className={theme.table.headCell}>SKU</th>
                    <th className={theme.table.headCell}>Category</th>
                    <th className={theme.table.headCell}>Color</th>
                    <th className={`${theme.table.headCell} min-w-[200px]`}>Fabric</th>
                    <th className={theme.table.headCell}>Price</th>
                    <th className={theme.table.headCellLast}>Actions</th>
                  </tr>
                </thead>
                <tbody className={theme.table.body}>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-14 px-5 text-center text-[#6E5D47] text-xs">
                        <Layers className="w-8 h-8 mx-auto mb-3 opacity-30" />
                        No products match the selected filter.
                      </td>
                    </tr>
                  ) : (
                    paginatedAlerts.map((p) => {
                      const level = p._alertLevel;
                      const cfg   = LEVEL_CONFIG[level];
                      const swatchColor =
                        p.colorCode || (typeof p.color === 'string' && p.color.trim().startsWith('#') ? p.color.trim() : undefined);

                      return (
                        <tr key={p._id || p.id} className={theme.table.rowHover}>

                          {/* Image */}
                          <td className={`${theme.table.cellFirst} whitespace-nowrap w-14`}>
                            <div className="relative inline-block">
                              <img
                                src={p.image}
                                alt={p.name}
                                className="w-10 h-10 rounded-lg object-cover border border-[#E6D5B8] bg-[#FAF7F2]"
                                onError={(e) => { e.target.style.opacity = '0.3'; }}
                              />
                              <span className={`absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full border-2 border-white ${cfg.dot}`} />
                            </div>
                          </td>

                          {/* Product Name */}
                          <td className={theme.table.cell}>
                            <p className="font-display font-semibold text-sm text-[#12100D] leading-snug line-clamp-1 max-w-[200px]">
                              {p.name}
                            </p>
                          </td>

                          {/* SKU */}
                          <td className={`${theme.table.cell} font-mono text-xs text-[#6E5D47] whitespace-nowrap`}>
                            {p.sku}
                          </td>

                          {/* Category */}
                          <td className={`${theme.table.cell} whitespace-nowrap`}>
                            <span className={theme.badges.tagGold}>
                              {p.category || 'Silk'}
                            </span>
                          </td>

                          {/* Color */}
                          <td className={`${theme.table.cell} whitespace-nowrap`}>
                            {p.color || p.colorCode ? (
                              <span className="inline-flex items-center gap-2 font-medium text-xs text-[#12100D]">
                                <span
                                  className="w-4 h-4 rounded-full border border-[#E6D5B8] bg-[#B87D14] shrink-0"
                                  style={swatchColor ? { backgroundColor: swatchColor } : undefined}
                                />
                                <span>{p.color || p.colorCode}</span>
                              </span>
                            ) : (
                              <span className="text-xs text-[#6E5D47]">—</span>
                            )}
                          </td>

                          {/* Fabric */}
                          <td className={`${theme.table.cell} text-xs text-[#6E5D47] min-w-[200px] max-w-[280px]`}>
                            <span className="truncate block">{p.fabric || '—'}</span>
                          </td>

                          {/* Price */}
                          <td className={`${theme.table.cell} whitespace-nowrap tabular-nums`}>
                            <p className="text-sm font-semibold text-[#8B5E0B]">
                              ₹{Number(p.price || 0).toLocaleString('en-IN')}
                            </p>
                            {p.mrp > p.price && (
                              <p className="text-[10px] text-[#6E5D47] line-through">
                                ₹{Number(p.mrp).toLocaleString('en-IN')}
                              </p>
                            )}
                          </td>

                          {/* Actions */}
                          <td className={theme.table.cellLast}>
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setViewingProduct(p)}
                                className={theme.buttons.iconCircle}
                                title="View full product details"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              {onEditProduct && (
                                <button
                                  type="button"
                                  onClick={() => onEditProduct(p)}
                                  className={theme.buttons.iconCircle}
                                  title="Edit product catalog details"
                                >
                                  <SquarePen className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* External Pagination */}
      {filtered.length > 0 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filtered.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
        />
      )}

      {/* Product Full Details Modal */}
      {viewingProduct && (
        <ProductDetailModal
          product={viewingProduct}
          onClose={() => setViewingProduct(null)}
          onEdit={onEditProduct ? () => {
            const target = viewingProduct;
            setViewingProduct(null);
            onEditProduct(target);
          } : null}
        />
      )}
    </div>
  );
}

// ─── Product Full Detail Modal ────────────────────────────────────────────────
function ProductDetailModal({ product: initialProduct, onClose, onEdit }) {
  const [product, setProduct] = useState(initialProduct);

  useEffect(() => {
    setProduct(initialProduct);
    let active = true;
    const pid = initialProduct?._id || initialProduct?.id;
    if (initialProduct?._isSummary && pid) {
      api.getProductById(pid)
        .then((res) => {
          if (active && res?.data) setProduct(res.data);
        })
        .catch(() => {});
    }
    return () => { active = false; };
  }, [initialProduct]);

  const allImages = useMemo(() => {
    const imgs = [];
    if (product?.image) imgs.push(product.image);
    if (Array.isArray(product?.gallery)) {
      product.gallery.forEach((img) => {
        if (img && !imgs.includes(img)) imgs.push(img);
      });
    }
    if (Array.isArray(product?.colors)) {
      product.colors.forEach((c) => {
        if (Array.isArray(c?.images)) {
          c.images.forEach((img) => {
            if (img && !imgs.includes(img)) imgs.push(img);
          });
        }
      });
    }
    return imgs;
  }, [product]);

  const [activeImage, setActiveImage] = useState(allImages[0] || '');

  useEffect(() => {
    if (allImages.length > 0 && (!activeImage || !allImages.includes(activeImage))) {
      setActiveImage(allImages[0]);
    }
  }, [allImages, activeImage]);

  const price = Number(product.price || 0);
  const mrp = Number(product.mrp || 0);
  const discountPct = mrp > price && mrp > 0 ? Math.round(((mrp - price) / mrp) * 100) : 0;
  const threshold = getAlertThreshold(product);
  const stockCount = product.stockCount ?? 0;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#12100D]/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl rounded-xl border border-[#E6D5B8] bg-white overflow-hidden flex flex-col max-h-[90vh] shadow-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className={theme.cards.detailHeaderRow}>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className={theme.typography.eyebrow}>
                Product Inventory Details
              </span>
              {product.sku && (
                <span className="font-mono text-[10px] font-semibold bg-white px-2 py-0.5 rounded border border-[#E6D5B8] text-[#6E5D47]">
                  {product.sku}
                </span>
              )}
              {product.isBestSeller && (
                <span className={theme.badges.pillAmber}>Best Seller</span>
              )}
              {product.isNewArrival && (
                <span className={theme.badges.pillViolet}>New Arrival</span>
              )}
            </div>
            <h3 className={`${theme.typography.detailTitle} mt-1 truncate`}>
              {product.name}
            </h3>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <AlertBadge level={product._alertLevel} />
            <button
              type="button"
              onClick={onClose}
              className={theme.buttons.iconCircle}
              aria-label="Close modal"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Scrollable Modal Body */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1 bg-white">
          {/* Top Overview: Image Gallery + Price & Key Attributes */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Image & Thumbnails */}
            <div className="md:col-span-5 space-y-2.5">
              <div className="aspect-[4/4.2] w-full rounded-xl border border-[#E6D5B8] bg-[#FAF7F2] overflow-hidden flex items-center justify-center">
                {activeImage ? (
                  <img
                    src={activeImage}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Layers className="w-10 h-10 text-[#6E5D47]/40" />
                )}
              </div>

              {allImages.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {allImages.map((img, i) => (
                    <button
                      key={`${img}-${i}`}
                      type="button"
                      onClick={() => setActiveImage(img)}
                      className={`w-12 h-12 rounded-lg overflow-hidden border shrink-0 cursor-pointer transition-colors ${
                        activeImage === img
                          ? 'border-[#8B5E0B] ring-1 ring-[#8B5E0B]'
                          : 'border-[#E6D5B8] opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Pricing + Core Attributes */}
            <div className="md:col-span-7 space-y-4">
              {/* Pricing Block */}
              <div className={theme.cards.detailSubcard}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-2xl font-bold text-[#8B5E0B] tabular-nums">
                      ₹{price.toLocaleString('en-IN')}
                    </span>
                    {mrp > price && (
                      <span className="text-sm text-[#6E5D47] line-through tabular-nums">
                        ₹{mrp.toLocaleString('en-IN')}
                      </span>
                    )}
                    {discountPct > 0 && (
                      <span className={theme.badges.pillEmerald}>
                        {discountPct}% OFF
                      </span>
                    )}
                  </div>
                  {product.rating ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#12100D]">
                      <Star className="w-3.5 h-3.5 fill-[#B87D14] text-[#B87D14]" />
                      {product.rating}
                    </span>
                  ) : null}
                </div>
              </div>

              {/* Specifications Grid */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className={theme.cards.softTile}>
                  <p className={theme.typography.sectionHeading}>Category</p>
                  <p className="font-semibold text-[#12100D] mt-1">{product.category || '—'}</p>
                </div>
                <div className={theme.cards.softTile}>
                  <p className={theme.typography.sectionHeading}>Fabric / Material</p>
                  <p className="font-semibold text-[#12100D] mt-1">{product.fabric || '—'}</p>
                </div>
                <div className={theme.cards.softTile}>
                  <p className={theme.typography.sectionHeading}>Occasion</p>
                  <p className="font-semibold text-[#12100D] mt-1">{product.occasion || '—'}</p>
                </div>
                <div className={theme.cards.softTile}>
                  <p className={theme.typography.sectionHeading}>Primary Color</p>
                  <div className="flex items-center gap-1.5 font-semibold text-[#12100D] mt-1">
                    {(product.color || product.colorCode) && (
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-[#E6D5B8] bg-[#B87D14] shrink-0"
                        style={{
                          backgroundColor:
                            product.colorCode ||
                            (typeof product.color === 'string' && product.color.trim().startsWith('#')
                              ? product.color.trim()
                              : undefined),
                        }}
                      />
                    )}
                    <span>{product.color || product.colorCode || '—'}</span>
                  </div>
                </div>
                <div className={theme.cards.softTile}>
                  <p className={theme.typography.sectionHeading}>Current Stock</p>
                  <p className="font-semibold text-[#12100D] mt-1 tabular-nums">
                    {stockCount} units ({product.inStock ? 'In Stock' : 'Marked Out'})
                  </p>
                </div>
                <div className={theme.cards.softTile}>
                  <p className={theme.typography.sectionHeading}>Low Stock Alert</p>
                  <p className="font-semibold text-[#8B5E0B] mt-1 tabular-nums">
                    ≤ {threshold} units
                  </p>
                </div>
              </div>

              {/* Color Variants below Attribute Cards */}
              {Array.isArray(product.colors) && product.colors.length > 0 && (
                <div className={`${theme.cards.detailSubcard} !p-3.5`}>
                  <p className={theme.typography.sectionHeading}>
                    Color Variants ({product.colors.length})
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {product.colors.map((c, idx) => (
                      <button
                        key={c.id || idx}
                        type="button"
                        onClick={() => {
                          if (Array.isArray(c.images) && c.images[0]) {
                            setActiveImage(c.images[0]);
                          }
                        }}
                        className="inline-flex items-center gap-2 rounded-full border border-[#E6D5B8] bg-white px-3 py-1 text-xs font-medium text-[#12100D] hover:border-[#B87D14] transition-colors cursor-pointer"
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-[#E6D5B8] shrink-0"
                          style={{ backgroundColor: c.code || '#B87D14' }}
                        />
                        <span>{c.name || c.code}</span>
                        {Array.isArray(c.images) && c.images.length > 0 && (
                          <span className="text-[10px] text-[#6E5D47]">
                            ({c.images.length})
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Dimensions & Care Details */}
          {(product.length || product.blousePiece || product.washCare) && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className={theme.cards.softTile}>
                <p className={theme.typography.sectionHeading}>Length / Size</p>
                <p className="font-semibold text-[#12100D] mt-1">{product.length || '—'}</p>
              </div>
              <div className={theme.cards.softTile}>
                <p className={theme.typography.sectionHeading}>Blouse Piece</p>
                <p className="font-semibold text-[#12100D] mt-1">{product.blousePiece || '—'}</p>
              </div>
              <div className={theme.cards.softTile}>
                <p className={theme.typography.sectionHeading}>Wash &amp; Care</p>
                <p className="font-semibold text-[#12100D] mt-1">{product.washCare || '—'}</p>
              </div>
            </div>
          )}

          {/* Description */}
          {product.description && (
            <div className={`${theme.cards.detailWhiteBox} p-4 space-y-1.5`}>
              <p className={theme.typography.sectionHeading}>Product Description</p>
              <p className="text-xs text-[#4A3E2D] leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
            </div>
          )}
        </div>

        {/* Sticky Modal Footer */}
        <div className={`${theme.cards.detailFooterRow} !justify-end`}>
          <div className="flex items-center gap-2.5">
            {onEdit && (
              <button
                type="button"
                onClick={onEdit}
                className={theme.buttons.solidGold}
              >
                <SquarePen className="w-3.5 h-3.5" />
                <span>Edit Product</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className={theme.buttons.neutral}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LowStockPage;
