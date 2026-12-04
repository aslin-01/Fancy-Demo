import React, { useState, useMemo } from 'react';
import {
  PackagePlus,
  Search,
  SquarePen,
  Trash2,
  LayoutGrid,
  List,
  Tag,
  RefreshCw,
  Star,
  SlidersHorizontal,
  Boxes,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { api } from '../services/api';
import { CustomDropdown } from './CustomDropdown';
import { Pagination, usePagination } from './Pagination';
import { theme } from '../theme';

function resolveProductColorHex(product) {
  const rawColor = (product?.color || '').trim();
  const variantHex = product?.colorVariants?.[0]?.hex;
  if (variantHex) return variantHex;
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(rawColor)) return rawColor;
  if (typeof CSS !== 'undefined' && rawColor && CSS.supports('color', rawColor.toLowerCase())) {
    return rawColor.toLowerCase();
  }
  return null;
}

export function ProductsView({
  products = [],
  loading = false,
  onOpenAddProduct,
  onEditProduct,
  onDeleteProduct,
  onRefresh,
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'table'
  const [togglingId, setTogglingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleConfirmDelete = async () => {
    if (!deleteTarget || !onDeleteProduct) return;
    try {
      setIsDeleting(true);
      await onDeleteProduct(deleteTarget);
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  // Toggle inStock directly
  const handleToggleStock = async (product) => {
    try {
      setTogglingId(product._id);
      await api.updateProduct(product._id, { inStock: !product.inStock });
      if (onRefresh) onRefresh();
    } catch (err) {
      alert(`Failed to update stock: ${err.message}`);
    } finally {
      setTogglingId(null);
    }
  };

  // Summary counts for header pills
  const summary = useMemo(() => {
    const inStock = products.filter((p) => p.inStock && (p.stockCount ?? 0) > 0).length;
    const lowStock = products.filter((p) => {
      const threshold =
        p.lowStockAlert !== undefined && p.lowStockAlert !== null && p.lowStockAlert !== ''
          ? Number(p.lowStockAlert)
          : 10;
      return (p.stockCount ?? 0) <= threshold || !p.inStock;
    }).length;
    return { total: products.length, inStock, lowStock };
  }, [products]);

  // Dynamic categories list derived from actual database products
  const availableCategories = useMemo(() => {
    const list = ['All'];
    products.forEach((p) => {
      if (p.category && !list.some((c) => c.toLowerCase() === p.category.toLowerCase())) {
        list.push(p.category);
      }
    });
    return list;
  }, [products]);

  // Filter & Sort (Newest first)
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        const matchesSearch =
          !searchTerm ||
          p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.sku?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.fabric?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesCat =
          selectedCategory === 'All' ||
          p.category?.toLowerCase() === selectedCategory.toLowerCase();

        return matchesSearch && matchesCat;
      })
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }, [products, searchTerm, selectedCategory]);

  const hasActiveFilters = searchTerm || selectedCategory !== 'All';
  const {
    currentPage,
    setCurrentPage,
    totalPages,
    paginatedItems: paginatedProducts,
    startItem,
    endItem,
  } = usePagination(filteredProducts, 10);

  return (
    <div className={theme.cards.unified}>
      {/* ── Single-Row Formal Catalog Header & Controls ── */}
      <div className="px-5 py-4 border-b border-[#E6D5B8]/80 space-y-3">
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
          {/* Title, Count Pill & Small Subtitle */}
          <div className="shrink-0">
            <div className="flex items-center gap-2.5">
              <h1 className={`${theme.typography.pageTitle} whitespace-nowrap`}>
                Product Catalog
              </h1>
              <span className={`${theme.badges.tagGold} gap-1 whitespace-nowrap`}>
                <Boxes className="w-3 h-3" />
                {summary.total}
              </span>
            </div>
            <p className={theme.typography.pageSubtitle}>
              Manage store listings, pricing &amp; inventory.
            </p>
          </div>

          {/* Compact Search, Category Dropdown, Grid/Table Toggle & Add Product CTA */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
            {/* Compact Search Box */}
            <div className={theme.forms.searchWrap}>
              <Search className={theme.forms.searchIcon} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search products or SKU..."
                className={`${theme.forms.searchInput} !pr-12`}
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-[#6E5D47] hover:text-[#12100D] cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            <CustomDropdown
              value={selectedCategory}
              onChange={(val) => setSelectedCategory(val)}
              options={availableCategories.map((cat) => ({
                label: cat === 'All' ? 'All Categories' : cat,
                value: cat,
              }))}
              allowCustom={false}
              searchable={false}
              placeholder="All Categories"
              className="w-auto min-w-[165px]"
              triggerClassName="!h-10 !text-xs"
            />

            {/* Style 2: Compact Gold Pill Grid / Table Switch */}
            <button
              type="button"
              onClick={() => setViewMode(viewMode === 'grid' ? 'table' : 'grid')}
              className="inline-flex items-center h-10 p-1 rounded-full border border-[#E6D5B8] bg-white text-xs font-semibold cursor-pointer shrink-0"
              title={viewMode === 'grid' ? 'Switch to Table View' : 'Switch to Grid View'}
            >
              <span
                className={`inline-flex items-center justify-center gap-1.5 h-full px-3 rounded-full leading-none transition-colors ${viewMode === 'grid' ? 'bg-[#B87D14] text-white' : 'text-[#6E5D47]'
                  }`}
              >
                <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
                <span>Grid</span>
              </span>
              <span
                className={`inline-flex items-center justify-center gap-1.5 h-full px-3 rounded-full leading-none transition-colors ${viewMode === 'table' ? 'bg-[#B87D14] text-white' : 'text-[#6E5D47]'
                  }`}
              >
                <List className="w-3.5 h-3.5 shrink-0" />
                <span>Table</span>
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenAddProduct}
              className={theme.buttons.solidGoldLg}
            >
              <PackagePlus className="w-4 h-4" />
              <span>Add Product</span>
            </button>
          </div>
        </div>

        {/* Active Filters Summary */}
        {hasActiveFilters && (
          <div className="flex items-center justify-between pt-2.5 border-t border-[#E6D5B8]/60 text-xs">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[#6E5D47] text-[11px] font-semibold inline-flex items-center gap-1">
                <SlidersHorizontal className="w-3 h-3" />
                Filters:
              </span>
              {selectedCategory !== 'All' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FAF7F2] border border-[#E6D5B8] text-[#12100D] text-[11px]">
                  Category: <strong className="text-[#8B5E0B]">{selectedCategory}</strong>
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('All')}
                    className="hover:text-rose-600 cursor-pointer ml-0.5 font-bold"
                  >
                    ×
                  </button>
                </span>
              )}
              {searchTerm && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FAF7F2] border border-[#E6D5B8] text-[#12100D] text-[11px]">
                  Query: <strong className="text-[#8B5E0B]">"{searchTerm}"</strong>
                  <button
                    type="button"
                    onClick={() => setSearchTerm('')}
                    className="hover:text-rose-600 cursor-pointer ml-0.5 font-bold"
                  >
                    ×
                  </button>
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('All');
              }}
              className="text-[#8B5E0B] hover:underline text-[11px] font-semibold cursor-pointer shrink-0"
            >
              Reset all
            </button>
          </div>
        )}
      </div>

      {/* ── Loading State ── */}
      {loading && (
        <div className="p-14 text-center space-y-3">
          <RefreshCw className="w-7 h-7 text-[#8B5E0B] animate-spin mx-auto" />
          <p className="text-sm font-semibold text-[#12100D] font-display">
            Loading products from backend...
          </p>
        </div>
      )}

      {/* ── Empty State ── */}
      {!loading && filteredProducts.length === 0 && (
        <div className="p-14 text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-[#FAF7F2] border border-[#E6D5B8] flex items-center justify-center text-[#8B5E0B] mx-auto">
            <Tag className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-display text-2xl font-semibold text-[#12100D]">
              No Products Found
            </h3>
            <p className="text-xs text-[#6E5D47] max-w-sm mx-auto mt-1 font-body">
              {hasActiveFilters
                ? 'No products match the selected filters. Reset filters to view all items.'
                : 'Your catalog is currently empty. Add your first product to publish it to the storefront.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenAddProduct}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-gradient-to-r from-[#B87D14] to-[#8B5E0B] text-white font-semibold border border-[#B87D14]/70 text-xs uppercase tracking-wider hover:from-[#C98704] hover:to-[#7A5108] transition-colors cursor-pointer"
          >
            <PackagePlus className="w-4 h-4" />
            <span>Add Product</span>
          </button>
        </div>
      )}

      {/* ── Formal Grid View (Flat & Clean, Inside Unified Card) ── */}
      {!loading && viewMode === 'grid' && filteredProducts.length > 0 && (
        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredProducts.map((p) => {
            const discount =
              p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;

            return (
              <div
                key={p._id || p.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-[#E6D5B8] bg-white transition-colors duration-200 hover:border-[#B87D14]"
              >
                {/* Product Image */}
                <div className="relative aspect-[4/3] bg-[#FAF7F2] overflow-hidden border-b border-[#E6D5B8]/70">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    onError={(e) => {
                      e.target.style.opacity = '0.25';
                    }}
                  />

                  {/* Top-Left Floating Badges */}
                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 pointer-events-none">
                    {discount > 0 && (
                      <span className="rounded-full bg-white/95 border border-[#E6D5B8] text-[#8B5E0B] px-2.5 py-0.5 text-[10px] font-semibold tracking-wide uppercase">
                        {discount}% OFF
                      </span>
                    )}

                    {p.isNewArrival && (
                      <span className="rounded-full bg-[#B87D14] text-white px-2.5 py-0.5 text-[10px] font-semibold tracking-wider uppercase">
                        New
                      </span>
                    )}
                  </div>

                  {/* Top-Right Hover Actions (Edit & Delete) */}
                  <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10">
                    <button
                      type="button"
                      onClick={() => onEditProduct(p)}
                      className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[#E6D5B8] bg-white/95 hover:border-[#B87D14] hover:bg-[#FAF7F2] text-[#4A3E2D] hover:text-[#8B5E0B] transition-colors cursor-pointer"
                      title="Edit Product"
                    >
                      <SquarePen className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(p)}
                      className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-red-300 bg-red-50/95 hover:border-red-500 hover:bg-red-100 text-red-800 hover:text-red-900 transition-colors cursor-pointer"
                      title="Delete Product"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {!p.inStock && (
                    <span className="absolute inset-x-0 bottom-0 bg-[#8B5E0B]/90 py-1.5 text-center text-[10px] tracking-widest text-white uppercase font-semibold">
                      Out of Stock
                    </span>
                  )}
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col justify-between p-4 gap-3">
                  <div className="space-y-1.5">
                    {/* Category & SKU */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8B5E0B] truncate">
                        {p.category || p.fabric || 'Jewellery'}
                      </span>
                      <span className="font-mono text-[10px] font-semibold bg-[#FAF7F2] px-2 py-0.5 rounded border border-[#E6D5B8] text-[#6E5D47] shrink-0">
                        {p.sku}
                      </span>
                    </div>

                    {/* Product Title */}
                    <h4 className="font-display text-[15px] leading-snug font-semibold text-[#12100D] line-clamp-1" title={p.name}>
                      {p.name}
                    </h4>

                    {/* Color / Material & Rating */}
                    <div className="flex items-center justify-between gap-2 text-xs text-[#6E5D47]">
                      {(() => {
                        const rawColor = (p.color || '').trim();
                        const swatchHex = resolveProductColorHex(p);

                        return (
                          <span className="inline-flex items-center gap-1.5 min-w-0">
                            {swatchHex && (
                              <span
                                className="w-3 h-3 rounded-full border border-[#E6D5B8] shrink-0"
                                style={{ backgroundColor: swatchHex }}
                                title={rawColor || swatchHex}
                              />
                            )}
                            <span className="truncate">
                              {rawColor || p.fabric || 'Standard Finish'}
                            </span>
                          </span>
                        );
                      })()}
                      {p.rating ? (
                        <span className="inline-flex items-center gap-1 font-medium text-[#12100D] shrink-0">
                          <Star className="h-3 w-3 fill-[#B87D14] text-[#B87D14]" />
                          {p.rating}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  {/* Pricing & Stock Status */}
                  <div className="pt-2.5 border-t border-[#E6D5B8]/60 flex items-center justify-between gap-2">
                    <div className="flex items-baseline gap-1.5 tabular-nums">
                      <span className="text-base font-bold text-[#8B5E0B]">
                        ₹{Number(p.price || 0).toLocaleString('en-IN')}
                      </span>
                      {p.mrp > p.price && (
                        <span className="text-xs text-[#A89D8B] line-through">
                          ₹{Number(p.mrp).toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggleStock(p)}
                      disabled={togglingId === p._id}
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border cursor-pointer transition-colors shrink-0 ${p.inStock
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                        : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                        }`}
                      title="Click to toggle stock status"
                    >
                      {togglingId === p._id
                        ? 'Updating...'
                        : p.inStock
                          ? `In Stock (${p.stockCount ?? 0})`
                          : 'Out of Stock'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Formal Table View (Inside Unified Card) ── */}
      {!loading && viewMode === 'table' && filteredProducts.length > 0 && (
        <div className={theme.table.wrapper}>
          <div className={theme.table.scroll}>
            <table className={theme.table.cleanTable}>
              <thead>
                <tr className={theme.table.headRow}>
                  <th className={theme.table.headCellFirst}>Product</th>
                  <th className={theme.table.headCell}>SKU</th>
                  <th className={theme.table.headCell}>Category</th>
                  <th className={theme.table.headCell}>Color</th>
                  <th className={theme.table.headCell}>Price / MRP</th>
                  <th className={theme.table.headCell}>Stock</th>
                  <th className={theme.table.headCell}>Status</th>
                  <th className={theme.table.headCellLast}>Actions</th>
                </tr>
              </thead>
              <tbody className={theme.table.body}>
                {paginatedProducts.map((p) => (
                  <tr key={p._id || p.id} className={theme.table.rowHover}>
                    <td className={theme.table.cellFirst}>
                      <div className="flex items-center gap-3">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-10 h-10 rounded-lg object-cover border border-[#E6D5B8] shrink-0 bg-[#FAF7F2]"
                          onError={(e) => {
                            e.target.style.opacity = '0.25';
                          }}
                        />
                        <div className="min-w-0 max-w-xs">
                          <p className="font-display font-semibold text-sm text-[#12100D] truncate">
                            {p.name}
                          </p>
                          <p className="text-[11px] text-[#6E5D47] truncate">{p.fabric}</p>
                        </div>
                      </div>
                    </td>
                    <td className={`${theme.table.cell} font-mono font-semibold tracking-wider text-xs text-[#6E5D47]`}>
                      {p.sku}
                    </td>
                    <td className={theme.table.cell}>
                      <span className={theme.badges.tagGold}>
                        {p.category}
                      </span>
                    </td>
                    <td className={theme.table.cell}>
                      {p.color ? (
                        <span className="inline-flex items-center gap-2 text-xs font-medium text-[#12100D]">
                          <span
                            className="w-4 h-4 rounded-full border border-[#E6D5B8] shrink-0"
                            style={{ backgroundColor: resolveProductColorHex(p) || '#B87D14' }}
                            title={p.color}
                          />
                          <span>{p.color}</span>
                        </span>
                      ) : (
                        <span className="text-[#6E5D47]">—</span>
                      )}
                    </td>
                    <td className={theme.table.cell}>
                      <div className="font-semibold text-sm text-[#8B5E0B] tabular-nums">
                        ₹{Number(p.price || 0).toLocaleString('en-IN')}
                      </div>
                      {p.mrp > p.price && (
                        <div className="text-[10px] text-[#6E5D47] line-through tabular-nums">
                          ₹{Number(p.mrp).toLocaleString('en-IN')}
                        </div>
                      )}
                    </td>
                    <td className={`${theme.table.cell} font-semibold tabular-nums`}>{p.stockCount ?? 0}</td>
                    <td className={theme.table.cell}>
                      <button
                        type="button"
                        onClick={() => handleToggleStock(p)}
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold cursor-pointer ${p.inStock
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-rose-50 text-rose-800 border border-rose-200'
                          }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${p.inStock ? 'bg-emerald-500' : 'bg-rose-500'
                            }`}
                        />
                        {p.inStock ? 'In Stock' : 'Out of Stock'}
                      </button>
                    </td>
                    <td className={theme.table.cellLast}>
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onEditProduct(p)}
                          className={theme.buttons.iconSquare}
                          title="Edit Product"
                        >
                          <SquarePen className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(p)}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-red-300 bg-red-50 hover:border-red-500 hover:bg-red-100 text-red-800 hover:text-red-900 transition-colors cursor-pointer"
                          title="Delete Product"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredProducts.length}
            startItem={startItem}
            endItem={endItem}
            onPageChange={setCurrentPage}
            itemLabel="products"
          />
        </div>
      )}

      {/* ── Delete Confirmation Modal ── */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-[#12100D]/50 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => !isDeleting && setDeleteTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-xl border border-[#E6D5B8] bg-white overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[#E6D5B8]/80 bg-[#FAF7F2] flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 shrink-0">
                <AlertTriangle className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-display text-base font-semibold text-[#12100D]">
                  Delete Product
                </h3>
                <p className="text-xs text-[#6E5D47]">
                  This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="p-5 space-y-4">
              <div className="flex items-center gap-3 rounded-lg border border-[#E6D5B8] bg-[#FAF7F2]/60 p-3">
                {deleteTarget.image && (
                  <img
                    src={deleteTarget.image}
                    alt={deleteTarget.name}
                    className="w-12 h-12 rounded-md object-cover border border-[#E6D5B8] bg-white shrink-0"
                  />
                )}
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#12100D] truncate">
                    {deleteTarget.name}
                  </p>
                  <p className="text-xs text-[#6E5D47] font-mono mt-0.5">
                    {deleteTarget.sku || deleteTarget.category || 'Catalog Item'}
                  </p>
                </div>
              </div>

              <p className="text-xs text-[#4A3E2D] leading-relaxed">
                Are you sure you want to permanently remove this product from your catalog and storefront?
              </p>
            </div>

            <div className="px-5 py-3.5 border-t border-[#E6D5B8]/80 bg-[#FAF7F2] flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={isDeleting}
                className={theme.buttons.neutral}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="inline-flex items-center justify-center gap-1.5 h-9 rounded-lg bg-rose-600 hover:bg-rose-700 px-4 text-xs font-semibold text-white transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isDeleting ? 'Deleting...' : 'Delete Product'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
