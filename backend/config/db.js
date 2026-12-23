const mongoose = require('mongoose');
const { config } = require('./env');

let dbConnected = false;

async function connectDB() {
  if (!config.mongodbUri) {
    console.log('[SchemeSaathi DB] MONGODB_URI not set — running in Demo Mode (in-memory verified schemes).');
    dbConnected = false;
    return false;
  }

  try {
    await mongoose.connect(config.mongodbUri, {
      serverSelectionTimeoutMS: 4500,
    });
    dbConnected = true;
    console.log('[SchemeSaathi DB] Connected to MongoDB.');
    return true;
  } catch (err) {
    dbConnected = false;
    console.warn(`[SchemeSaathi DB] MongoDB unavailable (${err.message}). Falling back to Demo Mode.`);
    return false;
  }
}

function isDbConnected() {
  return dbConnected && mongoose.connection.readyState === 1;
}

module.exports = { connectDB, isDbConnected };
