const HeroBanner = require('../models/HeroBanner');

const DEFAULT_SLIDES = [
  {
    order: 1,
    tag: '1-GRAM GOLD COVERING',
    cursive: 'CF Handlooms Heritage',
    title: 'Grand Temple Kemp Bridal Sets',
    description:
      'Immerse in royal South Indian artistry with authentic 1-Gram gold covering jewellery, handcrafted Lakshmi carvings, and glowing ruby kemp stones from Erode Fort.',
    image: 'https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?auto=format&fit=crop&w=1920&q=80',
    alt: 'Grand antique matte temple kemp bridal combo set',
    primaryCta: { label: 'Shop Bridal Sets', to: '/shop?category=Bridal%20Sets' },
    secondaryCta: { label: 'Explore Harams', to: '/shop?category=Harams%20%26%20Long%20Chains' },
    isActive: true,
  },
  {
    order: 2,
    tag: 'TRADITIONAL HARAMS',
    cursive: 'Temple & Festive Traditions',
    title: 'Authentic 1-Gram Gold Kasu Malai',
    description:
      'Classic South Indian coin chains embossed with Goddess Lakshmi motifs and guaranteed micro-plated gold luster for lifetime celebrations.',
    image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1920&q=80',
    alt: 'Traditional 1-Gram gold Kasu Malai necklace',
    primaryCta: { label: 'Shop Harams', to: '/shop?category=Harams%20%26%20Long%20Chains' },
    secondaryCta: { label: 'View All Jewellery', to: '/shop' },
    isActive: true,
  },
  {
    order: 3,
    tag: 'CHOKERS & BANGLES',
    cursive: 'Antique Matte Splendour',
    title: 'Peacock Kemp Chokers & Screw Kadas',
    description:
      'Luminous antique matte chokers paired with daily-wear micro-plated bangles and South Indian screw-lock wedding kadas.',
    image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1920&q=80',
    alt: 'Peacock kemp stone choker set with matching earrings',
    primaryCta: { label: 'Explore Chokers', to: '/shop?category=Necklaces%20%26%20Chokers' },
    secondaryCta: { label: 'Shop Bangles', to: '/shop?category=Bangles%20%26%20Kadas' },
    isActive: true,
  },
  {
    order: 4,
    tag: 'ROYAL BRIDAL ACCESSORIES',
    cursive: 'Muhurtham Grandeur',
    title: 'Carved Oddiyanam & Jadabillai Sets',
    description:
      'Magnificent peacock carved waist belts (Oddiyanam) and 9-piece floral Jadabillai sets designed for unforgettable classical brides.',
    image: 'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?auto=format&fit=crop&w=1920&q=80',
    alt: 'Grand antique peacock carved bridal oddiyanam waist belt',
    primaryCta: { label: 'Shop Accessories', to: '/shop?category=Hip%20Belts%20%26%20Hair%20Ornaments' },
    secondaryCta: { label: 'Latest Offers', to: '/offers' },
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
