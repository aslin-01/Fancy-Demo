# Madha Fancy & Gold Covering — Backend API

RESTful API backend for the Madha Fancy 1-Gram Gold Covering & Bridal Jewellery e-commerce platform and Admin dashboard.

## Tech Stack
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens) & bcryptjs password hashing
- **Security & Utilities**: CORS, Morgan HTTP logger, Dotenv

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```

2. Setup Environment Variables:
   A `.env` file is already provided:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/ecommerce
   JWT_SECRET=madhafancy_super_secret_jwt_key_2026_luxury_secure
   ```

3. Seed Initial Data (Admin, Products, Orders):
   ```bash
   npm run seed
   ```

4. Run the Server:
   ```bash
   npm start
   # or with nodemon auto-reload:
   npm run dev
   ```

## Pre-Configured Admin Credentials
- **Email**: `admin@madhafancy.com`
- **Password**: `admin123`

## API Endpoints Summary

### Auth (`/api/auth`)
- `POST /api/auth/login` — User & Admin login (returns JWT token)
- `POST /api/auth/register` — User registration
- `GET  /api/auth/profile` — Authenticated user profile
- `GET  /api/auth/customers` — List all registered customers with purchase metrics (Admin)

### Products (`/api/products`)
- `GET    /api/products` — List products (supports `?search=`, `?category=`, `?inStock=`, `?sort=`)
- `GET    /api/products/:id` — Get product by ID or SKU
- `POST   /api/products` — Create new product (Admin)
- `PUT    /api/products/:id` — Update product / stock (Admin)
- `DELETE /api/products/:id` — Delete product (Admin)
- `GET    /api/products/categories/list` — List categories & counts

### Orders (`/api/orders`)
- `POST /api/orders` — Place customer order
- `GET  /api/orders` — List all orders with filters (Admin)
- `GET  /api/orders/:id` — Get order details by ID / Order Number
- `PUT  /api/orders/:id/status` — Update order status (Pending/Processing/Shipped/Delivered/Cancelled) (Admin)
- `GET  /api/orders/myorders` — Customer order history

### Dashboard (`/api/dashboard`)
- `GET /api/dashboard/stats` — Complete analytics KPI metrics, revenue trend, orders by status, recent orders (Admin)
