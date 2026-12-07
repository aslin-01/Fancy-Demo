const fs = require('fs');
const path = require('path');
const Product = require('../models/Product');

const BASE_MODEL_PATH = path.join(__dirname, '..', 'assets', 'doll-base.jpg');

async function resolveImageAsInlinePart(imageSource) {
  const src = String(imageSource || '').trim();
  if (!src) return null;

  const dataMatch = src.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (dataMatch) {
    return {
      inlineData: {
        mimeType: dataMatch[1],
        data: dataMatch[2],
      },
    };
  }

  if (/^https?:\/\//i.test(src)) {
    const res = await fetch(src);
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') || 'image/jpeg';
    const buf = Buffer.from(await res.arrayBuffer());
    return {
      inlineData: {
        mimeType: contentType.split(';')[0],
        data: buf.toString('base64'),
      },
    };
  }

  return null;
}

async function generateAiDrapeDataUrl(sareeImage, productName = 'CF Handlooms saree') {
  const apiKey = String(process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    const err = new Error(
      'GEMINI_API_KEY is not configured in Backend .env (AI image generation requires a paid Google AI Studio billing account), or upload a draped model photo manually for free.'
    );
    err.statusCode = 400;
    err.needsApiKey = true;
    throw err;
  }

  if (!fs.existsSync(BASE_MODEL_PATH)) {
    const err = new Error('Base studio model image (assets/doll-base.jpg) was not found on server.');
    err.statusCode = 500;
    throw err;
  }

  const baseModelBase64 = fs.readFileSync(BASE_MODEL_PATH).toString('base64');
  const sareePart = await resolveImageAsInlinePart(sareeImage);
  if (!sareePart) {
    const err = new Error('Please upload or provide a valid saree product image first.');
    err.statusCode = 400;
    throw err;
  }

  const model = process.env.GEMINI_IMAGE_MODEL || 'gemini-2.5-flash-image';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const promptText = `Edit the first image (human model in studio) so the exact same female model keeps her identical face, hairstyle, skin tone, standing pose, hands, lighting, and warm beige studio backdrop (#EBDBC2 / #F4E6CE), while wearing the saree shown in the second image (${productName}). Match the saree color, weave pattern, motifs, zari border, pallu design, and fitting matching sleeveless blouse naturally without extra jewelry.`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [
            { text: promptText },
            { inlineData: { mimeType: 'image/jpeg', data: baseModelBase64 } },
            sareePart,
          ],
        },
      ],
      generationConfig: {
        responseModalities: ['TEXT', 'IMAGE'],
      },
    }),
  });

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const msg = result?.error?.message || `AI drape generation failed (HTTP ${response.status})`;
    const err = new Error(msg);
    err.statusCode = response.status === 429 || response.status === 403 ? response.status : 502;
    throw err;
  }

  const candidates = Array.isArray(result?.candidates) ? result.candidates : [];
  for (const cand of candidates) {
    const parts = cand?.content?.parts || [];
    for (const part of parts) {
      if (part?.inlineData?.data) {
        const mime = part.inlineData.mimeType || 'image/jpeg';
        return `data:${mime};base64,${part.inlineData.data}`;
      }
    }
  }

  const err = new Error('AI service did not return a draped image. Please verify billing/quota on your GEMINI_API_KEY.');
  err.statusCode = 502;
  throw err;
}

// @desc    Generate a draped human-model preview from a saree image (requires GEMINI_API_KEY)
// @route   POST /api/products/generate-drape
// @access  Admin
const generateProductDrape = async (req, res) => {
  try {
    const { image, name } = req.body || {};
    const drapeImage = await generateAiDrapeDataUrl(image, name);
    res.json({ success: true, drapeImage });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      needsApiKey: Boolean(error.needsApiKey),
      message: error.message || 'Failed to generate virtual drape image',
    });
  }
};

const escapeRegex = (str) => String(str || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const attachDiscountPercent = (p) => {
  if (!p) return p;
  const mrp = Number(p.mrp || 0);
  const price = Number(p.price || 0);
  const discountPercent = mrp > price && mrp > 0 ? Math.round(((mrp - price) / mrp) * 100) : 0;
  return {
    ...p,
    id: p.id || (p._id ? String(p._id) : undefined),
    discountPercent,
  };
};

const getRequestOrigin = (req) => {
  const host = req.get('host');
  return host ? `${req.protocol}://${host}` : '';
};

const findProductByIdentifier = async (rawId, projection = null) => {
  if (!rawId) return null;
  let query = null;
  if (rawId.match(/^[0-9a-fA-F]{24}$/)) {
    query = Product.findById(rawId);
    if (projection) query = query.select(projection);
    const byId = await query.lean();
    if (byId) return byId;
  }

  query = Product.findOne({ sku: rawId.toUpperCase().trim() });
  if (projection) query = query.select(projection);
  const bySku = await query.lean();
  if (bySku) return bySku;

  let decoded = String(rawId).trim();
  try {
    decoded = decodeURIComponent(decoded).trim();
  } catch {
    // Keep raw identifier if percent-decoding fails
  }
  const slugName = decoded.replace(/-[0-9]{3,6}$/, '').replace(/-/g, ' ').trim();
  query = Product.findOne({
    $or: [
      { sku: new RegExp(`^${escapeRegex(decoded)}$`, 'i') },
      { name: new RegExp(`^${escapeRegex(decoded)}$`, 'i') },
      { name: new RegExp(`^${escapeRegex(slugName)}$`, 'i') },
    ],
  });
  if (projection) query = query.select(projection);
  return query.lean();
};

const sendProductBinaryImage = (req, res, rawSrc, updatedAt) => {
  const src = String(rawSrc || '').trim();
  if (!src) {
    return res.status(404).json({ success: false, message: 'Image not found' });
  }

  const version = updatedAt ? new Date(updatedAt).getTime() : '1';
  const etag = `"${req.params.id}-${version}-${src.length}"`;
  if (req.headers['if-none-match'] === etag) {
    return res.status(304).end();
  }

  const dataMatch = src.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (dataMatch) {
    const buffer = Buffer.from(dataMatch[2], 'base64');
    res.set({
      'Content-Type': dataMatch[1],
      'Content-Length': buffer.length,
      'Cache-Control': 'public, max-age=86400',
      ETag: etag,
    });
    return res.send(buffer);
  }

  return res.redirect(302, src);
};

// @desc    Fetch all products with filtering, search & sort
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
  try {
    const { category, occasion, search, sort, inStock, minPrice, maxPrice, view, limit, page } = req.query;

    const query = {};

    if (category && category !== 'All') {
      query.category = { $regex: new RegExp(`^${category}$`, 'i') };
    }

    if (occasion) {
      query.occasion = { $regex: new RegExp(`^${occasion}$`, 'i') };
    }

    if (inStock === 'true') {
      query.inStock = true;
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { sku: { $regex: search, $options: 'i' } },
        { fabric: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    let sortOptions = { createdAt: -1 };
    if (sort === 'price_asc') sortOptions = { price: 1 };
    if (sort === 'price_desc') sortOptions = { price: -1 };
    if (sort === 'rating') sortOptions = { rating: -1 };
    if (sort === 'name_asc') sortOptions = { name: 1 };

    const parsedLimit = Number(limit) > 0 ? Number(limit) : 0;
    const parsedPage = Number(page) > 0 ? Number(page) : 1;

    if (view === 'summary') {
      const origin = getRequestOrigin(req);
      const firstColorImg = {
        $let: {
          vars: {
            c0: { $cond: [{ $isArray: '$colors' }, { $arrayElemAt: ['$colors', 0] }, null] },
          },
          in: {
            $cond: [
              { $and: [{ $ne: ['$$c0', null] }, { $isArray: '$$c0.images' }] },
              { $arrayElemAt: ['$$c0.images', 0] },
              null,
            ],
          },
        },
      };

      const coverSource = {
        $let: {
          vars: {
            direct: { $cond: [{ $and: [{ $ne: ['$image', null] }, { $ne: ['$image', ''] }] }, '$image', null] },
            fromGallery: { $cond: [{ $isArray: '$gallery' }, { $arrayElemAt: ['$gallery', 0] }, null] },
            fromColor: firstColorImg,
          },
          in: { $ifNull: ['$$direct', { $ifNull: ['$$fromGallery', '$$fromColor'] }] },
        },
      };

      const pipeline = [
        { $match: query },
        { $sort: sortOptions },
      ];
      if (parsedLimit > 0) {
        pipeline.push({ $skip: (parsedPage - 1) * parsedLimit }, { $limit: parsedLimit });
      }
      pipeline.push({
        $project: {
          name: 1,
          sku: 1,
          category: 1,
          fabric: 1,
          color: 1,
          occasion: 1,
          price: 1,
          mrp: 1,
          rating: 1,
          reviews: 1,
          description: 1,
          length: 1,
          blousePiece: 1,
          washCare: 1,
          inStock: 1,
          stockCount: 1,
          lowStockAlert: 1,
          isBestSeller: 1,
          isNewArrival: 1,
          isActive: 1,
          createdAt: 1,
          updatedAt: 1,
          colors: {
            $map: {
              input: { $cond: [{ $isArray: '$colors' }, '$colors', []] },
              as: 'c',
              in: {
                id: '$$c.id',
                name: '$$c.name',
                code: '$$c.code',
              },
            },
          },
          image: {
            $let: {
              vars: { cover: coverSource },
              in: {
                $cond: [
                  { $eq: [{ $indexOfCP: [{ $ifNull: ['$$cover', ''] }, 'data:'] }, 0] },
                  '__API_IMAGE__',
                  { $ifNull: ['$$cover', ''] },
                ],
              },
            },
          },
          drapeImage: {
            $cond: [
              { $eq: [{ $indexOfCP: [{ $ifNull: ['$drapeImage', ''] }, 'data:'] }, 0] },
              '__API_DRAPE__',
              { $ifNull: ['$drapeImage', ''] },
            ],
          },
        },
      });

      const rawSummary = await Product.aggregate(pipeline);
      const products = rawSummary.map((p) => {
        const version = p.updatedAt ? new Date(p.updatedAt).getTime() : 1;
        const pid = String(p._id);
        const resolvedImage =
          p.image === '__API_IMAGE__' ? `${origin}/api/products/${pid}/image?v=${version}` : p.image;
        const resolvedDrape =
          p.drapeImage === '__API_DRAPE__' ? `${origin}/api/products/${pid}/drape?v=${version}` : p.drapeImage;
        return attachDiscountPercent({
          ...p,
          image: resolvedImage,
          drapeImage: resolvedDrape,
          _isSummary: true,
        });
      });

      return res.json({ success: true, count: products.length, data: products });
    }

    let findQuery = Product.find(query).sort(sortOptions);
    if (parsedLimit > 0) {
      findQuery = findQuery.skip((parsedPage - 1) * parsedLimit).limit(parsedLimit);
    }
    const rawProducts = await findQuery.lean();
    const products = rawProducts.map(attachDiscountPercent);
    res.json({ success: true, count: products.length, data: products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Serve product cover image as cached binary
// @route   GET /api/products/:id/image
// @access  Public
const getProductImage = async (req, res) => {
  try {
    const product = await findProductByIdentifier(req.params.id, {
      image: 1,
      gallery: { $slice: 1 },
      'colors.images': { $slice: 1 },
      updatedAt: 1,
    });
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    const cover =
      product.image ||
      (Array.isArray(product.gallery) && product.gallery[0]) ||
      (Array.isArray(product.colors) && product.colors[0]?.images?.[0]) ||
      '';
    return sendProductBinaryImage(req, res, cover, product.updatedAt);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Serve product virtual drape image as cached binary
// @route   GET /api/products/:id/drape
// @access  Public
const getProductDrapeImage = async (req, res) => {
  try {
    const product = await findProductByIdentifier(req.params.id, {
      drapeImage: 1,
      updatedAt: 1,
    });
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    return sendProductBinaryImage(req, res, product.drapeImage, product.updatedAt);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Fetch single product by ID or SKU
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res) => {
  try {
    const product = await findProductByIdentifier(req.params.id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    res.json({ success: true, data: attachDiscountPercent(product) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create a product (Admin only)
// @route   POST /api/products
// @access  Private/Admin
const createProduct = async (req, res) => {
  try {
    const {
      name,
      sku,
      category,
      fabric,
      color,
      colors,
      occasion,
      price,
      mrp,
      rating,
      reviews,
      image,
      drapeImage,
      gallery,
      description,
      length,
      blousePiece,
      washCare,
      inStock,
      stockCount,
      lowStockAlert,
      isBestSeller,
      isNewArrival,
    } = req.body;

    const existingSku = await Product.findOne({ sku: sku ? sku.toUpperCase() : '' });
    if (existingSku) {
      return res.status(400).json({ success: false, message: 'A product with this SKU already exists' });
    }

    let finalDrapeImage = drapeImage || '';
    const resolvedCover = image || (Array.isArray(gallery) && gallery[0]) || (Array.isArray(colors) && colors[0]?.images && colors[0].images[0]) || 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1200&q=80';
    if (!finalDrapeImage && process.env.GEMINI_API_KEY && resolvedCover) {
      try {
        finalDrapeImage = await generateAiDrapeDataUrl(resolvedCover, name);
      } catch {
        finalDrapeImage = '';
      }
    }

    const product = await Product.create({
      name,
      sku: (sku || ('VK-' + Date.now().toString().slice(-6))).toUpperCase(),
      category: category || 'Silk',
      fabric: fabric || 'Pure Silk',
      color: color || 'Multicolor',
      colors: Array.isArray(colors) ? colors : [],
      occasion: occasion || 'Festive',
      price: Number(price),
      mrp: Number(mrp || price),
      rating: Number(rating) || 4.5,
      reviews: Number(reviews) || 0,
      image: image || (Array.isArray(gallery) && gallery[0]) || (Array.isArray(colors) && colors[0]?.images && colors[0].images[0]) || 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1200&q=80',
      drapeImage: finalDrapeImage,
      gallery: gallery || [],
      description: description || '',
      length: length || '6.3 metres (with blouse piece)',
      blousePiece: blousePiece || 'Included — running blouse',
      washCare: washCare || 'Dry clean only',
      inStock: inStock !== undefined ? inStock : true,
      stockCount: Number(stockCount) || 20,
      lowStockAlert: lowStockAlert !== undefined && lowStockAlert !== '' ? Number(lowStockAlert) : 10,
      isBestSeller: Boolean(isBestSeller),
      isNewArrival: Boolean(isNewArrival),
    });

    res.status(201).json({ success: true, data: product, message: 'Product created successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update a product (Admin only)
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = async (req, res) => {
  try {
    const rawId = req.params.id;
    let product;
    if (rawId && rawId.match(/^[0-9a-fA-F]{24}$/)) {
      product = await Product.findById(rawId);
    }
    if (!product && rawId) {
      product = await Product.findOne({ sku: rawId.toUpperCase().trim() });
    }
    if (!product && rawId) {
      const decoded = decodeURIComponent(rawId).trim();
      const slugName = decoded.replace(/-[0-9]{3,6}$/, '').replace(/-/g, ' ').trim();
      product = await Product.findOne({
        $or: [
          { sku: new RegExp(`^${decoded}$`, 'i') },
          { name: new RegExp(`^${decoded}$`, 'i') },
          { name: new RegExp(`^${slugName}$`, 'i') },
        ],
      });
    }
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    product = await Product.findByIdAndUpdate(product._id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({ success: true, data: product, message: 'Product updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a product (Admin only)
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    await Product.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Product removed successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all distinct categories with counts
// @route   GET /api/products/categories/list
// @access  Public
const getCategories = async (req, res) => {
  try {
    const categories = await Product.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 }, avgPrice: { $avg: '$price' } } },
      { $project: { name: '$_id', count: 1, avgPrice: { $round: ['$avgPrice', 0] }, _id: 0 } },
      { $sort: { name: 1 } },
    ]);
    res.json({ success: true, data: categories });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getProducts,
  getProductImage,
  getProductDrapeImage,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories,
  generateProductDrape,
};
