require("dotenv").config();
const mongoose = require("mongoose");

// Load MongoDB URL from environment variables
const dburl = process.env.DB_URL;

// If DB_URL is missing, crash early with a clear message
if (!dburl) {
  console.error("❌ DB_URL is not defined in .env file");
  process.exit(1);
}

// connectDB is called once at app startup
async function connectDB() {
  try {
    await mongoose.connect(dburl);
    console.log("✅ MongoDB Connected");
  } catch (error) {
    console.error("❌ MongoDB connection error:", error.message);
    process.exit(1);
  }
}

// Log when MongoDB disconnects unexpectedly
mongoose.connection.on("disconnected", () => {
  console.log("⚠️  MongoDB disconnected");
});

module.exports = connectDB;
