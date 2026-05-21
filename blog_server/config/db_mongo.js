// ─────────────────────────────────────────────
// FILE: config/db_mongo.js
// ─────────────────────────────────────────────
// MongoDB connection using Mongoose.
// Called once at app startup from app.js.
// ─────────────────────────────────────────────

const mongoose = require("mongoose");

async function connectMongo() {
  const dbUrl = process.env.DB_URL;

  // If DB_URL is missing from env file, crash early with clear message
  if (!dbUrl) {
    console.error("❌ DB_URL is not defined in your .env file");
    process.exit(1);
  }

  try {
    await mongoose.connect(dbUrl);
    console.log(`✅ MongoDB Connected → ${dbUrl}`);
  } catch (error) {
    console.error("❌ MongoDB connection failed:", error.message);
    process.exit(1);
  }

  // Warn if MongoDB drops connection unexpectedly (network issue etc.)
  mongoose.connection.on("disconnected", () => {
    console.warn("⚠️  MongoDB disconnected");
  });
}

module.exports = connectMongo;
