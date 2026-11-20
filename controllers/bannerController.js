const HeroBanner = require('../models/HeroBanner');

const DEFAULT_SLIDES = [
  {
    order: 1,
    tag: 'HANDWOVEN HERITAGE',
    cursive: 'Handwoven Heritage',
    title: 'Elegance Woven in Every Thread',
    description:
      'Discover heirloom sarees from India\'s finest weaving clusters — silks, cottons, and bridal treasures crafted by master artisans.',
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1920&q=80',
    alt: 'Woman draped in a maroon Kanchipuram silk saree with gold zari',
    primaryCta: { label: 'Shop Now', to: '/shop' },
    secondaryCta: { label: 'Explore Silks', to: '/shop?category=Silk' },
    isActive: true,
  },
  {
    order: 2,
    tag: 'BRIDAL COUTURE',
    cursive: 'Royal Wedding Collection',
    title: 'Timeless Bridal Opulence & Pure Zari',
    description:
      'Opulent Kanchipuram and Banarasi drapes woven with pure gold and silver zari brocade for life\'s most unforgettable moments.',
    image: 'https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=1920&q=80',
    alt: 'Royal bridal saree draped in pure gold brocade',
    primaryCta: { label: 'Bridal Collection', to: '/shop?category=Wedding' },
    secondaryCta: { label: 'Heirloom Silks', to: '/shop?category=Silk' },
    isActive: true,
  },
  {
    order: 3,
    tag: 'FESTIVE SPLENDOUR',
    cursive: 'Celebrations & Splendour',
    title: 'Festive Drapes with Golden Luster',
    description:
      'Luminous Banarasi georgettes, royal tissue silks, and diaphanous weaves designed to radiate timeless celebratory charm.',
    image: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=1920&q=80',
    alt: 'Festive celebration saree with golden floral motifs',
    primaryCta: { label: 'Shop Festive', to: '/shop?occasion=Festive' },
    secondaryCta: { label: 'New Arrivals', to: '/shop?sort=newest' },
    isActive: true,
  },
  {
    order: 4,
    tag: 'ARTISANAL PURITY',
    cursive: 'Pure Mulberry Silks',
    title: 'Six Yards of Majestic Indian Grace',
    description:
      'Centuries of weaving mastery passed down through generations of master weavers, brought directly to your cherished wardrobe.',
    image: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1920&q=80',
    alt: 'Authentic mulberry silk saree with temple border',
    primaryCta: { label: 'Explore Collection', to: '/shop' },
    secondaryCta: { label: 'Best Sellers', to: '/shop' },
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
