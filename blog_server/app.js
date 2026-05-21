// ─────────────────────────────────────────────
// FILE: app.js
// ─────────────────────────────────────────────
// This is the entry point of the server.
// It loads the correct .env file FIRST (before anything else),
// then connects to databases, then starts listening for requests.
// ─────────────────────────────────────────────

// IMPORTANT: Load env config first — before any other require
// This sets process.env.* for all files loaded after this line
require("./config/env");

const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const connectMongo = require("./config/db_mongo");
const { connectMySQL } = require("./config/db_mysql");

// Import route files
const userRoute = require("./routes/users_api");
const employeeRoute = require("./routes/employees_api");

const app = express();

// ─── Middleware ────────────────────────────────────────
app.use(bodyParser.json()); // Parse JSON body from POST/PUT requests
app.use(cors()); // Allow React/frontend to call this API

// ─── Routes ───────────────────────────────────────────
// All user endpoints → /api/user/...
app.use("/api/user", userRoute);

// All employee endpoints → /api/employee/...
app.use("/api/employee", employeeRoute);

// Root health check — quick way to verify server is alive
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Server is running 🚀",
    environment: process.env.NODE_ENV,
    databases: "MongoDB + MySQL",
  });
});

// 404 handler — when no route matches the request
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global error handler — catches any errors thrown inside routes
app.use((err, req, res, next) => {
  console.error("💥 Unhandled error:", err.message);
  res.status(500).json({ success: false, message: "Internal server error" });
});

// ─── Start Server ──────────────────────────────────────
const PORT = process.env.PORT || 3000;

async function startServer() {
  await connectMongo(); // Connect MongoDB first
  await connectMySQL(); // Then connect MySQL

  app.listen(PORT, () => {
    console.log(`\n🚀 Server running on http://localhost:${PORT}`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV}`);
    console.log(`\n📋 User API    → http://localhost:${PORT}/api/user`);
    console.log(`📋 Employee API → http://localhost:${PORT}/api/employee\n`);
  });
}

startServer();
