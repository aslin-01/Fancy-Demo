const dns = require('dns');
const mongoose = require('mongoose');

const LOCAL_FALLBACK_URI = 'mongodb://127.0.0.1:27017/ecommerce';

const connectDB = async () => {
  const primaryUri = process.env.MONGO_URI || LOCAL_FALLBACK_URI;
  const isRemote = !primaryUri.includes('127.0.0.1') && !primaryUri.includes('localhost');

  if (isRemote && primaryUri.startsWith('mongodb+srv://')) {
    try {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
    } catch {
      // Ignore if DNS servers cannot be overridden
    }
  }

  try {
    const conn = await mongoose.connect(primaryUri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`✅ MongoDB Connected: ${conn.connection.host} / ${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error(`❌ Primary MongoDB Connection Error: ${error.message}`);

    if (isRemote) {
      console.log('🔄 Attempting fallback to local MongoDB (127.0.0.1:27017)...');
      try {
        const localConn = await mongoose.connect(LOCAL_FALLBACK_URI, {
          serverSelectionTimeoutMS: 3000,
        });
        console.log(`✅ MongoDB Connected to Local Fallback: ${localConn.connection.host} / ${localConn.connection.name}`);
        return localConn;
      } catch (localError) {
        console.error(`❌ Local MongoDB Fallback Error: ${localError.message}`);
      }
    }

    console.warn('⚠️ Please ensure MongoDB is running locally on port 27017 or whitelist 0.0.0.0/0 in MongoDB Atlas.');
  }
};

module.exports = connectDB;
