const HeroBanner = require('../models/HeroBanner');

const DEFAULT_SLIDES = [
  {
    order: 1,
    tag: 'OUR HERITAGE • OUR PRIDE',
    cursive: 'CF Handlooms @Arumanai',
    title: 'Luxury Soft Silk & Handloom Sarees',
    description:
      'Authentic Arumanai handloom & powerloom sarees curated for Retail, Wholesale, and Import & Export — delivered to your doorstep in 5 days.',
    image: '/banners/saree-banner-1.jpg',
    alt: 'Stacked and draped deep maroon, emerald green, and royal indigo silk sarees with antique gold zari borders',
    primaryCta: { label: 'Shop All Sarees', to: '/shop' },
    secondaryCta: { label: 'Luxury Soft Silk', to: '/shop?category=Luxury%20Soft%20Silk' },
    isActive: true,
  },
  {
    order: 2,
    tag: 'FLORAL & HANDLOOM COTTON — ₹880+',
    cursive: 'Breathable Artisan Weaves',
    title: 'Ivory Floral Organza & Arumanai Cotton',
    description:
      'Lightweight botanical floral tissue-organza sarees and classic kasavu border handloom cottons woven for effortless everyday elegance.',
    image: '/banners/saree-banner-2.jpg',
    alt: 'Ivory floral handloom cotton and tissue organza sarees draped over a traditional wooden handloom frame',
    primaryCta: { label: 'Shop Floral & Organza', to: '/shop?category=Floral%20%26%20Organza' },
    secondaryCta: { label: 'Handloom Cotton', to: '/shop?category=Handloom%20Cotton' },
    isActive: true,
  },
  {
    order: 3,
    tag: 'WHOLESALE, RETAIL & IMPORT / EXPORT',
    cursive: 'Direct Weaver Pricing',
    title: 'Temple Silk, Powerloom & Boutique Bundles',
    description:
      'From single festive sarees to curated wholesale packs and international export consignments — guaranteed 5-day delivery across India.',
    image: '/banners/saree-banner-3.jpg',
    alt: 'Mustard gold temple silk saree beside bundled wholesale silk saree packs on showroom tables',
    primaryCta: { label: 'Wholesale Packs', to: '/shop?category=Wholesale%20Packs' },
    secondaryCta: { label: 'Kanchipuram Silk', to: '/shop?category=Kanchipuram%20Silk' },
    isActive: true,
  },
];

// @desc    Get all hero / advertisement banners
// @route   GET /api/banners
// @access  Public
const getBanners = async (req, res) => {
  try {
    const { all } = req.query;
    let query = {};
    if (all !== 'true') {
      query.isActive = true;
    }

    let banners = await HeroBanner.find(query).sort({ order: 1, createdAt: 1 });

    // Auto-seed default banners if collection is completely empty
    if (banners.length === 0) {
      const count = await HeroBanner.countDocuments();
      if (count === 0) {
        await HeroBanner.insertMany(DEFAULT_SLIDES);
        banners = await HeroBanner.find(query).sort({ order: 1, createdAt: 1 });
      }
    }

    res.json({
      success: true,
      count: banners.length,
      data: banners,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single banner by ID
// @route   GET /api/banners/:id
// @access  Public
const getBannerById = async (req, res) => {
  try {
    const banner = await HeroBanner.findById(req.params.id);
    if (!banner) {
      return res.status(404).json({ success: false, message: 'Banner not found' });
    }
    res.json({ success: true, data: banner });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new hero banner slide
// @route   POST /api/banners
// @access  Public (or Admin)
const createBanner = async (req, res) => {
  try {
    const {
      tag,
      cursive,
      title,
      description,
      image,
      alt,
      primaryCta,
      secondaryCta,
      order,
      isActive,
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: 'Banner title/headline is required' });
    }
    if (!image || !image.trim()) {
      return res.status(400).json({ success: false, message: 'Banner image is required' });
    }

    const banner = await HeroBanner.create({
      tag: tag || 'HANDWOVEN HERITAGE',
      cursive: cursive || '',
      title: title.trim(),
      description: description || '',
      image,
      alt: alt || title.trim(),
      primaryCta: primaryCta || { label: 'Shop Now', to: '/shop' },
      secondaryCta: secondaryCta || { label: 'Explore Silks', to: '/shop?category=Silk' },
      order: order !== undefined ? Number(order) : 1,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });

    res.status(201).json({
      success: true,
      data: banner,
      message: 'Banner created successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update hero banner slide
// @route   PUT /api/banners/:id
// @access  Public (or Admin)
const updateBanner = async (req, res) => {
  try {
    const banner = await HeroBanner.findById(req.params.id);
    if (!banner) {
      return res.status(404).json({ success: false, message: 'Banner not found' });
    }

    const updated = await HeroBanner.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({
      success: true,
      data: updated,
      message: 'Banner updated successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete hero banner slide
// @route   DELETE /api/banners/:id
// @access  Public (or Admin)
const deleteBanner = async (req, res) => {
  try {
    const banner = await HeroBanner.findById(req.params.id);
    if (!banner) {
      return res.status(404).json({ success: false, message: 'Banner not found' });
    }

    await HeroBanner.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Banner removed successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Reset banners to default heritage slides
// @route   POST /api/banners/reset
// @access  Public (or Admin)
const resetBanners = async (req, res) => {
  try {
    await HeroBanner.deleteMany({});
    const created = await HeroBanner.insertMany(DEFAULT_SLIDES);
    res.json({
      success: true,
      count: created.length,
      data: created,
      message: 'Hero banners reset to default heritage collection slides',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getBanners,
  getBannerById,
  createBanner,
  updateBanner,
  deleteBanner,
  resetBanners,
};
