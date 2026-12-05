import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Tag,
  Plus,
  SquarePen,
  Trash2,
  RefreshCw,
  Eye,
  Check,
  X,
  Upload,
  Percent,
  Clock,
  ArrowLeft,
  ChevronRight,
  ToggleLeft,
  ToggleRight,
  Sparkles,
  Gift,
  ShoppingBag,
  ExternalLink,
  Search,
  CheckSquare,
  Square,
  FolderPlus,
  Layers,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { api, STORE_URL } from '../services/api';
import { CalendarPicker } from './CalendarPicker';
import { Pagination, usePagination } from './Pagination';
import { theme } from '../theme';

const DEFAULT_CATEGORIES = [
  'All',
  'Silk',
  'Cotton',
  'Designer',
  'Wedding',
  'Party Wear',
  'Bridal',
  'Festive',
  'Other',
];

export function OffersView({ onNotify }) {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'form'
  const [editingOffer, setEditingOffer] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [fileName, setFileName] = useState('');
  const fileInputRef = useRef(null);

  // Dynamic Categories State & Add Category Modal
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [categorySaving, setCategorySaving] = useState(false);

  // Available Store Products State for "Without Coupon" Product Selector
  const [allProducts, setAllProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [productSearch, setProductSearch] = useState('');

  // Form State (Direct Product / Clearance Offer — no coupons)
  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    offerType: 'without_coupon',
    hasCoupon: false,
    code: '',
    discountType: 'percentage', // 'percentage' | 'flat'
    discountValue: 20,
    minOrderValue: 0,
    badge: 'CLEARANCE SALE',
    image: '',
    validTill: '',
    validUntilDate: '',
    terms: 'Valid on selected clearance sarees while stocks last.',
    category: 'All',
    selectedProducts: [],
    applyToAllInCategory: false,
    order: 1,
    isActive: true,
  });

  const loadOffers = async () => {
    setLoading(true);
    try {
      const res = await api.getOffers({ all: true });
      if (res && res.data) {
        setOffers(res.data);
      }
    } catch (err) {
      console.error('Error fetching offers:', err);
      if (onNotify) onNotify(err.message || 'Failed to fetch offers', 'error');
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const fetched = await api.getCategories();
      if (Array.isArray(fetched) && fetched.length > 0) {
        const unique = Array.from(new Set(['All', ...fetched]));
        setCategories(unique);
      }
    } catch (err) {
      console.warn('Using default categories:', err);
    }
  };

  const loadProducts = async () => {
    if (allProducts.length > 0) return;
    setProductsLoading(true);
    try {
      const res = await api.getProducts();
      const list = Array.isArray(res) ? res : res?.data || [];
      setAllProducts(list);
    } catch (err) {
      console.error('Error loading products for offer selector:', err);
    } finally {
      setProductsLoading(false);
    }
  };

  useEffect(() => {
    loadOffers();
    loadCategories();
    loadProducts();
  }, []);

  const openCreateForm = () => {
    setEditingOffer(null);
    setFileName('');
    setProductSearch('');

    setFormData({
      title: '',
      subtitle: '',
      offerType: 'without_coupon',
      hasCoupon: false,
      code: '',
      discountType: 'percentage',
      discountValue: 15,
      minOrderValue: 0,
      badge: 'CLEARANCE SALE',
      image: '',
      validTill: '',
      validUntilDate: '',
      terms: 'Applicable on selected sarees in this clearance offer.',
      category: 'All',
      selectedProducts: [],
      applyToAllInCategory: false,
      order: (offers.length || 0) + 1,
      isActive: true,
    });
    setViewMode('form');
    loadProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openEditForm = (offer) => {
    setEditingOffer(offer);
    setFileName('');
    setProductSearch('');
    setFormData({
      title: offer.title || '',
      subtitle: offer.subtitle || '',
      offerType: 'without_coupon',
      hasCoupon: false,
      code: offer.code || '',
      discountType: offer.discountType || 'percentage',
      discountValue: offer.discountValue !== undefined ? offer.discountValue : 15,
      minOrderValue: offer.minOrderValue !== undefined ? offer.minOrderValue : 0,
      badge: offer.badge || 'CLEARANCE SALE',
      image: offer.image || '',
      validTill: offer.validTill || '',
      validUntilDate: offer.validUntilDate ? new Date(offer.validUntilDate).toISOString().slice(0, 10) : '',
      terms: offer.terms || '',
      category: offer.category || 'All',
      selectedProducts: Array.isArray(offer.selectedProducts) ? offer.selectedProducts : [],
      applyToAllInCategory: Boolean(offer.applyToAllInCategory),
      order: offer.order !== undefined ? offer.order : 1,
      isActive: offer.isActive !== false,
    });
    setViewMode('form');
    loadProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file (PNG, JPG, WEBP, etc.) from your computer');
      return;
    }

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      setFormData((prev) => ({ ...prev, image: reader.result }));
    };
    reader.readAsDataURL(file);
    if (e.target) e.target.value = '';
  };

  const handleAddNewCategory = async (e) => {
    if (e) e.preventDefault();
    const trimmed = newCategoryName.trim();
    if (!trimmed) {
      alert('Please enter a valid category name');
      return;
    }

    setCategorySaving(true);
    try {
      await api.createCategory({ name: trimmed });
      setCategories((prev) => {
        const next = Array.from(new Set([...prev, trimmed]));
        return next;
      });
      setFormData((prev) => ({ ...prev, category: trimmed }));
      setNewCategoryName('');
      setShowCategoryModal(false);
      if (onNotify) onNotify(`Category "${trimmed}" added successfully!`, 'success');
    } catch (err) {
      console.error('Failed to create category:', err);
      if (onNotify) onNotify(err.message || 'Failed to create category in database', 'error');
    } finally {
      setCategorySaving(false);
    }
  };

  // Toggle individual product selection
  const handleToggleProduct = (productId) => {
    setFormData((prev) => {
      const exists = prev.selectedProducts.includes(productId);
      const updated = exists
        ? prev.selectedProducts.filter((id) => id !== productId)
        : [...prev.selectedProducts, productId];
      return { ...prev, selectedProducts: updated };
    });
  };

  // Select/Deselect all filtered products
  const handleSelectAllFiltered = (filteredList) => {
    const allFilteredIds = filteredList.map((p) => p.id || p._id || p.sku);
    const allSelected = allFilteredIds.every((id) => formData.selectedProducts.includes(id));

    setFormData((prev) => {
      if (allSelected) {
        // Deselect filtered
        return {
          ...prev,
          selectedProducts: prev.selectedProducts.filter((id) => !allFilteredIds.includes(id)),
        };
      } else {
        // Select all filtered
        return {
          ...prev,
          selectedProducts: Array.from(new Set([...prev.selectedProducts, ...allFilteredIds])),
        };
      }
    });
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();

    if (!formData.applyToAllInCategory && formData.selectedProducts.length === 0) {
      alert('Please search by Product Code (SKU) and select at least one product for this offer.');
      return;
    }

    const discountNum = Number(formData.discountValue);
    if (!discountNum || discountNum <= 0 || (formData.discountType === 'percentage' && discountNum >= 100)) {
      alert('Please enter a valid offer discount percentage (1 to 99%).');
      return;
    }

    if (!formData.validUntilDate) {
      alert('Please select a Valid Until date for this offer.');
      return;
    }

    const firstMatchedProduct = allProducts.find((p) => {
      const id = String(p._id || p.id || '').trim();
      const sku = String(p.sku || '').trim();
      return formData.selectedProducts.includes(id) || (sku && formData.selectedProducts.includes(sku));
    });
    const resolvedImage =
      (formData.image && formData.image.trim()) ||
      firstMatchedProduct?.image ||
      'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1200&q=80';

    const resolvedTitle =
      formData.title.trim() ||
      `${discountNum}${formData.discountType === 'percentage' ? '%' : '₹'} Clearance Offer`;

    const endObj = new Date(`${formData.validUntilDate}T23:59:59.999`);
    const formattedValidTill = !Number.isNaN(endObj.getTime())
      ? `Valid until ${endObj.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}`
      : formData.validTill.trim() || 'Limited Period Offer';

    setSaving(true);
    try {
      const cleanCode = editingOffer?.code || 'OFFER-' + Date.now().toString().slice(-6);

      const payload = {
        title: resolvedTitle,
        subtitle: formData.subtitle.trim(),
        offerType: 'without_coupon',
        hasCoupon: false,
        code: cleanCode,
        discountType: formData.discountType,
        discountValue: discountNum,
        minOrderValue: Number(formData.minOrderValue) || 0,
        badge: formData.badge.trim() || 'CLEARANCE SALE',
        image: resolvedImage,
        validTill: formattedValidTill,
        validUntilDate: formData.validUntilDate,
        terms: formData.terms.trim(),
        category: formData.category.trim() || 'All',
        selectedProducts: formData.selectedProducts,
        applyToAllInCategory: Boolean(formData.applyToAllInCategory),
        order: Number(formData.order) || 1,
        isActive: Boolean(formData.isActive),
      };

      if (editingOffer) {
        await api.updateOffer(editingOffer._id || editingOffer.id, payload);
        if (onNotify) onNotify(`Offer "${payload.title}" updated successfully!`, 'success', `${STORE_URL}/offers`);
      } else {
        await api.createOffer(payload);
        if (onNotify) onNotify(`Offer "${payload.title}" published to storefront!`, 'success', `${STORE_URL}/offers`);
      }

      setViewMode('list');
      await loadOffers();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      alert(err.message || 'Failed to save offer');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (offer) => {
    setDeleteTarget(offer);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      await api.deleteOffer(deleteTarget._id || deleteTarget.id);
      if (onNotify) onNotify(`Offer "${deleteTarget.title}" removed`, 'info');
      setDeleteTarget(null);
      await loadOffers();
    } catch (err) {
      if (onNotify) onNotify(err.message || 'Failed to delete offer', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleActive = async (offer) => {
    try {
      const newStatus = !offer.isActive;
      await api.updateOffer(offer._id || offer.id, { isActive: newStatus });
      setOffers((prev) =>
        prev.map((o) => ((o._id || o.id) === (offer._id || offer.id) ? { ...o, isActive: newStatus } : o))
      );
      if (onNotify) onNotify(`Offer "${offer.title}" is now ${newStatus ? 'active' : 'hidden'} on storefront`, 'info');
    } catch (err) {
      alert(err.message || 'Failed to toggle offer status');
    }
  };

  const activeCount = offers.filter((o) => o.isActive).length;

  // Filter products for the "Without Coupon" selector
  const filteredProducts = useMemo(() => {
    return allProducts.filter((p) => {
      const matchesCategory =
        formData.category === 'All' ||
        (p.category || '').toLowerCase() === formData.category.toLowerCase();

      const searchLower = productSearch.toLowerCase().trim();
      const matchesSearch =
        !searchLower ||
        (p.name || '').toLowerCase().includes(searchLower) ||
        (p.sku || '').toLowerCase().includes(searchLower);

      return matchesSearch && (formData.category === 'All' ? true : matchesCategory);
    });
  }, [allProducts, productSearch, formData.category]);

  const {
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    totalPages,
    paginatedItems: paginatedOffers,
  } = usePagination(offers, 10);

  // ═══════════════════════════════════════════════════════════════════════════
  // VIEW 1: ONE-PAGE SETUP FORM (ADD / EDIT OFFER)
  // ═══════════════════════════════════════════════════════════════════════════
  if (viewMode === 'form') {
    const previewDiscountText =
      formData.discountType === 'flat'
        ? `FLAT ₹${Number(formData.discountValue || 0).toLocaleString()} OFF`
        : `${formData.discountValue || 0}% OFF`;

    return (
      <div className="space-y-6 animate-in fade-in duration-200">
        {/* Top Breadcrumb & Action Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1">
          <div>
            <nav className="flex items-center gap-2 text-xs font-semibold text-[#6E5D47] mb-2 uppercase tracking-wider">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className="hover:text-[#8B5E0B] transition-colors flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Offers & Deals</span>
              </button>
              <ChevronRight className="w-3 h-3 text-[#8B5E0B]" />
              <span className="text-[#12100D] font-bold">
                {editingOffer ? 'Edit Offer' : 'Add New Offer'}
              </span>
            </nav>
            <h1 className={`${theme.fonts.display} text-2xl font-semibold text-[#12100D] tracking-tight`}>
              {editingOffer ? `Edit "${editingOffer.title}"` : 'Create Storefront Offer & Promotion'}
            </h1>
            <p className="text-xs text-[#6E5D47] mt-0.5">
              Select existing products from your catalog to put on clearance or festive offer.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={theme.buttons.neutral}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={saving}
              className={theme.buttons.solidGoldLg}
            >
              {saving ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4 stroke-[2.5]" />
                  <span>{editingOffer ? 'Save Changes' : 'Publish Offer'}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Main One-Page Form Card */}
        <form onSubmit={handleSubmit} className={theme.cards.formCard}>
          {/* Section 1: Search & Select Product by Product Code (SKU) */}
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-[#E6D5B8] flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-[#8B5E0B]" />
                <h2 className={theme.typography.formSection}>
                  1. Search &amp; Select Product by Product Code (SKU)
                </h2>
              </div>
              {formData.selectedProducts.length > 0 && (
                <span className={theme.badges.tagGold}>
                  {formData.selectedProducts.length} selected
                </span>
              )}
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-[#8B5E0B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                placeholder="Type Product Code (e.g. CF-SLK-001) to find product..."
                className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#E6D5B8] bg-white text-sm text-[#12100D] focus:outline-none focus:border-[#B87D14]"
              />
            </div>

            {/* Selected Product(s) Summary */}
            {formData.selectedProducts.length > 0 && (
              <div className="space-y-2">
                {allProducts
                  .filter((p) => {
                    const pId = p.id || p._id || p.sku;
                    return formData.selectedProducts.includes(pId);
                  })
                  .map((p) => {
                    const pId = p.id || p._id || p.sku;
                    const displayImg =
                      p.image ||
                      (Array.isArray(p.gallery) && p.gallery[0]) ||
                      (Array.isArray(p.images) && p.images[0]) ||
                      '';
                    const basePrice = Number(p.price || 0);
                    const pct = Number(formData.discountValue || 0);
                    const offerPrice =
                      pct > 0 && pct < 100
                        ? Math.max(1, Math.round(basePrice * (1 - pct / 100)))
                        : basePrice;

                    return (
                      <div
                        key={`sel-${pId}`}
                        className="p-3 rounded-lg border border-[#B87D14] bg-[#FAF7F2] flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-11 h-11 rounded-md overflow-hidden border border-[#E6D5B8] bg-white shrink-0">
                            {displayImg && (
                              <img src={displayImg} alt={p.name} className="w-full h-full object-cover" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-white border border-[#E6D5B8] text-[#8B5E0B]">
                                {p.sku || pId}
                              </span>
                              <p className="text-xs sm:text-sm font-semibold text-[#12100D] truncate">
                                {p.name}
                              </p>
                            </div>
                            <p className="text-[11px] text-[#6E5D47] mt-0.5 tabular-nums">
                              Regular Price: <strong className="text-[#12100D]">₹{basePrice.toLocaleString('en-IN')}</strong>
                              {' '}• Stock: <strong className="text-emerald-700">{p.stockCount ?? 0}</strong>
                              {pct > 0 && pct < 100 && (
                                <>
                                  {' '}• Offer Price: <strong className="text-[#8B5E0B]">₹{offerPrice.toLocaleString('en-IN')}</strong>
                                </>
                              )}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleToggleProduct(pId)}
                          className={theme.buttons.iconSquare}
                          title="Remove selected product"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
              </div>
            )}

            {/* Search Results (only shown while searching) */}
            {productSearch.trim().length > 0 && (
              productsLoading ? (
                <div className="py-6 text-center text-xs text-[#6E5D47] flex items-center justify-center gap-2 border border-[#E6D5B8] rounded-lg">
                  <RefreshCw className="w-4 h-4 animate-spin text-[#8B5E0B]" />
                  <span>Searching products...</span>
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="py-6 text-center text-xs text-[#6E5D47] border border-[#E6D5B8] rounded-lg">
                  No product found for code "{productSearch}".
                </div>
              ) : (
                <div className="max-h-60 overflow-y-auto divide-y divide-[#E6D5B8]/60 border border-[#E6D5B8] rounded-lg bg-white">
                  {filteredProducts.map((p) => {
                    const pId = p.id || p._id || p.sku;
                    const isSelected = formData.selectedProducts.includes(pId);
                    const displayImg =
                      p.image ||
                      (Array.isArray(p.gallery) && p.gallery[0]) ||
                      (Array.isArray(p.images) && p.images[0]) ||
                      '';
                    const basePrice = Number(p.price || 0);

                    return (
                      <div
                        key={pId}
                        onClick={() => {
                          handleToggleProduct(pId);
                          setProductSearch('');
                        }}
                        className={`p-3 flex items-center justify-between gap-3 cursor-pointer transition-colors ${isSelected ? 'bg-[#FAF7F2]' : 'hover:bg-[#FAF7F2]/60'
                          }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-md overflow-hidden border border-[#E6D5B8] bg-[#FAF7F2] shrink-0">
                            {displayImg && (
                              <img src={displayImg} alt={p.name} className="w-full h-full object-cover" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-[#F7F1E5] border border-[#E6D5B8] text-[#8B5E0B]">
                                {p.sku || pId}
                              </span>
                              <p className="text-xs font-semibold text-[#12100D] truncate">
                                {p.name}
                              </p>
                            </div>
                            <span className="text-[11px] text-[#6E5D47]">
                              {p.category || 'General'} • Stock: {p.stockCount ?? 0}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0">
                          <span className="text-xs font-semibold text-[#12100D] tabular-nums">
                            ₹{basePrice.toLocaleString('en-IN')}
                          </span>
                          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-[#F7F1E5] border border-[#E6D5B8] text-[#8B5E0B]">
                            {isSelected ? 'Selected' : 'Select'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )
            )}

            {!productSearch.trim() && formData.selectedProducts.length === 0 && (
              <p className="text-xs text-[#6E5D47] bg-[#FAF7F2] border border-[#E6D5B8] rounded-lg px-4 py-3">
                Search by Product Code (SKU) above and click the product to set its offer discount and valid until date.
              </p>
            )}
          </div>

          {/* Section 2: Offer Discount % & Discounted Price Input & Valid Until Date (Shown ONLY after selecting a product) */}
          {formData.selectedProducts.length > 0 && (() => {
            const firstSelected = allProducts.find((p) => {
              const pId = p.id || p._id || p.sku;
              return formData.selectedProducts.includes(pId);
            });
            const basePrice = Number(firstSelected?.price || 0);
            const pct = Number(formData.discountValue || 0);
            const calculatedOfferPrice =
              basePrice > 0 && pct > 0 && pct < 100
                ? Math.max(1, Math.round(basePrice * (1 - pct / 100)))
                : basePrice;
            const discountSavings = Math.max(0, basePrice - calculatedOfferPrice);

            return (
              <div className="space-y-4 pt-2 animate-in fade-in duration-200">
                <div className={theme.cards.formSectionBar}>
                  <Percent className="w-4 h-4 text-[#8B5E0B]" />
                  <h2 className={theme.typography.formSection}>
                    2. Offer Discount &amp; Valid Until Date
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className={theme.forms.fieldLabel}>
                      Offer Discount (%) <span className="text-[#8B5E0B]">*</span>
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="99"
                      required
                      value={formData.discountValue}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          discountType: 'percentage',
                          discountValue: e.target.value,
                        }))
                      }
                      placeholder="e.g. 20"
                      className={theme.forms.fieldInput}
                    />
                  </div>

                  <div>
                    <label className={theme.forms.fieldLabel}>
                      Offer Price After Discount (₹)
                    </label>
                    <input
                      type="text"
                      readOnly
                      disabled
                      value={basePrice > 0 ? `₹${calculatedOfferPrice.toLocaleString('en-IN')}` : ''}
                      placeholder="Auto-calculated"
                      className={`${theme.forms.fieldInput} bg-[#FAF7F2] font-semibold text-[#8B5E0B] tabular-nums cursor-not-allowed`}
                    />
                    {discountSavings > 0 && (
                      <p className="text-[11px] text-emerald-700 font-medium mt-1 tabular-nums">
                        Customer saves ₹{discountSavings.toLocaleString('en-IN')} ({pct}% OFF)
                      </p>
                    )}
                  </div>

                  <div>
                    <label className={theme.forms.fieldLabel}>
                      Valid Until Date <span className="text-[#8B5E0B]">*</span>
                    </label>
                    <CalendarPicker
                      value={formData.validUntilDate}
                      onChange={(dateStr) => setFormData((p) => ({ ...p, validUntilDate: dateStr }))}
                      placeholder="Select Offer End Date"
                    />
                  </div>

                  <div>
                    <label className={theme.forms.fieldLabel}>
                      Offer Title (Optional)
                    </label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
                      placeholder="e.g. Clearance Sale"
                      className={theme.forms.fieldInput}
                    />
                  </div>
                </div>

                <div className="pt-1">
                  <label
                    className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-3 cursor-pointer transition-colors ${formData.isActive
                        ? 'border-[#B87D14] bg-[#FAF7F2]'
                        : 'border-[#E6D5B8] bg-white hover:border-[#B87D14]/60'
                      }`}
                  >
                    <div>
                      <span className="text-xs font-bold text-[#12100D] uppercase tracking-wider block">
                        Active on Storefront
                      </span>
                      <span className="text-[11px] text-[#6E5D47]">
                        Selected product shows at the discounted offer price until the end date; any remaining stock reverts to regular price automatically.
                      </span>
                    </div>
                    <div className="relative inline-flex items-center shrink-0">
                      <input
                        type="checkbox"
                        checked={formData.isActive}
                        onChange={(e) => setFormData((p) => ({ ...p, isActive: e.target.checked }))}
                        className="sr-only peer"
                      />
                      <div className="w-10 h-5 rounded-full border border-[#D4BC94] bg-[#F5EEDB] peer-checked:bg-[#8B5E0B] peer-checked:border-[#8B5E0B] transition-colors relative after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-3.5 after:h-3.5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5" />
                    </div>
                  </label>
                </div>
              </div>
            );
          })()}

          {/* Form Bottom Action Bar */}
          <div className={theme.cards.formFooterBar}>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={theme.buttons.neutral}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className={theme.buttons.solidGoldLg}
            >
              {saving ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4 stroke-[2.5]" />
                  <span>{editingOffer ? 'Save Changes' : 'Publish Offer'}</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* ── MODAL: ADD NEW CATEGORY ── */}
        {showCategoryModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#4A3E2D]/50 backdrop-blur-sm animate-in fade-in">
            <div className="bg-white rounded-lg border border-[#E6D5B8] w-full max-w-md p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#E6D5B8]">
                <div className="flex items-center gap-2">
                  <FolderPlus className="w-4 h-4 text-[#8B5E0B]" />
                  <h3 className={`${theme.fonts.display} text-base font-bold text-[#12100D]`}>
                    Add New Category
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCategoryModal(false)}
                  className="text-[#6E5D47] hover:text-[#12100D]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleAddNewCategory} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#12100D] mb-1.5 uppercase tracking-wider">
                    Category Name <span className="text-[#8B5E0B]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    autoFocus
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="e.g. Banarasi Georgette, Organza Silk, Pattu"
                    className="w-full px-3.5 py-2.5 rounded-md border border-[#E6D5B8] text-sm text-[#12100D] focus:outline-none focus:border-[#B87D14] focus:ring-1 focus:ring-[#B87D14]"
                  />
                  <p className="text-[11px] text-[#6E5D47] mt-1">
                    This new category will immediately be available across the store and selected for this offer.
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCategoryModal(false)}
                    className="px-4 py-2 rounded-md border border-[#E6D5B8] text-xs font-semibold text-[#4A3E2D] hover:bg-[#FAF7F2]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={categorySaving}
                    className="px-5 py-2 rounded-md bg-gradient-to-r from-[#B87D14] to-[#8B5E0B] hover:bg-[#8B5E0B] text-white text-xs font-semibold uppercase tracking-wider disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
                  >
                    {categorySaving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                    <span>Save Category</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // VIEW 2: MAIN OFFERS CATALOG & LIST
  // ═══════════════════════════════════════════════════════════════════════════
  return (
    <div className="space-y-6">
      {/* Offers Catalog Card */}
      <div className={theme.cards.unified}>
        <div className={theme.cards.headerRow}>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className={theme.typography.pageTitle}>
                Offers & Promotional Deals
              </h1>
              <span className={theme.badges.tagGold}>
                {activeCount} Active / {offers.length} Total
              </span>
            </div>
            <p className={theme.typography.pageSubtitle}>
              Manage product clearance offers and valid-until dates displayed on the storefront Offers page
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateForm}
            className={theme.buttons.solidGoldLg}
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add Offer</span>
          </button>
        </div>

        {loading ? (
          <div className="p-12 text-center text-[#6E5D47] flex flex-col items-center justify-center gap-3">
            <RefreshCw className="w-6 h-6 animate-spin text-[#8B5E0B]" />
            <p className="text-xs font-medium">Loading offers catalog...</p>
          </div>
        ) : (
          <div className={theme.table.wrapper}>
            <div className={theme.table.scroll}>
              <table className={theme.table.cleanTable}>
                <thead>
                  <tr className={theme.table.headRow}>
                    <th className={theme.table.headCellFirst}>Product Code</th>
                    <th className={theme.table.headCell}>Product Name</th>
                    <th className={theme.table.headCell}>Regular Price</th>
                    <th className={theme.table.headCell}>Discount %</th>
                    <th className={theme.table.headCell}>After Discount Price</th>
                    <th className={theme.table.headCell}>Valid Until</th>
                    <th className={theme.table.headCellLast}>Actions</th>
                  </tr>
                </thead>
                <tbody className={theme.table.body}>
                  {paginatedOffers.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 px-6 text-center text-[#6E5D47]">
                        <div className="flex flex-col items-center justify-center gap-2.5">
                          <Tag className="w-8 h-8 text-[#8B5E0B]/40" />
                          <p className="text-sm font-semibold text-[#12100D]">No offers created yet</p>
                          <p className="text-xs text-[#6E5D47]">
                            Click "+ Add Offer" above to search a product by SKU and set its offer discount and valid-until date.
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    paginatedOffers.map((offer, idx) => {
                      const selectedIds = Array.isArray(offer.selectedProducts)
                        ? offer.selectedProducts.map((id) => String(id).trim())
                        : [];
                      const matchedProducts = allProducts.filter((p) => {
                        const pid = String(p._id || '').trim();
                        const altId = String(p.id || '').trim();
                        const sku = String(p.sku || '').trim();
                        return (
                          (pid && selectedIds.includes(pid)) ||
                          (altId && selectedIds.includes(altId)) ||
                          (sku && selectedIds.includes(sku))
                        );
                      });
                      const primaryProduct = matchedProducts[0] || null;
                      const extraCount = Math.max(0, matchedProducts.length - 1);

                      const basePrice = Number(primaryProduct?.price || 0);
                      const pct = Number(offer.discountValue || 0);
                      const afterDiscountPrice =
                        basePrice > 0
                          ? offer.discountType === 'flat'
                            ? Math.max(1, basePrice - pct)
                            : Math.max(1, Math.round(basePrice * (1 - pct / 100)))
                          : 0;

                      const isExpired =
                        Boolean(offer.validUntilDate) &&
                        new Date(offer.validUntilDate) < new Date();

                      const validDateLabel = offer.validUntilDate
                        ? new Date(offer.validUntilDate).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })
                        : offer.validTill || '—';

                      return (
                        <tr key={offer._id || offer.code || idx} className={theme.table.rowHover}>
                          <td className={theme.table.cellFirst}>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#F7F1E5] border border-[#E6D5B8] text-[#8B5E0B]">
                                {primaryProduct?.sku || selectedIds[0] || '—'}
                              </span>
                              {extraCount > 0 && (
                                <span className={theme.badges.pill}>
                                  +{extraCount}
                                </span>
                              )}
                            </div>
                          </td>

                          <td className={theme.table.cell}>
                            <div className="flex items-center gap-3">
                              <img
                                src={primaryProduct?.image || offer.image}
                                alt={primaryProduct?.name || offer.title}
                                className="w-10 h-10 rounded-lg object-cover border border-[#E6D5B8] shrink-0 bg-[#FAF7F2]"
                              />
                              <div className="min-w-0 max-w-xs">
                                <p className="font-display font-semibold text-sm text-[#12100D] truncate">
                                  {primaryProduct?.name || offer.title}
                                </p>
                                {isExpired && (
                                  <span className="text-[10px] font-semibold text-rose-600">
                                    Expired
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>

                          <td className={`${theme.table.cell} text-xs text-[#6E5D47] font-medium tabular-nums`}>
                            {basePrice > 0 ? `₹${basePrice.toLocaleString('en-IN')}` : '—'}
                          </td>

                          <td className={theme.table.cell}>
                            <span className={theme.badges.tagGold}>
                              {offer.discountType === 'flat'
                                ? `₹${pct.toLocaleString('en-IN')} OFF`
                                : `${pct}% OFF`}
                            </span>
                          </td>

                          <td className={`${theme.table.cell} font-bold text-sm text-[#8B5E0B] tabular-nums`}>
                            {afterDiscountPrice > 0
                              ? `₹${afterDiscountPrice.toLocaleString('en-IN')}`
                              : '—'}
                          </td>

                          <td className={`${theme.table.cell} text-xs text-[#4A3E2D] whitespace-nowrap`}>
                            <span className="inline-flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5 text-[#8B5E0B]" />
                              {validDateLabel}
                            </span>
                          </td>

                          <td className={theme.table.cellLast}>
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleToggleActive(offer)}
                                className={
                                  offer.isActive
                                    ? theme.buttons.iconCircleToggleActive
                                    : theme.buttons.iconCircle
                                }
                                title={offer.isActive ? 'Enabled — Click to hide from store' : 'Disabled — Click to publish on store'}
                              >
                                {offer.isActive ? <ToggleRight className="w-3.5 h-3.5" /> : <ToggleLeft className="w-3.5 h-3.5" />}
                              </button>

                              <button
                                type="button"
                                onClick={() => openEditForm(offer)}
                                className={theme.buttons.iconCircle}
                                title="Edit Offer"
                              >
                                <SquarePen className="w-3.5 h-3.5" />
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDelete(offer)}
                                className={theme.buttons.iconCircleDanger}
                                title="Delete Offer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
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
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={offers.length}
        pageSize={pageSize}
        onPageChange={setCurrentPage}
        onPageSizeChange={setPageSize}
      />

      {/* Delete Confirmation Modal */}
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
                  Delete Offer
                </h3>
                <p className="text-xs text-[#6E5D47]">
                  This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="p-5 space-y-3">
              <p className="text-sm font-semibold text-[#12100D]">
                {deleteTarget.title}
              </p>
              <p className="text-xs text-[#4A3E2D] leading-relaxed">
                Are you sure you want to remove this offer? Any remaining product stock will immediately revert to its regular price.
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
                <span>{isDeleting ? 'Deleting...' : 'Delete Offer'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default OffersView;