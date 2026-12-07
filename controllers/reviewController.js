const mongoose = require('mongoose');
const Review = require('../models/Review');
const Product = require('../models/Product');

/**
 * Resolve a Product document from Mongo _id or SKU.
 */
async function findProductByIdentifier(identifier) {
  const raw = String(identifier || '').trim();
  if (!raw) return null;

  if (mongoose.Types.ObjectId.isValid(raw)) {
    const byId = await Product.findById(raw).select('_id name sku image category');
    if (byId) return byId;
  }

  return Product.findOne({ sku: raw.toUpperCase() }).select('_id name sku image category');
}

/**
 * Recalculate average rating and posted review count for a product from Posted reviews.
 */
async function syncProductRatingStats(productId) {
  if (!productId || !mongoose.Types.ObjectId.isValid(productId)) return { averageRating: 0, totalReviews: 0 };

  const agg = await Review.aggregate([
    { $match: { productId: new mongoose.Types.ObjectId(productId), status: 'Posted' } },
    {
      $group: {
        _id: '$productId',
        totalReviews: { $sum: 1 },
        averageRating: { $avg: '$rating' },
      },
    },
  ]);

  const totalReviews = agg[0]?.totalReviews || 0;
  const averageRating = totalReviews > 0 ? Math.round((agg[0].averageRating || 0) * 10) / 10 : 0;

  const updateFields = { reviews: totalReviews };
  if (totalReviews > 0) {
    updateFields.rating = averageRating;
  }

  await Product.findByIdAndUpdate(productId, updateFields);
  return { averageRating, totalReviews };
}

// @desc    Get Posted (approved) reviews for a product
// @route   GET /api/reviews/product/:productId
// @access  Public (optional customer token returns myPendingCount)
const getProductReviews = async (req, res) => {
  try {
    const product = await findProductByIdentifier(req.params.productId);
    if (!product) {
      return res.json({
        success: true,
        data: [],
        stats: { averageRating: 0, totalReviews: 0 },
        myPendingCount: 0,
      });
    }

    const posted = await Review.find({
      productId: product._id,
      status: 'Posted',
    })
      .sort({ createdAt: -1 })
      .select('customerName rating title comment createdAt reviewedAt status');

    const totalReviews = posted.length;
    const averageRating =
      totalReviews > 0
        ? Math.round((posted.reduce((sum, r) => sum + Number(r.rating || 0), 0) / totalReviews) * 10) / 10
        : 0;

    let myPendingCount = 0;
    if (req.customer?._id) {
      myPendingCount = await Review.countDocuments({
        productId: product._id,
        customerId: req.customer._id,
        status: 'Pending',
      });
    }

    res.json({
      success: true,
      data: posted,
      stats: { averageRating, totalReviews },
      myPendingCount,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to load product reviews',
      error: error.message,
    });
  }
};

// @desc    Submit a customer review (saved as Pending until Admin clicks Post)
// @route   POST /api/reviews
// @access  Customer (customerProtect)
const submitProductReview = async (req, res) => {
  try {
    const { productId, rating, title, comment } = req.body || {};

    const product = await findProductByIdentifier(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found.',
      });
    }

    const numericRating = Number(rating);
    if (!Number.isFinite(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Please select a rating between 1 and 5 stars.',
      });
    }

    const cleanComment = String(comment || '').trim();
    if (cleanComment.length < 5) {
      return res.status(400).json({
        success: false,
        message: 'Please write at least 5 characters in your review.',
      });
    }

    const customerName =
      String(req.customer?.name || '').trim() ||
      String(req.customer?.email || '').split('@')[0] ||
      'Customer';

    const review = await Review.create({
      productId: product._id,
      productSku: product.sku || '',
      productName: product.name || '',
      productImage:
        product.image && String(product.image).startsWith('http')
          ? product.image
          : `/api/products/${product._id}/image`,
      customerId: req.customer._id,
      customerName,
      customerEmail: req.customer.email,
      rating: Math.round(numericRating),
      title: String(title || '').trim(),
      comment: cleanComment,
      status: 'Pending',
    });

    res.status(201).json({
      success: true,
      message: 'Thank you! Your review has been submitted.',
      data: review,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to submit review',
      error: error.message,
    });
  }
};

// @desc    Get all customer reviews for Admin moderation
// @route   GET /api/reviews/admin
// @access  Admin
const getAdminReviews = async (req, res) => {
  try {
    const { status, search } = req.query || {};
    const filter = {};

    if (status && ['Pending', 'Posted', 'Rejected'].includes(status)) {
      filter.status = status;
    }

    if (search && String(search).trim()) {
      const rx = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { productName: rx },
        { productSku: rx },
        { customerName: rx },
        { customerEmail: rx },
        { title: rx },
        { comment: rx },
      ];
    }

    const [reviews, pendingCount, postedCount, rejectedCount] = await Promise.all([
      Review.find(filter)
        .populate('productId', 'name sku category price')
        .sort({ createdAt: -1 }),
      Review.countDocuments({ status: 'Pending' }),
      Review.countDocuments({ status: 'Posted' }),
      Review.countDocuments({ status: 'Rejected' }),
    ]);

    res.json({
      success: true,
      data: reviews,
      counts: {
        all: pendingCount + postedCount + rejectedCount,
        pending: pendingCount,
        posted: postedCount,
        rejected: rejectedCount,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to load reviews for moderation',
      error: error.message,
    });
  }
};

// @desc    Post (approve) or Reject a customer review
// @route   PUT /api/reviews/:id/status
// @access  Admin
const updateReviewStatus = async (req, res) => {
  try {
    const { status, adminNote = '' } = req.body || {};
    if (!['Pending', 'Posted', 'Rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be Pending, Posted, or Rejected.',
      });
    }

    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found.',
      });
    }

    review.status = status;
    review.adminNote = String(adminNote || '').trim();
    review.reviewedAt = status === 'Pending' ? null : new Date();
    await review.save();

    const stats = await syncProductRatingStats(review.productId);

    const populated = await Review.findById(review._id).populate(
      'productId',
      'name sku category price'
    );

    res.json({
      success: true,
      message:
        status === 'Posted'
          ? 'Review posted to product page.'
          : status === 'Rejected'
          ? 'Review rejected and hidden from storefront.'
          : 'Review moved back to Pending.',
      data: populated,
      stats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update review status',
      error: error.message,
    });
  }
};

// @desc    Delete a review
// @route   DELETE /api/reviews/:id
// @access  Admin
const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found.',
      });
    }

    const prodId = review.productId;
    review.status = 'Rejected';
    review.reviewedAt = new Date();
    await review.save();
    const stats = await syncProductRatingStats(prodId);

    res.json({
      success: true,
      message: 'Review removed from customer page.',
      data: review,
      stats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete review',
      error: error.message,
    });
  }
};

module.exports = {
  getProductReviews,
  submitProductReview,
  getAdminReviews,
  updateReviewStatus,
  deleteReview,
};
