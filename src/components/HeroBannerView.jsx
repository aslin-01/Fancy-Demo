import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Plus,
  SquarePen,
  Trash2,
  RefreshCw,
  ExternalLink,
  Eye,
  Check,
  X,
  Upload,
  Image as ImageIcon,
  ArrowUp,
  ArrowDown,
  ToggleLeft,
  ToggleRight,
  Tv,
  ArrowLeft,
  ChevronRight,
  AlertTriangle
} from 'lucide-react';
import { api, STORE_URL } from '../services/api';
import { theme } from '../theme';

const PRESET_IMAGES = [
  {
    name: 'Antique Kemp Bridal Set',
    url: 'https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?auto=format&fit=crop&w=1920&q=80',
  },
  {
    name: '1-Gram Gold Kasu Malai',
    url: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1920&q=80',
  },
  {
    name: 'Peacock Kemp Choker',
    url: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1920&q=80',
  },
  {
    name: 'South Indian Jimikki Kammal',
    url: 'https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=1920&q=80',
  },
  {
    name: 'Bridal Waist Belt (Oddiyanam)',
    url: 'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?auto=format&fit=crop&w=1920&q=80',
  },
];

export function HeroBannerView({ onNotify }) {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'form'
  const [editingBanner, setEditingBanner] = useState(null);
  const [modalBanner, setModalBanner] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [imageDims, setImageDims] = useState({});
  const [formImageDims, setFormImageDims] = useState(null);
  const [fileName, setFileName] = useState('');
  const fileInputRef = useRef(null);

  // Form State (Target URL inputs removed as requested)
  const [formData, setFormData] = useState({
    title: '',
    cursive: '',
    tag: '',
    description: '',
    image: '',
    alt: '',
    primaryCtaLabel: 'Shop Now',
    secondaryCtaLabel: 'Explore Silks',
    order: 1,
    isActive: true,
  });

  const loadBanners = async () => {
    setLoading(true);
    try {
      const res = await api.getBanners({ all: true });
      if (res && res.data) {
        setBanners(res.data);
      }
    } catch (err) {
      console.error('Error fetching banners:', err);
      if (onNotify) onNotify(err.message || 'Failed to fetch banners', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBanners();
  }, []);

  const openCreateForm = () => {
    setEditingBanner(null);
    setFileName('');
    setFormData({
      title: '',
      cursive: '1-Gram Gold Covering',
      tag: 'TEMPLE KEMP & BRIDAL',
      description: 'Discover authentic 1-Gram gold covering jewellery, temple kemp sets, Kasu Malais, and antique bridal collections handcrafted with timeless elegance.',
      image: '',
      alt: 'CF Handlooms Handwoven Saree Collection',
      primaryCtaLabel: 'Shop Jewellery',
      secondaryCtaLabel: 'Explore Bridal Sets',
      order: (banners.length || 0) + 1,
      isActive: true,
    });
    setViewMode('form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openEditForm = (banner) => {
    setEditingBanner(banner);
    setFileName('');
    setFormData({
      title: banner.title || '',
      cursive: banner.cursive || '',
      tag: banner.tag || '',
      description: banner.description || '',
      image: banner.image || '',
      alt: banner.alt || '',
      primaryCtaLabel: banner.primaryCta?.label || 'Shop Now',
      secondaryCtaLabel: banner.secondaryCta?.label || 'Explore Silks',
      order: banner.order !== undefined ? banner.order : 1,
      isActive: banner.isActive !== false,
    });
    setViewMode('form');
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

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!formData.title.trim()) {
      alert('Please enter a banner headline/title');
      return;
    }
    if (!formData.image || !formData.image.trim()) {
      alert('Please choose or upload a banner background photo from your desktop');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: formData.title.trim(),
        cursive: formData.cursive.trim(),
        tag: formData.tag.trim(),
        description: formData.description.trim(),
        image: formData.image.trim(),
        alt: formData.alt.trim() || formData.title.trim(),
        primaryCta: {
          label: formData.primaryCtaLabel.trim() || 'Shop Now',
          to: editingBanner?.primaryCta?.to || '/shop',
        },
        secondaryCta: {
          label: formData.secondaryCtaLabel.trim() || 'Explore Silks',
          to: editingBanner?.secondaryCta?.to || '/shop?category=Silk',
        },
        order: Number(formData.order) || 1,
        isActive: Boolean(formData.isActive),
      };

      if (editingBanner) {
        await api.updateBanner(editingBanner._id || editingBanner.id, payload);
        if (onNotify) onNotify(`Banner "${payload.title}" updated successfully!`, 'success', STORE_URL);
      } else {
        await api.createBanner(payload);
        if (onNotify) onNotify(`Banner "${payload.title}" published live to storefront!`, 'success', STORE_URL);
      }

      setViewMode('list');
      await loadBanners();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      alert(err.message || 'Failed to save hero banner');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (banner) => {
    setDeleteTarget(banner);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      await api.deleteBanner(deleteTarget._id || deleteTarget.id);
      if (onNotify) onNotify(`Banner "${deleteTarget.title}" removed`, 'info');
      setDeleteTarget(null);
      await loadBanners();
    } catch (err) {
      if (onNotify) onNotify(err.message || 'Failed to delete banner', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleToggleActive = async (banner) => {
    try {
      const newStatus = !banner.isActive;
      await api.updateBanner(banner._id || banner.id, { isActive: newStatus });
      setBanners((prev) =>
        prev.map((b) => ((b._id || b.id) === (banner._id || banner.id) ? { ...b, isActive: newStatus } : b))
      );
      if (onNotify) onNotify(`Banner "${banner.title}" is now ${newStatus ? 'active' : 'hidden'} on storefront`, 'info');
    } catch (err) {
      alert(err.message || 'Failed to toggle banner status');
    }
  };

  const handleResetDefaults = async () => {
    if (!confirm('Reset hero banners to default CF Handlooms collection slides? Custom slides will be replaced.')) return;
    setLoading(true);
    try {
      await api.resetBanners();
      if (onNotify) onNotify('Hero banners reset to default heritage slides', 'success', STORE_URL);
      await loadBanners();
    } catch (err) {
      alert(err.message || 'Failed to reset banners');
      setLoading(false);
    }
  };

  const handleMoveOrder = async (banner, direction) => {
    const sorted = [...banners].sort((a, b) => (a.order || 0) - (b.order || 0));
    const idx = sorted.findIndex((b) => (b._id || b.id) === (banner._id || banner.id));
    if (idx === -1) return;

    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= sorted.length) return;

    const currentBanner = sorted[idx];
    const targetBanner = sorted[targetIdx];

    const tempOrder = currentBanner.order || idx + 1;
    currentBanner.order = targetBanner.order || targetIdx + 1;
    targetBanner.order = tempOrder;

    try {
      await Promise.all([
        api.updateBanner(currentBanner._id || currentBanner.id, { order: currentBanner.order }),
        api.updateBanner(targetBanner._id || targetBanner.id, { order: targetBanner.order }),
      ]);
      await loadBanners();
    } catch (err) {
      console.error(err);
    }
  };

  const activeCount = banners.filter((b) => b.isActive).length;

  // ═══════════════════════════════════════════════════════════════════════════
  // VIEW 1: ONE-PAGE SETUP FORM (ADD / EDIT SLIDE)
  // ═══════════════════════════════════════════════════════════════════════════
  if (viewMode === 'form') {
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
                <span>Hero Banners</span>
              </button>
              <ChevronRight className="w-3 h-3 text-[#8B5E0B]" />
              <span className="text-[#12100D] font-bold">
                {editingBanner ? 'Edit Hero Slide' : 'Add New Hero Slide'}
              </span>
            </nav>
            <h1 className={theme.typography.pageTitle}>
              {editingBanner ? `Edit "${editingBanner.title}"` : 'Create Hero Advertisement Slide'}
            </h1>
            <p className={theme.typography.pageSubtitle}>
              Configure the storefront hero headline, background image, tag, and call-to-action buttons.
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
                  <span>{editingBanner ? 'Save Changes' : 'Publish Slide'}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Main One Page Form Card */}
        <form onSubmit={handleSubmit} className={theme.cards.formCard}>
          {/* Section 1: Basic Information */}
          <div className="space-y-4">
            <div className={theme.cards.formSectionBar}>
              <Sparkles className="w-4 h-4 text-[#8B5E0B]" />
              <h2 className={theme.typography.formSection}>
                1. Slide Typography & Headlines
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Headline Title */}
              <div>
                <label className={theme.forms.fieldLabel}>
                  Headline Title <span className="text-[#8B5E0B]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
                  placeholder="e.g. Elegance Woven in Every Thread"
                  className={theme.forms.fieldInput}
                />
              </div>

              {/* Cursive Eyebrow */}
              <div>
                <label className={theme.forms.fieldLabel}>
                  Cursive Eyebrow Text
                </label>
                <input
                  type="text"
                  value={formData.cursive}
                  onChange={(e) => setFormData((p) => ({ ...p, cursive: e.target.value }))}
                  placeholder="e.g. Handwoven Heritage"
                  className={theme.forms.fieldInput}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Badge Tag */}
              <div>
                <label className={theme.forms.fieldLabel}>
                  Badge / Tag Label
                </label>
                <input
                  type="text"
                  value={formData.tag}
                  onChange={(e) => setFormData((p) => ({ ...p, tag: e.target.value }))}
                  placeholder="e.g. HANDWOVEN HERITAGE or 50% OFF"
                  className={theme.forms.fieldInput}
                />
              </div>

              {/* Alt Text */}
              <div>
                <label className={theme.forms.fieldLabel}>
                  Image Alt Description
                </label>
                <input
                  type="text"
                  value={formData.alt}
                  onChange={(e) => setFormData((p) => ({ ...p, alt: e.target.value }))}
                  placeholder="e.g. Woman draped in pure maroon Kanchipuram silk"
                  className={theme.forms.fieldInput}
                />
              </div>
            </div>

            {/* Description / Subtitle */}
            <div>
              <label className={theme.forms.fieldLabel}>
                Description / Subtitle
              </label>
              <textarea
                rows={2}
                value={formData.description}
                onChange={(e) => setFormData((p) => ({ ...p, description: e.target.value }))}
                placeholder="Discover authentic 1-Gram gold covering jewellery, temple kemp sets, Kasu Malais, and antique bridal collections..."
                className={theme.forms.fieldTextarea}
              />
            </div>
          </div>

          {/* Section 2: Call-to-Action Buttons */}
          <div className="space-y-4 pt-2">
            <div className={theme.cards.formSectionBar}>
              <Tv className="w-4 h-4 text-[#8B5E0B]" />
              <h2 className={theme.typography.formSection}>
                2. Call-to-Action Buttons
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Primary CTA Button */}
              <div className={`${theme.cards.softTile} !p-4 space-y-2`}>
                <span className="text-xs font-bold text-[#8B5E0B] uppercase tracking-wider block">
                  Primary Button (Gold Filled)
                </span>
                <label className="block text-[11px] text-[#6E5D47] font-semibold uppercase">
                  Button Label
                </label>
                <input
                  type="text"
                  value={formData.primaryCtaLabel}
                  onChange={(e) => setFormData((p) => ({ ...p, primaryCtaLabel: e.target.value }))}
                  placeholder="e.g. Shop Now"
                  className={theme.forms.fieldInput}
                />
              </div>

              {/* Secondary CTA Button */}
              <div className={`${theme.cards.softTile} !p-4 space-y-2`}>
                <span className="text-xs font-bold text-[#4A3E2D] uppercase tracking-wider block">
                  Secondary Button (Outlined)
                </span>
                <label className="block text-[11px] text-[#6E5D47] font-semibold uppercase">
                  Button Label
                </label>
                <input
                  type="text"
                  value={formData.secondaryCtaLabel}
                  onChange={(e) => setFormData((p) => ({ ...p, secondaryCtaLabel: e.target.value }))}
                  placeholder="e.g. Explore Silks"
                  className={theme.forms.fieldInput}
                />
              </div>
            </div>
          </div>

          {/* Section 3: Display Order & Storefront Status */}
          <div className="space-y-4 pt-2">
            <div className={theme.cards.formSectionBar}>
              <Tv className="w-4 h-4 text-[#8B5E0B]" />
              <h2 className={theme.typography.formSection}>
                3. Display Order & Status
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              <div>
                <label className={theme.forms.fieldLabel}>
                  Slide Sequence Number (Order #)
                </label>
                <input
                  type="number"
                  min="1"
                  value={formData.order}
                  onChange={(e) => setFormData((p) => ({ ...p, order: e.target.value }))}
                  className={theme.forms.fieldInput}
                />
              </div>

              <div className="pt-2 sm:pt-6">
                <label
                  className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-3 cursor-pointer transition-colors ${
                    formData.isActive
                      ? 'border-[#B87D14] bg-[#FAF7F2]'
                      : 'border-[#E6D5B8] bg-white hover:border-[#B87D14]/60'
                  }`}
                >
                  <div>
                    <span className="text-xs font-bold text-[#12100D] uppercase tracking-wider block">
                      Active on Storefront
                    </span>
                    <span className="text-[11px] text-[#6E5D47]">
                      Slide will be displayed on the storefront homepage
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
          </div>

          {/* Section 4: Banner Background Photo */}
          <div className="space-y-4 pt-2">
            <div className={theme.cards.formSectionBar}>
              <ImageIcon className="w-4 h-4 text-[#8B5E0B]" />
              <h2 className={theme.typography.formSection}>
                4. Banner Background Photo (Select from Desktop)
              </h2>
            </div>

            <div className="space-y-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp,image/avif"
                onChange={handleImageUpload}
                className="hidden"
                id="hero-desktop-image-input"
              />

              {/* Desktop File Upload Area */}
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                    const fakeEvent = { target: { files: e.dataTransfer.files, value: '' } };
                    handleImageUpload(fakeEvent);
                  }
                }}
                className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all duration-200 flex flex-col items-center justify-center gap-2.5 ${
                  formData.image
                    ? 'border-[#8B5E0B]/60 bg-[#FAF7F2] hover:border-[#8B5E0B]'
                    : 'border-[#E6D5B8] bg-[#FAF7F2]/60 hover:bg-[#FAF7F2] hover:border-[#8B5E0B]'
                }`}
              >
                <div className="w-12 h-12 rounded-full bg-[#FFFFFF] border border-[#E6D5B8] flex items-center justify-center text-[#8B5E0B] shadow-sm">
                  <Upload className="w-6 h-6 stroke-[2]" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#12100D]">
                    {formData.image ? 'Change Photo from Desktop' : 'Choose Photo from Desktop'}
                  </p>
                  <p className="text-xs text-[#6E5D47] mt-0.5">
                    Click to browse files or drag & drop image from your desktop (PNG, JPG, WEBP, AVIF)
                  </p>
                  {fileName && (
                    <span className="inline-block mt-2 text-[11px] font-semibold text-[#8B5E0B] bg-[#FFFFFF] px-2.5 py-0.5 rounded-full border border-[#E6D5B8]">
                      Selected file: {fileName}
                    </span>
                  )}
                </div>
              </div>

              {/* Live Image Preview Banner */}
              {formData.image && (
                <div className="relative h-48 sm:h-56 rounded-lg overflow-hidden border border-[#E6D5B8] bg-[#0C0A07] mt-3">
                  <img
                    src={formData.image}
                    alt="Preview"
                    onLoad={(e) => {
                      const { naturalWidth, naturalHeight } = e.currentTarget;
                      if (naturalWidth && naturalHeight) {
                        setFormImageDims({ width: naturalWidth, height: naturalHeight });
                      }
                    }}
                    className="w-full h-full object-cover object-right sm:object-center md:object-right"
                  />
                  {formImageDims && (
                    <span className="absolute top-3 right-3 z-10 inline-flex items-center gap-1 rounded-full bg-black/65 border border-[#E5A922]/50 px-2.5 py-0.5 text-[10px] font-semibold text-[#F2C94C] backdrop-blur-md tabular-nums">
                      <ImageIcon className="w-3 h-3" />
                      <span>{formImageDims.width} × {formImageDims.height} px</span>
                    </span>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-transparent" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />
                  <div className="absolute inset-0 p-6 flex flex-col justify-end">
                    {formData.tag && (
                      <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#E5A922]/50 bg-[#8B5E0B]/70 px-3 py-0.5 text-[10px] tracking-widest text-white backdrop-blur-md mb-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#E5A922]" />
                        <span>{formData.tag}</span>
                      </div>
                    )}
                    {formData.cursive && (
                      <p className="font-cursive text-[#F2C94C] text-lg mb-0.5">
                        {formData.cursive}
                      </p>
                    )}
                    <h3 className={`${theme.fonts.display} text-lg sm:text-xl font-semibold text-white truncate`}>
                      {formData.title || 'Slide Title Preview'}
                    </h3>
                  </div>
                </div>
              )}
            </div>
          </div>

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
                  <span>{editingBanner ? 'Save Changes' : 'Publish Slide'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // VIEW 2: MAIN SLIDES CATALOG & PREVIEW LIST
  // ═══════════════════════════════════════════════════════════════════════════
  return (
    <div className="space-y-6">
      {/* Banner Slides List Card */}
      <div className={theme.cards.unifiedClipped}>
        <div className={theme.cards.detailHeaderRow}>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className={theme.typography.pageTitle}>
              Hero Slides Catalog
            </h2>
            <span className={theme.badges.pill}>
              {banners.length} Slides
            </span>
            {(() => {
              const firstSlide = banners.find((b) => b.isActive) || banners[0];
              const firstKey = firstSlide ? (firstSlide._id || firstSlide.id || 0) : null;
              const topDims = firstKey !== null ? imageDims[firstKey] : null;
              return (
                <span className={theme.badges.tagGold}>
                  <ImageIcon className="w-3 h-3 mr-1" />
                  {topDims
                    ? `Current: ${topDims.width} × ${topDims.height} px`
                    : 'Recommended: 1920 × 1080 px'}
                </span>
              );
            })()}
          </div>

          <button
            type="button"
            onClick={openCreateForm}
            className={theme.buttons.solidGoldLg}
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add Slide</span>
          </button>
        </div>

        {loading ? (
          <div className="p-12 text-center text-[#6E5D47] flex flex-col items-center justify-center gap-3">
            <RefreshCw className="w-6 h-6 animate-spin text-[#8B5E0B]" />
            <p className="text-xs font-medium">Loading hero banners...</p>
          </div>
        ) : banners.length === 0 ? (
          <div className="p-12 text-center text-[#6E5D47] space-y-3">
            <Tv className="w-10 h-10 text-[#8B5E0B]/40 mx-auto" />
            <p className="text-sm font-semibold text-[#12100D]">No hero banners created yet</p>
            <p className="text-xs text-[#6E5D47] max-w-sm mx-auto">
              Add your first advertisement slide or click "Reset Defaults" to load preset luxury slides.
            </p>
            <button
              onClick={handleResetDefaults}
              className="mt-2 px-4 py-2 rounded-md bg-gradient-to-r from-[#B87D14] to-[#8B5E0B] text-white text-xs font-semibold"
            >
              Load Default Slides
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#E6D5B8]/60">
            {banners.map((b, idx) => {
              const isSelected = modalBanner && (modalBanner._id || modalBanner.id) === (b._id || b.id);
              return (
                <div
                  key={b._id || b.id || idx}
                  className={`p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors ${
                    isSelected ? 'bg-[#FFFFFF]/50' : 'hover:bg-[#FAF7F2]'
                  }`}
                >
                  {/* Left info with thumbnail */}
                  <div className="flex items-start gap-4 flex-1 min-w-0">
                    {/* Order & Reorder arrows */}
                    <div className="flex flex-col items-center justify-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleMoveOrder(b, 'up')}
                        disabled={idx === 0}
                        className="p-1 rounded text-[#6E5D47] hover:text-[#8B5E0B] disabled:opacity-20 cursor-pointer"
                        title="Move slide up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-bold text-[#8B5E0B] w-5 text-center">
                        #{b.order || idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleMoveOrder(b, 'down')}
                        disabled={idx === banners.length - 1}
                        className="p-1 rounded text-[#6E5D47] hover:text-[#8B5E0B] disabled:opacity-20 cursor-pointer"
                        title="Move slide down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Thumbnail */}
                    <div
                      onClick={() => setModalBanner(b)}
                      className="w-24 h-16 sm:w-28 sm:h-20 rounded-md overflow-hidden border border-[#E6D5B8] bg-[#F5EEDB] shrink-0 cursor-pointer relative group"
                      title="Click to preview storefront view"
                    >
                      <img
                        src={b.image}
                        alt={b.title}
                        onLoad={(e) => {
                          const { naturalWidth, naturalHeight } = e.currentTarget;
                          const slideKey = b._id || b.id || idx;
                          if (naturalWidth && naturalHeight) {
                            setImageDims((prev) =>
                              prev[slideKey]?.width === naturalWidth && prev[slideKey]?.height === naturalHeight
                                ? prev
                                : { ...prev, [slideKey]: { width: naturalWidth, height: naturalHeight } }
                            );
                          }
                        }}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <div className="absolute inset-0 bg-[#4A3E2D]/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                        <Eye className="w-4 h-4" />
                      </div>
                    </div>

                    {/* Details */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        {b.tag && (
                          <span className={theme.badges.tagGold}>
                            {b.tag}
                          </span>
                        )}
                        <span
                          className={
                            b.isActive ? theme.badges.activePill : theme.badges.mutedPill
                          }
                        >
                          {b.isActive ? 'Active on Store' : 'Hidden'}
                        </span>
                        {imageDims[b._id || b.id || idx] && (
                          <span className={`${theme.badges.pill} tabular-nums`}>
                            <ImageIcon className="w-3 h-3 text-[#8B5E0B]" />
                            {imageDims[b._id || b.id || idx].width} × {imageDims[b._id || b.id || idx].height} px
                          </span>
                        )}
                      </div>

                      <h3 className={`${theme.typography.cardTitle} truncate`}>
                        {b.title}
                      </h3>

                      {b.cursive && (
                        <p className="text-xs italic text-[#8B5E0B] truncate">
                          "{b.cursive}"
                        </p>
                      )}

                      <p className="text-xs text-[#6E5D47] line-clamp-1 mt-0.5">
                        {b.description || 'No description provided'}
                      </p>

                      <div className="flex items-center gap-3 text-[11px] text-[#6E5D47] mt-1.5 font-medium">
                        <span>Button 1: <strong className="text-[#4A3E2D]">{b.primaryCta?.label || 'Shop Now'}</strong></span>
                        {b.secondaryCta?.label && (
                          <span>| Button 2: <strong className="text-[#4A3E2D]">{b.secondaryCta.label}</strong></span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-end gap-1.5 shrink-0 border-t md:border-t-0 pt-2.5 md:pt-0 border-[#E6D5B8]/50">
                    <button
                      type="button"
                      onClick={() => setModalBanner(b)}
                      className={`${theme.buttons.iconCircle} ${
                        isSelected ? '!border-[#B87D14] !bg-[#FAF7F2] !text-[#8B5E0B]' : ''
                      }`}
                      title="Preview Storefront View"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleActive(b)}
                      className={
                        b.isActive
                          ? theme.buttons.iconCircleToggleActive
                          : theme.buttons.iconCircle
                      }
                      title={b.isActive ? 'Enabled — Click to hide slide from store' : 'Disabled — Click to publish slide on store'}
                    >
                      {b.isActive ? <ToggleRight className="w-3.5 h-3.5" /> : <ToggleLeft className="w-3.5 h-3.5" />}
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditForm(b)}
                      className={theme.buttons.iconCircle}
                      title="Edit Slide"
                    >
                      <SquarePen className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(b)}
                      className={theme.buttons.iconCircleDanger}
                      title="Delete Slide"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Storefront Hero Preview Modal (Full-Width 1:1 User Front Page) ── */}
      {modalBanner && (
        <div
          className="fixed inset-0 z-50 bg-[#12100D]/75 backdrop-blur-[2px] flex items-center justify-center p-0"
          onClick={() => setModalBanner(null)}
        >
          <div
            className="w-full max-w-none border-y border-[#E6D5B8] bg-white overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Slim Modal Header */}
            <div className="px-5 py-3 border-b border-[#E6D5B8] bg-[#FAF7F2] flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className={theme.badges.tagGold}>Storefront View</span>
                <p className="text-xs sm:text-sm font-semibold text-[#12100D] truncate">
                  {modalBanner.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalBanner(null)}
                className={theme.buttons.iconSquare}
                title="Close preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Exact Storefront HeroBanner Section */}
            <section
              className="relative overflow-hidden bg-[#0C0A07] select-none"
              style={{ fontFamily: '"Jost", ui-sans-serif, system-ui, sans-serif' }}
            >
              <div className="relative h-[72vh] min-h-[520px] w-full overflow-hidden">
                <img
                  src={modalBanner.image}
                  alt={modalBanner.alt || modalBanner.title}
                  className="h-full w-full object-cover object-right sm:object-center md:object-right scale-105"
                />

                {/* Storefront Gradient Overlays */}
                <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

                {/* Text & CTAs Content Overlay (Exact max-w-7xl px-6 sm:px-12 Spacing) */}
                <div className="absolute inset-0 flex items-center">
                  <div className="mx-auto w-full max-w-7xl px-6 sm:px-12">
                    <div className="max-w-xl">
                      {modalBanner.tag && (
                        <div className="inline-flex items-center gap-2 rounded-full border border-[#E5A922]/50 bg-[#8B5E0B]/70 px-3.5 py-1 text-xs tracking-widest text-white backdrop-blur-md mb-3 shadow-md">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#E5A922] animate-pulse" />
                          <span>{modalBanner.tag}</span>
                        </div>
                      )}

                      {modalBanner.cursive && (
                        <p
                          className="text-3xl sm:text-4xl text-[#F2C94C]"
                          style={{ fontFamily: '"Great Vibes", cursive' }}
                        >
                          {modalBanner.cursive}
                        </p>
                      )}

                      <h1
                        className="mt-2 text-4xl leading-tight font-semibold text-white sm:text-6xl"
                        style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
                      >
                        {modalBanner.title}
                      </h1>

                      {modalBanner.description && (
                        <p className="mt-4 text-base leading-relaxed text-white/90 sm:text-lg">
                          {modalBanner.description}
                        </p>
                      )}

                      <div className="mt-8 flex flex-wrap gap-4">
                        <span className="inline-flex items-center justify-center gap-2 rounded-md bg-gradient-to-r from-[#B87D14] to-[#8B5E0B] text-white border border-[#E5A922]/30 px-8 py-3.5 text-sm font-medium tracking-[0.08em] uppercase shadow-md">
                          {modalBanner.primaryCta?.label || 'Shop Now'}
                        </span>
                        {modalBanner.secondaryCta?.label && (
                          <span className="inline-flex items-center justify-center gap-2 rounded-md border border-white/60 bg-white/10 backdrop-blur-sm px-8 py-3.5 text-sm font-medium tracking-[0.08em] uppercase text-white">
                            {modalBanner.secondaryCta.label}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Dots Indicator (Exact Storefront Placement) */}
                {banners.length > 1 && (
                  <div className="absolute bottom-10 sm:bottom-12 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
                    {banners.map((slide, dotIdx) => {
                      const isCurrentDot = (slide._id || slide.id) === (modalBanner._id || modalBanner.id);
                      return (
                        <button
                          key={slide._id || slide.id || dotIdx}
                          type="button"
                          onClick={() => setModalBanner(slide)}
                          className={`transition-all duration-300 rounded-full cursor-pointer ${
                            isCurrentDot
                              ? 'w-8 h-2 bg-[#E5A922]'
                              : 'w-2 h-2 bg-white/40 hover:bg-white/70'
                          }`}
                          aria-label={`Preview slide ${dotIdx + 1}`}
                        />
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* ── Delete Slide Confirmation Modal ── */}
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
                  Delete Hero Slide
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
                    alt={deleteTarget.title}
                    className="w-16 h-11 rounded-md object-cover border border-[#E6D5B8] bg-white shrink-0"
                  />
                )}
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#12100D] truncate">
                    {deleteTarget.title}
                  </p>
                  <p className="text-xs text-[#6E5D47] truncate mt-0.5">
                    {deleteTarget.tag || `Slide #${deleteTarget.order || 1}`}
                  </p>
                </div>
              </div>

              <p className="text-xs text-[#4A3E2D] leading-relaxed">
                Are you sure you want to permanently remove this hero banner slide from your storefront?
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
                <span>{isDeleting ? 'Deleting...' : 'Delete Slide'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default HeroBannerView;
