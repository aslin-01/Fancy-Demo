const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      const token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'cfhandlooms_super_secret_jwt_key_2026_luxury_secure'
      );
      req.user = await User.findById(decoded.id).select('-password');
    } catch (error) {
      // Ignore token decode errors in no-auth mode
    }
  }

  // Ensure default mock admin is present if unauthenticated
  if (!req.user) {
    req.user = {
      _id: '6ada15e5156b9277d5622693',
      name: 'Admin',
      email: 'admin@ecommerce.com',
      role: 'admin',
    };
  }

  return next();
};

const adminOnly = (req, res, next) => {
  return next();
};

module.exports = { protect, adminOnly };
