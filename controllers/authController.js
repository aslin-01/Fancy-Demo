const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const User = require('../models/User');
const Order = require('../models/Order');
const Exchange = require('../models/Exchange');

const SENDER_EMAIL = (process.env.SMTP_USER || 'santhoshaslin@gmail.com').trim();

const sendOtpEmail = async (toEmail, name, otp) => {
  const pass = String(process.env.SMTP_PASS || '').replace(/\s+/g, '');
  if (!pass) {
    console.log(`[CF Handlooms OTP] Email to ${toEmail}: ${otp} (Set SMTP_PASS in .env to send via Gmail)`);
    return { sentViaSmtp: false };
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: SENDER_EMAIL,
      pass,
    },
  });

  await transporter.sendMail({
    from: `"CF Handlooms Admin" <${SENDER_EMAIL}>`,
    to: toEmail,
    subject: 'CF Handlooms Admin Portal — Your Verification OTP',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; border: 1px solid #E6D5B8; border-radius: 12px; overflow: hidden; background: #FFFFFF;">
        <div style="background: #FAF7F2; padding: 20px 24px; border-bottom: 1px solid #E6D5B8;">
          <h2 style="margin: 0; color: #8B5E0B; font-size: 20px;">CF Handlooms — Admin Portal</h2>
        </div>
        <div style="padding: 24px; color: #12100D;">
          <p style="margin-top: 0;">Hello <strong>${name || 'Team Member'}</strong>,</p>
          <p style="font-size: 14px; color: #4A3E2D;">Use the following 6-digit OTP to verify your email and set your Admin Dashboard password:</p>
          <div style="margin: 20px 0; padding: 14px; text-align: center; background: #FAF7F2; border: 1px dashed #B87D14; border-radius: 8px; font-size: 28px; font-weight: bold; letter-spacing: 8px; color: #8B5E0B;">
            ${otp}
          </div>
          <p style="font-size: 12px; color: #6E5D47; margin-bottom: 0;">This OTP expires in 10 minutes. If you did not request this, please ignore this email.</p>
        </div>
      </div>
    `,
  });

  return { sentViaSmtp: true };
};

const sendCustomerOtpEmail = async (toEmail, name, otp) => {
  const pass = String(process.env.SMTP_PASS || '').replace(/\s+/g, '');
  if (!pass) {
    console.log(`[CF Handlooms Customer OTP] Email to ${toEmail}: ${otp} (Set SMTP_PASS in .env to send via Gmail)`);
    return { sentViaSmtp: false };
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: SENDER_EMAIL,
      pass,
    },
  });

  await transporter.sendMail({
    from: `"CF Handlooms" <${SENDER_EMAIL}>`,
    to: toEmail,
    subject: 'CF Handlooms — Your Login Verification OTP',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; border: 1px solid #E6D5B8; border-radius: 12px; overflow: hidden; background: #FFFFFF;">
        <div style="background: #FAF7F2; padding: 20px 24px; border-bottom: 1px solid #E6D5B8;">
          <h2 style="margin: 0; color: #8B5E0B; font-size: 20px;">CF Handlooms • Arumanai</h2>
        </div>
        <div style="padding: 24px; color: #12100D;">
          <p style="margin-top: 0;">Hello <strong>${name || 'Valued Customer'}</strong>,</p>
          <p style="font-size: 14px; color: #4A3E2D;">Use this 6-digit OTP to sign in to your CF Handlooms account and access your wishlist, cart, and order history:</p>
          <div style="margin: 20px 0; padding: 14px; text-align: center; background: #FAF7F2; border: 1px dashed #B87D14; border-radius: 8px; font-size: 28px; font-weight: bold; letter-spacing: 8px; color: #8B5E0B;">
            ${otp}
          </div>
          <p style="font-size: 12px; color: #6E5D47; margin-bottom: 0;">This OTP expires in 10 minutes. If you did not request this, you can safely ignore this email.</p>
        </div>
      </div>
    `,
  });

  return { sentViaSmtp: true };
};

const escapeEmailRegex = (email) =>
  new RegExp(`^${String(email || '').trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');

const isCustomerRole = (role) => {
  const normalized = String(role || '').trim().toLowerCase();
  return normalized === 'customer' || normalized === 'authorized customer';
};

const formatCustomerPayload = (user) => ({
  _id: user._id,
  name: user.name || '',
  email: user.email,
  phone: user.phone || '',
  address: {
    street: user.address?.street || '',
    city: user.address?.city || '',
    state: user.address?.state || '',
    pin: user.address?.pin || '',
  },
  wishlist: Array.isArray(user.wishlist) ? user.wishlist : [],
  cart: Array.isArray(user.cart) ? user.cart : [],
});

const fetchUserHistory = async (user) => {
  const emailPattern = escapeEmailRegex(user.email);
  const [orders, exchanges] = await Promise.all([
    Order.find({
      $or: [{ user: user._id }, { customerEmail: emailPattern }],
    })
      .sort({ createdAt: -1 })
      .lean(),
    Exchange.find({ customerEmail: emailPattern })
      .sort({ createdAt: -1 })
      .lean(),
  ]);
  return { orders, exchanges };
};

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

    if (user.status === 'Suspended') {
      return res.status(403).json({ success: false, message: 'Your account is suspended. Contact the administrator.' });
    }

    if (isCustomerRole(user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Customer accounts are restricted from accessing the Admin Portal.',
      });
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
        allowedPages: user.allowedPages,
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
    const users = await User.find({
      role: { $nin: ['Customer', 'Authorized Customer', 'customer', 'authorized customer'] },
    }).sort({ createdAt: -1 });
    res.json({
      success: true,
      count: users.length,
      data: users.map((u) => ({
        id: u._id,
        name: u.name,
        email: u.email,
        phone: u.phone || '',
        role: u.role || 'Staff',
        status: u.status || 'Active',
        canAccessWebsite: u.canAccessWebsite !== false,
        allowedPages: Array.isArray(u.allowedPages) ? u.allowedPages : [],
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
      passwordSet: false,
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
    const { name, email, phone, role, status, canAccessWebsite, allowedPages } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (email !== undefined) {
      const trimmedEmail = String(email).toLowerCase().trim();
      if (trimmedEmail && trimmedEmail !== user.email) {
        const duplicate = await User.findOne({ email: trimmedEmail, _id: { $ne: user._id } });
        if (duplicate) {
          return res.status(400).json({
            success: false,
            message: `Another user with email "${trimmedEmail}" already exists.`,
          });
        }
        user.email = trimmedEmail;
      }
    }

    if (name !== undefined && String(name).trim()) user.name = String(name).trim();
    if (phone !== undefined) user.phone = phone;
    if (role !== undefined && String(role).trim()) user.role = String(role).trim();
    if (status !== undefined) user.status = status;
    if (canAccessWebsite !== undefined) user.canAccessWebsite = canAccessWebsite;
    if (allowedPages !== undefined) user.allowedPages = allowedPages;

    await user.save();

    res.json({
      success: true,
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone || '',
        role: user.role || 'Staff',
        status: user.status || 'Active',
        canAccessWebsite: user.canAccessWebsite !== false,
        allowedPages: Array.isArray(user.allowedPages) ? user.allowedPages : [],
        joinedDate: user.createdAt ? user.createdAt.toISOString().substring(0, 10) : '2026-10-24',
      },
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

// @desc    Check if admin/authorized user email exists & whether password is set
// @route   POST /api/auth/admin-check-email
// @access  Public
const adminCheckEmail = async (req, res) => {
  try {
    const trimmedEmail = String(req.body.email || '').toLowerCase().trim();
    if (!trimmedEmail) {
      return res.status(400).json({ success: false, message: 'Please enter your email address' });
    }

    const user = await User.findOne({ email: trimmedEmail });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'This email is not registered in User Access. Please ask the admin to add your email first.',
      });
    }

    if (user.status === 'Suspended') {
      return res.status(403).json({
        success: false,
        message: 'Your account is suspended. Please contact the administrator.',
      });
    }

    if (isCustomerRole(user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Customer accounts are restricted from accessing the Admin Portal.',
      });
    }

    res.json({
      success: true,
      data: {
        email: user.email,
        name: user.name,
        role: user.role,
        passwordSet: Boolean(user.passwordSet),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Send 6-digit OTP to registered user Gmail
// @route   POST /api/auth/admin-send-otp
// @access  Public
const adminSendOtp = async (req, res) => {
  try {
    const trimmedEmail = String(req.body.email || '').toLowerCase().trim();
    if (!trimmedEmail) {
      return res.status(400).json({ success: false, message: 'Please enter your email address' });
    }

    const user = await User.findOne({ email: trimmedEmail }).select('+otpCode +otpExpires');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'This email is not registered in User Access.',
      });
    }

    if (user.status === 'Suspended') {
      return res.status(403).json({
        success: false,
        message: 'Your account is suspended.',
      });
    }

    if (isCustomerRole(user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Customer accounts are restricted from accessing the Admin Portal.',
      });
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    user.otpCode = otp;
    user.otpExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    const mailResult = await sendOtpEmail(user.email, user.name, otp);

    res.json({
      success: true,
      sentViaSmtp: mailResult.sentViaSmtp,
      devOtp: mailResult.sentViaSmtp ? undefined : otp,
      message: mailResult.sentViaSmtp
        ? `OTP sent to ${user.email}`
        : 'OTP generated (set SMTP_PASS in Backend .env for live Gmail delivery)',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Sign in directly with verified OTP (for OTP Login tab)
// @route   POST /api/auth/admin-otp-login
// @access  Public
const adminOtpLogin = async (req, res) => {
  try {
    const trimmedEmail = String(req.body.email || '').toLowerCase().trim();
    const otp = String(req.body.otp || '').trim();

    if (!trimmedEmail || !otp) {
      return res.status(400).json({ success: false, message: 'Email and 6-digit OTP are required' });
    }

    const user = await User.findOne({ email: trimmedEmail }).select('+otpCode +otpExpires');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    if (user.status === 'Suspended') {
      return res.status(403).json({ success: false, message: 'Your account is suspended. Contact the administrator.' });
    }
    if (isCustomerRole(user.role)) {
      return res.status(403).json({ success: false, message: 'Customer accounts are restricted from accessing the Admin Portal.' });
    }
    if (!user.otpCode || user.otpCode !== otp) {
      return res.status(400).json({ success: false, message: 'Invalid OTP. Please check your Gmail and try again.' });
    }
    if (!user.otpExpires || user.otpExpires < new Date()) {
      return res.status(400).json({ success: false, message: 'OTP has expired. Please request a new OTP.' });
    }

    user.otpCode = null;
    user.otpExpires = null;
    await user.save();

    res.json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        avatar: user.avatar,
        allowedPages: user.allowedPages,
        canAccessWebsite: user.canAccessWebsite !== false,
        token: generateToken(user._id),
      },
      message: 'Signed in successfully with OTP!',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Verify OTP before navigating to Create Password step
// @route   POST /api/auth/admin-verify-otp
// @access  Public
const adminVerifyOtp = async (req, res) => {
  try {
    const trimmedEmail = String(req.body.email || '').toLowerCase().trim();
    const otp = String(req.body.otp || '').trim();

    if (!trimmedEmail || !otp) {
      return res.status(400).json({ success: false, message: 'Email and 6-digit OTP are required' });
    }

    const user = await User.findOne({ email: trimmedEmail }).select('+otpCode +otpExpires');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    if (isCustomerRole(user.role)) {
      return res.status(403).json({ success: false, message: 'Customer accounts are restricted from accessing the Admin Portal.' });
    }
    if (!user.otpCode || user.otpCode !== otp) {
      return res.status(400).json({ success: false, message: 'Invalid OTP. Please check your Gmail and try again.' });
    }
    if (!user.otpExpires || user.otpExpires < new Date()) {
      return res.status(400).json({ success: false, message: 'OTP has expired. Please request a new OTP.' });
    }

    res.json({
      success: true,
      message: 'OTP verified! Please create your password.',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Verify OTP and create/reset user password, then log in
// @route   POST /api/auth/admin-verify-otp-set-password
// @access  Public
const adminVerifyOtpAndSetPassword = async (req, res) => {
  try {
    const trimmedEmail = String(req.body.email || '').toLowerCase().trim();
    const otp = String(req.body.otp || '').trim();
    const password = String(req.body.password || '');

    if (!trimmedEmail || !otp || !password) {
      return res.status(400).json({ success: false, message: 'Email, OTP, and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }
    if (!/[A-Z]/.test(password) || !/[0-9]/.test(password) || !/[^A-Za-z0-9\s]/.test(password)) {
      return res.status(400).json({
        success: false,
        message: 'Password must include at least 1 uppercase letter, 1 number, and 1 symbol',
      });
    }

    const user = await User.findOne({ email: trimmedEmail }).select('+otpCode +otpExpires');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    if (isCustomerRole(user.role)) {
      return res.status(403).json({ success: false, message: 'Customer accounts are restricted from accessing the Admin Portal.' });
    }
    if (!user.otpCode || user.otpCode !== otp) {
      return res.status(400).json({ success: false, message: 'Invalid OTP. Please check your Gmail and try again.' });
    }
    if (!user.otpExpires || user.otpExpires < new Date()) {
      return res.status(400).json({ success: false, message: 'OTP has expired. Please request a new OTP.' });
    }

    user.password = password;
    user.passwordSet = true;
    user.otpCode = null;
    user.otpExpires = null;
    await user.save();

    res.json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        avatar: user.avatar,
        allowedPages: user.allowedPages,
        canAccessWebsite: user.canAccessWebsite !== false,
        token: generateToken(user._id),
      },
      message: 'Password set successfully! Logged in.',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ============================================================
// CUSTOMER STOREFRONT GMAIL OTP LOGIN & HISTORY
// ============================================================

// @desc    Send 6-digit OTP to customer's Gmail (auto-registers new customers)
// @route   POST /api/auth/customer-send-otp
// @access  Public
const customerSendOtp = async (req, res) => {
  try {
    const trimmedEmail = String(req.body?.email || '').toLowerCase().trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid Gmail address.',
      });
    }

    let user = await User.findOne({ email: trimmedEmail }).select('+otpCode +otpExpires');
    if (!user) {
      const defaultName = trimmedEmail.split('@')[0].replace(/[._-]+/g, ' ').trim() || 'Customer';
      user = await User.create({
        name: defaultName,
        email: trimmedEmail,
        role: 'Customer',
        canAccessWebsite: true,
        status: 'Active',
        allowedPages: [],
      });
      user = await User.findById(user._id).select('+otpCode +otpExpires');
    }

    if (user.status === 'Suspended') {
      return res.status(403).json({
        success: false,
        message: 'Your account is suspended. Please contact support.',
      });
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    user.otpCode = otp;
    user.otpExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    const mailResult = await sendCustomerOtpEmail(user.email, user.name, otp);

    return res.json({
      success: true,
      sentViaSmtp: mailResult.sentViaSmtp,
      devOtp: mailResult.sentViaSmtp ? undefined : otp,
      message: mailResult.sentViaSmtp
        ? `6-digit OTP sent to ${user.email}`
        : `OTP generated for ${user.email}`,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Verify customer Gmail OTP, issue JWT token, and return user history
// @route   POST /api/auth/customer-verify-otp
// @access  Public
const customerVerifyOtp = async (req, res) => {
  try {
    const trimmedEmail = String(req.body?.email || '').toLowerCase().trim();
    const otp = String(req.body?.otp || '').trim();

    if (!trimmedEmail || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Email and 6-digit OTP are required.',
      });
    }

    const user = await User.findOne({ email: trimmedEmail }).select('+otpCode +otpExpires');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Please request an OTP first.',
      });
    }
    if (user.status === 'Suspended') {
      return res.status(403).json({
        success: false,
        message: 'Your account is suspended. Please contact support.',
      });
    }
    if (!user.otpCode || user.otpCode !== otp) {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP. Please check your Gmail and try again.',
      });
    }
    if (!user.otpExpires || user.otpExpires < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'OTP has expired. Please request a new OTP.',
      });
    }

    user.otpCode = null;
    user.otpExpires = null;
    await user.save();

    const { orders, exchanges } = await fetchUserHistory(user);
    const token = generateToken(user._id);
    const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';

    res.cookie('cf_customer_session', token, {
      httpOnly: true,
      secure: isHttps,
      sameSite: isHttps ? 'none' : 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000,
      path: '/',
    });

    return res.json({
      success: true,
      data: {
        user: formatCustomerPayload(user),
        orders,
        exchanges,
      },
      message: 'Signed in successfully!',
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Clear customer HttpOnly session cookie
// @route   POST /api/auth/customer-logout
// @access  Public
const customerLogoutSession = (req, res) => {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  res.clearCookie('cf_customer_session', {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? 'none' : 'lax',
    path: '/',
  });
  return res.json({ success: true, message: 'Signed out.' });
};

// @desc    Get authenticated customer session, wishlist, cart, and order/exchange history
// @route   GET /api/auth/customer-me
// @access  Private (Customer JWT)
const getCustomerSessionAndHistory = async (req, res) => {
  try {
    const user = req.customer;
    const { orders, exchanges } = await fetchUserHistory(user);
    return res.json({
      success: true,
      data: {
        user: formatCustomerPayload(user),
        orders,
        exchanges,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Sync authenticated customer's wishlist, cart, and delivery profile
// @route   PUT /api/auth/customer-state
// @access  Private (Customer JWT)
const updateCustomerState = async (req, res) => {
  try {
    const user = await User.findById(req.customer._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    const { wishlist, cart, profile } = req.body || {};

    if (Array.isArray(wishlist)) {
      user.wishlist = Array.from(
        new Set(wishlist.map((id) => String(id || '').trim()).filter(Boolean))
      );
    }

    if (Array.isArray(cart)) {
      user.cart = cart
        .filter((item) => item && item.productId && Number(item.qty) > 0)
        .map((item) => ({
          productId: String(item.productId).trim(),
          qty: Math.max(1, Number(item.qty) || 1),
        }));
    }

    if (profile && typeof profile === 'object') {
      if (profile.name !== undefined && String(profile.name).trim()) {
        user.name = String(profile.name).trim();
      }
      if (profile.phone !== undefined) {
        user.phone = String(profile.phone).replace(/\D/g, '').slice(0, 10);
      }
      user.address = {
        street: profile.address !== undefined ? String(profile.address).trim() : (user.address?.street || ''),
        city: profile.city !== undefined ? String(profile.city).trim() : (user.address?.city || ''),
        state: profile.state !== undefined ? String(profile.state).trim() : (user.address?.state || ''),
        pin: profile.pin !== undefined ? String(profile.pin).replace(/\D/g, '').slice(0, 6) : (user.address?.pin || ''),
      };
    }

    await user.save();

    return res.json({
      success: true,
      data: {
        user: formatCustomerPayload(user),
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  registerUser,
  loginUser,
  adminCheckEmail,
  adminSendOtp,
  adminOtpLogin,
  adminVerifyOtp,
  adminVerifyOtpAndSetPassword,
  customerSendOtp,
  customerVerifyOtp,
  customerLogoutSession,
  getCustomerSessionAndHistory,
  updateCustomerState,
  getUserProfile,
  getCustomers,
  verifyWebsiteAccess,
  getAuthorizedUsers,
  createAuthorizedUser,
  updateUserAccess,
  deleteAuthorizedUser,
};
