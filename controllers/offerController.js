const Offer = require('../models/Offer');

const DEFAULT_OFFERS = [
  {
    order: 1,
    title: 'Grand Bridal Privilege',
    subtitle: 'Flat 20% off on all antique matte temple bridal combo sets and Kasu Malais.',
    code: 'BRIDAL20',
    discountType: 'percentage',
    discountValue: 20,
    minOrderValue: 3999,
    badge: 'BRIDAL SALE',
    image: 'https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?auto=format&fit=crop&w=1200&q=80',
    validTill: 'Valid until 31 Dec 2026',
    terms: 'Valid on bridal sets and haram orders above ₹3,999. Use code BRIDAL20 at checkout.',
    category: 'Bridal Sets',
    isActive: true,
  },
  {
    order: 2,
    title: 'Royal Haram Instant Savings',
    subtitle: 'Flat ₹500 off on guaranteed 1-Gram gold long chains and Gutapusalu harams.',
    code: 'HARAM500',
    discountType: 'flat',
    discountValue: 500,
    minOrderValue: 2499,
    badge: 'FESTIVE EXCLUSIVE',
    image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1200&q=80',
    validTill: 'Valid until 15 Jan 2027',
    terms: 'Applicable on Harams & Long Chains collection above ₹2,499.',
    category: 'Harams & Long Chains',
    isActive: true,
  },
  {
    order: 3,
    title: 'First Order Welcome Courtesy',
    subtitle: 'Welcome to Madha Fancy Erode. Take 10% off your entire first jewellery purchase.',
    code: 'WELCOME10',
    discountType: 'percentage',
    discountValue: 10,
    minOrderValue: 999,
    badge: 'NEW ARRIVAL',
    image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1200&q=80',
    validTill: 'Ongoing for New Customers',
    terms: 'Valid on first purchase per customer. Applicable across all jewellery collections.',
    category: 'All',
    isActive: true,
  },
  {
    order: 4,
    title: 'Bangles & Jhumkas Combo Fest',
    subtitle: 'Flat 15% discount on daily wear micro gold bangles and temple jimikki earrings.',
    code: 'FANCY15',
    discountType: 'percentage',
    discountValue: 15,
    minOrderValue: 1499,
    badge: 'WEEKEND SPECIAL',
    image: 'https://images.unsplash.com/photo-1629224316810-9d8805b95e76?auto=format&fit=crop&w=1200&q=80',
    validTill: 'Valid for Limited Time',
    terms: 'Valid on bangles, kadas, and earrings purchases above ₹1,499.',
    category: 'Cotton',
    isActive: true,
  },
];

// @desc    Get all offers (Public or Admin)
// @route   GET /api/offers
// @access  Public
const getOffers = async (req, res) => {
  try {
    const { all, category } = req.query;
    let query = {};

    if (all !== 'true') {
      query.isActive = true;
    }

    if (category && category !== 'All') {
      query.category = { $regex: new RegExp(`^${category}$`, 'i') };
    }

    let offers = await Offer.find(query).sort({ order: 1, createdAt: -1 });

    // Auto-seed defaults if collection is empty
    if (offers.length === 0 && (!category || category === 'All')) {
      const count = await Offer.countDocuments();
      if (count === 0) {
        await Offer.insertMany(DEFAULT_OFFERS);
        offers = await Offer.find(query).sort({ order: 1, createdAt: -1 });
      }
    }

    res.json({
      success: true,
      count: offers.length,
      data: offers,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single offer by ID or code
// @route   GET /api/offers/:idOrCode
// @access  Public
const getOfferByIdOrCode = async (req, res) => {
  try {
    const { idOrCode } = req.params;
    let offer = null;

    if (idOrCode.match(/^[0-9a-fA-F]{24}$/)) {
      offer = await Offer.findById(idOrCode);
    }

    if (!offer) {
      offer = await Offer.findOne({ code: idOrCode.toUpperCase().trim() });
    }

    if (!offer) {
      return res.status(404).json({ success: false, message: 'Offer coupon not found or expired' });
    }

    res.json({ success: true, data: offer });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create new offer (Admin)
// @route   POST /api/offers
// @access  Public (or Admin)
const createOffer = async (req, res) => {
  try {
    const {
      title,
      subtitle,
      offerType,
      hasCoupon,
      code,
      discountType,
      discountValue,
      minOrderValue,
      maxDiscount,
      badge,
      image,
      validTill,
      terms,
      category,
      selectedProducts,
      applyToAllInCategory,
      order,
      isActive,
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: 'Offer title is required' });
    }

    const isWithCoupon = offerType !== 'without_coupon' && hasCoupon !== false;

    let cleanCode = '';
    if (isWithCoupon) {
      if (!code || !code.trim()) {
        return res.status(400).json({ success: false, message: 'Coupon code is required for coupon offers' });
      }
      cleanCode = code.trim().toUpperCase();
      const existing = await Offer.findOne({ code: cleanCode });
      if (existing) {
        return res.status(400).json({ success: false, message: `An offer with coupon code "${cleanCode}" already exists` });
      }
    } else {
      cleanCode = code && code.trim() ? code.trim().toUpperCase() : ('DIRECT-' + Date.now().toString().slice(-6));
    }

    if (discountValue === undefined || discountValue === null || Number(discountValue) <= 0) {
      return res.status(400).json({ success: false, message: 'Valid discount value is required' });
    }

    const offer = await Offer.create({
      title: title.trim(),
      subtitle: subtitle ? subtitle.trim() : '',
      offerType: isWithCoupon ? 'with_coupon' : 'without_coupon',
      hasCoupon: isWithCoupon,
      code: cleanCode,
      discountType: discountType || 'percentage',
      discountValue: Number(discountValue),
      minOrderValue: Number(minOrderValue) || 0,
      maxDiscount: maxDiscount ? Number(maxDiscount) : null,
      badge: badge ? badge.trim() : (isWithCoupon ? 'COUPON DEAL' : 'DIRECT SALE'),
      image: image || 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1200&q=80',
      validTill: validTill ? validTill.trim() : 'Limited Period Offer',
      terms: terms ? terms.trim() : '',
      category: category ? category.trim() : 'All',
      selectedProducts: Array.isArray(selectedProducts) ? selectedProducts : [],
      applyToAllInCategory: Boolean(applyToAllInCategory),
      order: order !== undefined ? Number(order) : 1,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
    });

    res.status(201).json({
      success: true,
      data: offer,
      message: 'Offer created successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update offer (Admin)
// @route   PUT /api/offers/:id
// @access  Public (or Admin)
const updateOffer = async (req, res) => {
  try {
    const offerId = req.params.id || req.params.idOrCode;
    let offer = null;
    if (offerId && offerId.match(/^[0-9a-fA-F]{24}$/)) {
      offer = await Offer.findById(offerId);
    }
    if (!offer && offerId) {
      offer = await Offer.findOne({ code: offerId.toUpperCase().trim() });
    }
    if (!offer) {
      return res.status(404).json({ success: false, message: 'Offer not found' });
    }

    const offerType = req.body.offerType !== undefined ? req.body.offerType : offer.offerType;
    const hasCoupon = req.body.hasCoupon !== undefined ? req.body.hasCoupon : offer.hasCoupon;
    const isWithCoupon = offerType !== 'without_coupon' && hasCoupon !== false;

    if (req.body.code && isWithCoupon) {
      req.body.code = req.body.code.trim().toUpperCase();
      const existing = await Offer.findOne({ code: req.body.code, _id: { $ne: offer._id } });
      if (existing) {
        return res.status(400).json({ success: false, message: `Coupon code "${req.body.code}" is already in use by another offer` });
      }
    } else if (!isWithCoupon && !req.body.code && !offer.code) {
      req.body.code = 'DIRECT-' + Date.now().toString().slice(-6);
    }

    if (req.body.discountValue !== undefined) {
      req.body.discountValue = Number(req.body.discountValue);
    }
    if (req.body.minOrderValue !== undefined) {
      req.body.minOrderValue = Number(req.body.minOrderValue);
    }

    const updated = await Offer.findByIdAndUpdate(offer._id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({
      success: true,
      data: updated,
      message: 'Offer updated successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete offer (Admin)
// @route   DELETE /api/offers/:id
// @access  Public (or Admin)
const deleteOffer = async (req, res) => {
  try {
    const offerId = req.params.id || req.params.idOrCode;
    let offer = null;
    if (offerId && offerId.match(/^[0-9a-fA-F]{24}$/)) {
      offer = await Offer.findById(offerId);
    }
    if (!offer && offerId) {
      offer = await Offer.findOne({ code: offerId.toUpperCase().trim() });
    }
    if (!offer) {
      return res.status(404).json({ success: false, message: 'Offer not found' });
    }

    await Offer.findByIdAndDelete(offer._id);

    res.json({
      success: true,
      message: 'Offer removed successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Reset offers to default heritage offers
// @route   POST /api/offers/reset
// @access  Public (or Admin)
const resetOffers = async (req, res) => {
  try {
    await Offer.deleteMany({});
    const created = await Offer.insertMany(DEFAULT_OFFERS);
    res.json({
      success: true,
      count: created.length,
      data: created,
      message: 'Offers reset to default heritage deals',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getOffers,
  getOfferByIdOrCode,
  createOffer,
  updateOffer,
  deleteOffer,
  resetOffers,
};
