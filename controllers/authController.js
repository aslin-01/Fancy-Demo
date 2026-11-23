const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Order = require('../models/Order');

const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET || 'cfhandlooms_super_secret_jwt_key_2026_luxury_secure',
    { expiresIn: '30d' }
  );
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { name, email, password, role, phone } = req.body;
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists with this email' });
    }

    const user = await User.create({
      name,
      email,
      password: password || 'cfhandlooms2026',
      role: role || 'Authorized Customer',
      phone: phone || '',
      canAccessWebsite: true,
      status: 'Active',
    });

    res.status(201).json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        canAccessWebsite: user.canAccessWebsite,
        token: generateToken(user._id),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const trimmedEmail = email.toLowerCase().trim();
    let user = await User.findOne({ email: trimmedEmail }).select('+password');
    if (!user && trimmedEmail === 'admin@cfhandlooms.com') {
      user = await User.findOne({ role: /admin/i }).select('+password');
    }

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    res.json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        avatar: user.avatar,
        canAccessWebsite: user.canAccessWebsite !== false,
        token: generateToken(user._id),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user profile
// @route   GET /api/auth/profile
// @access  Private
const getUserProfile = async (req, res) => {
  try {
    let user = req.user && req.user._id ? await User.findById(req.user._id) : null;
    if (!user) {
      user = req.user || { name: 'Admin', role: 'admin', email: 'admin@ecommerce.com' };
    }
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all registered customers (Admin only)
// @route   GET /api/auth/customers
// @access  Private/Admin
const getCustomers = async (req, res) => {
  try {
    const customers = await User.find().sort({ createdAt: -1 });

    const customersWithOrders = await Promise.all(
      customers.map(async (cust) => {
        const orderCount = await Order.countDocuments({
          $or: [{ user: cust._id }, { customerEmail: cust.email }],
        });
        const orders = await Order.find({
          $or: [{ user: cust._id }, { customerEmail: cust.email }],
        });
        const totalSpent = orders.reduce((sum, ord) => sum + (ord.totalAmount || 0), 0);

        return {
          _id: cust._id,
          name: cust.name,
          email: cust.email,
          phone: cust.phone,
          role: cust.role,
          status: cust.status || 'Active',
          canAccessWebsite: cust.canAccessWebsite !== false,
          createdAt: cust.createdAt,
          orderCount,
          totalSpent,
        };
      })
    );

    res.json({ success: true, count: customersWithOrders.length, data: customersWithOrders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── NEW: Website Access Verification & Whitelist Management ──────────────────

// @desc    Verify if an email ID is authorized to enter the website
// @route   GET /api/auth/verify-access?email=... or POST /api/auth/verify-access
// @access  Public
const verifyWebsiteAccess = async (req, res) => {
  try {
    const email = (req.query.email || req.body.email || '').toLowerCase().trim();

    if (!email) {
      return res.status(400).json({
        success: false,
        allowed: false,
        message: 'Please provide an email address to verify website entry.',
      });
    }

    const user = await User.findOne({ email });

    // If not found in created user database
    if (!user) {
      return res.status(403).json({
        success: false,
        allowed: false,
        message: `The email "${email}" is not authorized to enter the website. Please contact the administrator.`,
      });
    }

    // If suspended or explicitly blocked from website
    if (user.status === 'Suspended' || user.canAccessWebsite === false) {
      return res.status(403).json({
        success: false,
        allowed: false,
        message: `Website access for "${email}" is currently suspended. Please contact the administrator.`,
      });
    }

    return res.json({
      success: true,
      allowed: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status || 'Active',
      },
      message: `Welcome, ${user.name}! You are authorized to enter the website.`,
    });
  } catch (error) {
    res.status(500).json({ success: false, allowed: false, message: error.message });
  }
};

// @desc    Get all authorized users
// @route   GET /api/auth/authorized-users
// @access  Public / Admin
const getAuthorizedUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json({
      success: true,
      count: users.length,
      data: users.map((u) => ({
        id: u._id,
        name: u.name,
        email: u.email,
        phone: u.phone || '',
        role: u.role || 'Authorized Customer',
        status: u.status || 'Active',
        canAccessWebsite: u.canAccessWebsite !== false,
        allowedPages: u.allowedPages && u.allowedPages.length > 0
          ? u.allowedPages
          : ['dashboard', 'products', 'low-stock', 'orders', 'returns', 'user-access'],
        joinedDate: u.createdAt ? u.createdAt.toISOString().substring(0, 10) : '2026-10-24',
      })),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create a new authorized user that can enter website
// @route   POST /api/auth/authorized-users
// @access  Public / Admin
const createAuthorizedUser = async (req, res) => {
  try {
    const { name, email, phone, role, status, canAccessWebsite, allowedPages } = req.body;

    if (!name || !email) {
      return res.status(400).json({ success: false, message: 'Name and Email are required' });
    }

    const trimmedEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ email: trimmedEmail });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: `A user with email "${trimmedEmail}" is already registered.`,
      });
    }

    const user = await User.create({
      name,
      email: trimmedEmail,
      phone: phone || '',
      role: role || 'Authorized Customer',
      status: status || 'Active',
      canAccessWebsite: canAccessWebsite !== false,
      allowedPages: allowedPages || ['dashboard', 'products', 'low-stock', 'orders', 'returns', 'hero-banner', 'offers', 'user-access'],
      password: 'cfhandlooms2026',
    });

    res.status(201).json({
      success: true,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        status: user.status,
        canAccessWebsite: user.canAccessWebsite,
        allowedPages: user.allowedPages,
        joinedDate: user.createdAt.toISOString().substring(0, 10),
      },
      message: `User "${user.name}" created. This email is now authorized to enter the website.`,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update authorized user access & status
// @route   PUT /api/auth/authorized-users/:id
// @access  Public / Admin
const updateUserAccess = async (req, res) => {
  try {
    const { name, phone, role, status, canAccessWebsite, allowedPages } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (role) user.role = role;
    if (status) user.status = status;
    if (canAccessWebsite !== undefined) user.canAccessWebsite = canAccessWebsite;
    if (allowedPages !== undefined) user.allowedPages = allowedPages;

    await user.save();

    res.json({
      success: true,
      data: user,
      message: `User access updated successfully.`,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete / revoke an authorized user
// @route   DELETE /api/auth/authorized-users/:id
// @access  Public / Admin
const deleteAuthorizedUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    await user.deleteOne();
    res.json({
      success: true,
      message: `User access for "${user.email}" has been revoked and removed.`,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
  getCustomers,
  verifyWebsiteAccess,
  getAuthorizedUsers,
  createAuthorizedUser,
  updateUserAccess,
  deleteAuthorizedUser,
};
