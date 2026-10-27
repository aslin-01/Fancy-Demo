const Category = require('../models/Category');
const Fabric = require('../models/Fabric');
const Occasion = require('../models/Occasion');

const slugify = (text) =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-');

const DEFAULT_CATEGORIES = [
  'Kanchipuram Silk',
  'Banarasi Silk',
  'Tussar Silk',
  'Chanderi Silk',
  'Organza Silk',
  'Georgette Saree',
  'Linen Saree',
  'Cotton Silk',
  'Designer Sarees',
  'Bridal Silk',
  'Party Wear',
];

const DEFAULT_FABRICS = [
  'Pure Mulberry Silk',
  'Kanchipuram Silk',
  'Banarasi Silk',
  'Tussar Silk',
  'Chanderi Silk',
  'Organza Silk',
  'Georgette',
  'Linen Silk',
  'Raw Silk',
  'Cotton Silk',
  'Crepe Silk',
];

const DEFAULT_OCCASIONS = [
  'Festive',
  'Wedding',
  'Bridal',
  'Party Wear',
  'Reception',
  'Pooja / Traditional',
  'Casual Wear',
  'Cocktail',
  'Formal Event',
  'Engagement',
  'Temple Visit',
];

// ----------------- CATEGORIES -----------------
const getCategories = async (req, res) => {
  try {
    let dbCategories = await Category.find().sort({ name: 1 });
    if (dbCategories.length === 0) {
      const seedData = DEFAULT_CATEGORIES.map((name) => ({
        name,
        slug: slugify(name),
        description: `CF Handlooms collection of ${name} sarees`,
      }));
      await Category.insertMany(seedData).catch(() => {});
      dbCategories = await Category.find().sort({ name: 1 });
    }
    const categories = dbCategories.map((c) => ({
      id: c._id,
      name: c.name,
      slug: c.slug,
      description: c.description || '',
    }));
    res.json({ success: true, data: categories });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createCategory = async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Category name is required' });
    }
    const cleanName = name.trim();
    const slug = slugify(cleanName);

    const existing = await Category.findOne({
      $or: [{ slug }, { name: { $regex: new RegExp('^' + cleanName.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&') + '$', 'i') } }],
    });
    if (existing) {
      return res.status(200).json({
        success: true,
        data: { id: existing._id, name: existing.name, slug: existing.slug },
        message: 'Category already exists',
      });
    }

    const newCategory = await Category.create({
      name: cleanName,
      slug,
      description: description ? description.trim() : '',
    });

    res.status(201).json({
      success: true,
      data: { id: newCategory._id, name: newCategory.name, slug: newCategory.slug },
      message: 'Category added successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteCategory = async (req, res) => {
  try {
    const { nameOrId } = req.params;
    const escaped = nameOrId.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const query = nameOrId.match(/^[0-9a-fA-F]{24}$/)
      ? { $or: [{ _id: nameOrId }, { name: { $regex: new RegExp('^' + escaped + '$', 'i') } }] }
      : { name: { $regex: new RegExp('^' + escaped + '$', 'i') } };

    await Category.findOneAndDelete(query);
    res.json({ success: true, message: 'Category deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ----------------- FABRICS -----------------
const getFabrics = async (req, res) => {
  try {
    let dbFabrics = await Fabric.find().sort({ name: 1 });
    if (dbFabrics.length === 0) {
      const seedData = DEFAULT_FABRICS.map((name) => ({
        name,
        slug: slugify(name),
        description: `Handcrafted ${name} weave`,
      }));
      await Fabric.insertMany(seedData).catch(() => {});
      dbFabrics = await Fabric.find().sort({ name: 1 });
    }
    const fabrics = dbFabrics.map((f) => ({
      id: f._id,
      name: f.name,
      slug: f.slug,
      description: f.description || '',
    }));
    res.json({ success: true, data: fabrics });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createFabric = async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Fabric weave name is required' });
    }
    const cleanName = name.trim();
    const slug = slugify(cleanName);

    const existing = await Fabric.findOne({
      $or: [{ slug }, { name: { $regex: new RegExp('^' + cleanName.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&') + '$', 'i') } }],
    });
    if (existing) {
      return res.status(200).json({
        success: true,
        data: { id: existing._id, name: existing.name, slug: existing.slug },
        message: 'Fabric weave already exists',
      });
    }

    const newFabric = await Fabric.create({
      name: cleanName,
      slug,
      description: description ? description.trim() : '',
    });

    res.status(201).json({
      success: true,
      data: { id: newFabric._id, name: newFabric.name, slug: newFabric.slug },
      message: 'Fabric weave added successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteFabric = async (req, res) => {
  try {
    const { nameOrId } = req.params;
    const escaped = nameOrId.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const query = nameOrId.match(/^[0-9a-fA-F]{24}$/)
      ? { $or: [{ _id: nameOrId }, { name: { $regex: new RegExp('^' + escaped + '$', 'i') } }] }
      : { name: { $regex: new RegExp('^' + escaped + '$', 'i') } };

    await Fabric.findOneAndDelete(query);
    res.json({ success: true, message: 'Fabric weave deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ----------------- OCCASIONS -----------------
const getOccasions = async (req, res) => {
  try {
    let dbOccasions = await Occasion.find().sort({ name: 1 });
    if (dbOccasions.length === 0) {
      const seedData = DEFAULT_OCCASIONS.map((name) => ({
        name,
        slug: slugify(name),
        description: `Ideal for ${name}`,
      }));
      await Occasion.insertMany(seedData).catch(() => {});
      dbOccasions = await Occasion.find().sort({ name: 1 });
    }
    const occasions = dbOccasions.map((o) => ({
      id: o._id,
      name: o.name,
      slug: o.slug,
      description: o.description || '',
    }));
    res.json({ success: true, data: occasions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createOccasion = async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Occasion name is required' });
    }
    const cleanName = name.trim();
    const slug = slugify(cleanName);

    const existing = await Occasion.findOne({
      $or: [{ slug }, { name: { $regex: new RegExp('^' + cleanName.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&') + '$', 'i') } }],
    });
    if (existing) {
      return res.status(200).json({
        success: true,
        data: { id: existing._id, name: existing.name, slug: existing.slug },
        message: 'Occasion already exists',
      });
    }

    const newOccasion = await Occasion.create({
      name: cleanName,
      slug,
      description: description ? description.trim() : '',
    });

    res.status(201).json({
      success: true,
      data: { id: newOccasion._id, name: newOccasion.name, slug: newOccasion.slug },
      message: 'Occasion added successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteOccasion = async (req, res) => {
  try {
    const { nameOrId } = req.params;
    const escaped = nameOrId.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const query = nameOrId.match(/^[0-9a-fA-F]{24}$/)
      ? { $or: [{ _id: nameOrId }, { name: { $regex: new RegExp('^' + escaped + '$', 'i') } }] }
      : { name: { $regex: new RegExp('^' + escaped + '$', 'i') } };

    await Occasion.findOneAndDelete(query);
    res.json({ success: true, message: 'Occasion deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getCategories,
  createCategory,
  deleteCategory,
  getFabrics,
  createFabric,
  deleteFabric,
  getOccasions,
  createOccasion,
  deleteOccasion,
};
