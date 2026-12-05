const Offer = require('../models/Offer');

// @desc    Get all offers (Public or Admin)
// @route   GET /api/offers
// @access  Public
const getOffers = async (req, res) => {
  try {
    const { all, category } = req.query;
    let query = {};

    if (all !== 'true') {
      query.isActive = true;
      query.$or = [
        { validUntilDate: null },
        { validUntilDate: { $exists: false } },
        { validUntilDate: { $gte: new Date() } },
      ];
    }

    if (category && category !== 'All') {
      query.category = { $regex: new RegExp(`^${category}$`, 'i') };
    }

    const offers = await Offer.find(query).sort({ order: 1, createdAt: -1 });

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
      validUntilDate,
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

    const cleanCode =
      code && code.trim()
        ? code.trim().toUpperCase()
        : 'OFFER-' + Date.now().toString().slice(-6);

    if (discountValue === undefined || discountValue === null || Number(discountValue) <= 0) {
      return res.status(400).json({ success: false, message: 'Valid discount value is required' });
    }

    let parsedValidUntilDate = null;
    let formattedValidTill = validTill ? validTill.trim() : 'Limited Period Offer';
    if (validUntilDate) {
      const d = /^\d{4}-\d{2}-\d{2}$/.test(String(validUntilDate).trim())
        ? new Date(`${String(validUntilDate).trim()}T23:59:59.999`)
        : new Date(validUntilDate);
      if (!Number.isNaN(d.getTime())) {
        parsedValidUntilDate = d;
        if (!validTill) {
          formattedValidTill = `Valid until ${d.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
          })}`;
        }
      }
    }

    const offer = await Offer.create({
      title: title.trim(),
      subtitle: subtitle ? subtitle.trim() : '',
      offerType: 'without_coupon',
      hasCoupon: false,
      code: cleanCode,
      discountType: discountType || 'percentage',
      discountValue: Number(discountValue),
      minOrderValue: Number(minOrderValue) || 0,
      maxDiscount: maxDiscount ? Number(maxDiscount) : null,
      badge: badge ? badge.trim() : 'CLEARANCE SALE',
      image: image || 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1200&q=80',
      validTill: formattedValidTill,
      validUntilDate: parsedValidUntilDate,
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

    req.body.offerType = 'without_coupon';
    req.body.hasCoupon = false;
    if (!req.body.code && !offer.code) {
      req.body.code = 'OFFER-' + Date.now().toString().slice(-6);
    }

    if (req.body.discountValue !== undefined) {
      req.body.discountValue = Number(req.body.discountValue);
    }
    if (req.body.minOrderValue !== undefined) {
      req.body.minOrderValue = Number(req.body.minOrderValue);
    }

    if (req.body.validUntilDate !== undefined) {
      if (!req.body.validUntilDate) {
        req.body.validUntilDate = null;
      } else {
        const d = /^\d{4}-\d{2}-\d{2}$/.test(String(req.body.validUntilDate).trim())
          ? new Date(`${String(req.body.validUntilDate).trim()}T23:59:59.999`)
          : new Date(req.body.validUntilDate);
        if (!Number.isNaN(d.getTime())) {
          req.body.validUntilDate = d;
          if (!req.body.validTill) {
            req.body.validTill = `Valid until ${d.toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })}`;
          }
        }
      }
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
    res.json({
      success: true,
      count: 0,
      data: [],
      message: 'All offers cleared',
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
