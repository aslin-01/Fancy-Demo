require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Product = require('./models/Product');
const Order = require('./models/Order');
const Category = require('./models/Category');
const products = require('./data/productsSeed');

const connectDB = require('./config/db');

const importData = async () => {
  try {
    await connectDB();

    console.log('Clearing existing data...');
    await User.deleteMany();
    await Product.deleteMany();
    await Order.deleteMany();
    await Category.deleteMany();

    // 1. Create Admin and Customers
    const adminUser = await User.create({
      name: 'Vastrakala Admin',
      email: 'admin@vastrakala.com',
      password: 'admin123',
      role: 'admin',
      phone: '+91 98765 43210',
    });

    const sampleCustomer = await User.create({
      name: 'Priya Sharma',
      email: 'priya.sharma@example.com',
      password: 'password123',
      role: 'customer',
      phone: '+91 98451 23456',
      address: {
        street: '42, Indiranagar 100ft Road',
        city: 'Bengaluru',
        state: 'Karnataka',
        pin: '560038',
      },
    });

    const sampleCustomer2 = await User.create({
      name: 'Ananya Iyer',
      email: 'ananya.iyer@example.com',
      password: 'password123',
      role: 'customer',
      phone: '+91 99887 76655',
      address: {
        street: '15, T. Nagar North Usman Rd',
        city: 'Chennai',
        state: 'Tamil Nadu',
        pin: '600017',
      },
    });

    console.log('✅ Admin & sample customers created');

    // 2. Insert Products
    const createdProducts = await Product.insertMany(products);
    console.log(`✅ ${createdProducts.length} Products imported`);

    // 3. Insert Categories
    const categoriesList = [
      { name: 'Silk Sarees', slug: 'Silk', description: 'Pure Mulberry and Banarasi Silks' },
      { name: 'Cotton Sarees', slug: 'Cotton', description: 'Breathable Handloom and Linen' },
      { name: 'Designer Sarees', slug: 'Designer', description: 'Organza, Chiffon and Modern Drapes' },
      { name: 'Wedding Sarees', slug: 'Wedding', description: 'Royal Kanchipuram and Heavy Zari' },
      { name: 'Party Wear', slug: 'Party Wear', description: 'Sequins and Glamorous Evening Wear' },
    ];
    await Category.insertMany(categoriesList);
    console.log('✅ Categories imported');

    // 4. Create realistic initial orders for Dashboard analytics
    const sampleOrders = [
      {
        orderNumber: 'VK-84920192',
        user: sampleCustomer._id,
        customerName: sampleCustomer.name,
        customerEmail: sampleCustomer.email,
        customerPhone: sampleCustomer.phone,
        shippingAddress: {
          address: sampleCustomer.address.street,
          city: sampleCustomer.address.city,
          state: sampleCustomer.address.state,
          pin: sampleCustomer.address.pin,
        },
        items: [
          {
            product: createdProducts[0]._id,
            productId: createdProducts[0].sku,
            name: createdProducts[0].name,
            price: createdProducts[0].price,
            qty: 1,
            image: createdProducts[0].image,
            sku: createdProducts[0].sku,
          },
        ],
        subtotal: createdProducts[0].price,
        shippingFee: 0,
        totalAmount: createdProducts[0].price,
        paymentMethod: 'upi',
        paymentStatus: 'Paid',
        orderStatus: 'Delivered',
        trackingNumber: 'DTDC-9928174',
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      },
      {
        orderNumber: 'VK-71930412',
        user: sampleCustomer2._id,
        customerName: sampleCustomer2.name,
        customerEmail: sampleCustomer2.email,
        customerPhone: sampleCustomer2.phone,
        shippingAddress: {
          address: sampleCustomer2.address.street,
          city: sampleCustomer2.address.city,
          state: sampleCustomer2.address.state,
          pin: sampleCustomer2.address.pin,
        },
        items: [
          {
            product: createdProducts[3]._id,
            productId: createdProducts[3].sku,
            name: createdProducts[3].name,
            price: createdProducts[3].price,
            qty: 1,
            image: createdProducts[3].image,
            sku: createdProducts[3].sku,
          },
        ],
        subtotal: createdProducts[3].price,
        shippingFee: 0,
        totalAmount: createdProducts[3].price,
        paymentMethod: 'card',
        paymentStatus: 'Paid',
        orderStatus: 'Shipped',
        trackingNumber: 'BLUEDART-882736',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      },
      {
        orderNumber: 'VK-61849201',
        customerName: 'Meera Nambiar',
        customerEmail: 'meera.nambiar@example.com',
        customerPhone: '+91 97412 89012',
        shippingAddress: {
          address: '77, Marine Drive',
          city: 'Kochi',
          state: 'Kerala',
          pin: '682011',
        },
        items: [
          {
            product: createdProducts[4]._id,
            productId: createdProducts[4].sku,
            name: createdProducts[4].name,
            price: createdProducts[4].price,
            qty: 1,
            image: createdProducts[4].image,
            sku: createdProducts[4].sku,
          },
          {
            product: createdProducts[2]._id,
            productId: createdProducts[2].sku,
            name: createdProducts[2].name,
            price: createdProducts[2].price,
            qty: 1,
            image: createdProducts[2].image,
            sku: createdProducts[2].sku,
          },
        ],
        subtotal: createdProducts[4].price + createdProducts[2].price,
        shippingFee: 0,
        totalAmount: createdProducts[4].price + createdProducts[2].price,
        paymentMethod: 'upi',
        paymentStatus: 'Paid',
        orderStatus: 'Processing',
        createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000),
      },
      {
        orderNumber: 'VK-50928174',
        customerName: 'Kavita Sen',
        customerEmail: 'kavita.sen@example.com',
        customerPhone: '+91 98301 44556',
        shippingAddress: {
          address: '12B, Salt Lake Sector 5',
          city: 'Kolkata',
          state: 'West Bengal',
          pin: '700091',
        },
        items: [
          {
            product: createdProducts[1]._id,
            productId: createdProducts[1].sku,
            name: createdProducts[1].name,
            price: createdProducts[1].price,
            qty: 1,
            image: createdProducts[1].image,
            sku: createdProducts[1].sku,
          },
        ],
        subtotal: createdProducts[1].price,
        shippingFee: 0,
        totalAmount: createdProducts[1].price,
        paymentMethod: 'cod',
        paymentStatus: 'Pending',
        orderStatus: 'Pending',
        createdAt: new Date(),
      },
    ];

    await Order.insertMany(sampleOrders);
    console.log(`✅ ${sampleOrders.length} Sample orders created for dashboard`);

    console.log('\n===========================================');
    console.log('🎉 DATABASE SEED COMPLETED SUCCESSFULLY!');
    console.log('Admin Credentials:');
    console.log('  Email:    admin@vastrakala.com');
    console.log('  Password: admin123');
    console.log('===========================================\n');
    process.exit();
  } catch (error) {
    console.error('❌ Error with data import:', error);
    process.exit(1);
  }
};

importData();
