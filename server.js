const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const compression = require('compression');
const morgan = require('morgan');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const authRoutes      = require('./routes/authRoutes');
const productRoutes   = require('./routes/productRoutes');
const orderRoutes     = require('./routes/orderRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const attributeRoutes = require('./routes/attributeRoutes');
const exchangeRoutes  = require('./routes/exchangeRoutes');
const bannerRoutes    = require('./routes/bannerRoutes');
const offerRoutes     = require('./routes/offerRoutes');
const reviewRoutes    = require('./routes/reviewRoutes');
const paymentRoutes   = require('./routes/paymentRoutes');

process.on('uncaughtException', (err) => {
  console.error('CRITICAL UNCAUGHT EXCEPTION:', err);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('UNHANDLED REJECTION at:', promise, 'reason:', reason);
});

// Connect to Database
connectDB();

const app = express();
app.set('trust proxy', 1);

// Middlewares
const corsOptions = {
  origin: (origin, callback) => callback(null, origin || true),
  credentials: true,
  methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  optionsSuccessStatus: 204,
};
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(compression({ threshold: 1024 }));
app.use(express.json({
  limit: '50mb',
  verify: (req, _res, buf) => {
    if (req.originalUrl && req.originalUrl.startsWith('/api/payments/webhook')) {
      req.rawBody = buf;
    }
  },
}));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev', {
    skip: (req) => req.url === '/api/health' || req.originalUrl === '/api/health',
  }));
}

// Root & health check endpoints
app.get('/', (req, res) => {
  res.json({
    status: 'online',
    service: 'CF Handlooms E-Commerce Backend API',
    health: '/api/health',
  });
});

app.get('/api/health', (req, res) => {
  const isDbConnected = mongoose.connection.readyState === 1;
  res.json({
    status: isDbConnected ? 'online' : 'degraded',
    database: isDbConnected ? 'connected' : 'disconnected',
    databaseHost: mongoose.connection.host,
    databaseName: mongoose.connection.name,
    timestamp: new Date(),
    service: 'CF Handlooms E-Commerce Backend API',
    uptime: process.uptime(),
  });
});

// Mount Routes
app.use('/api/auth',       authRoutes);
app.use('/api/products',   productRoutes);
app.use('/api/orders',     orderRoutes);
app.use('/api/dashboard',  dashboardRoutes);
app.use('/api/attributes', attributeRoutes);
app.use('/api/categories', (req, res, next) => {
  req.url = '/categories' + (req.url === '/' ? '' : req.url);
  return attributeRoutes(req, res, next);
});
app.use('/api/exchanges',  exchangeRoutes);
app.use('/api/banners',    bannerRoutes);
app.use('/api/offers',     offerRoutes);
app.use('/api/reviews',    reviewRoutes);
app.use('/api/payments',   paymentRoutes);

// Error Handling Middlewares
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`🚀 Server running in ${process.env.NODE_ENV || 'development'} mode on http://localhost:${PORT}`);
  console.log(`💊 API Health Check: http://localhost:${PORT}/api/health`);
  console.log(`🔄 Exchange API:     http://localhost:${PORT}/api/exchanges`);
  console.log(`🎨 Banners API:      http://localhost:${PORT}/api/banners`);
  console.log(`🏷️ Offers API:       http://localhost:${PORT}/api/offers`);
});

server.keepAliveTimeout = 65000;
server.headersTimeout   = 66000;
