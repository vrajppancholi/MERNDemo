const path = require("path");

// ─────────────────────────────────────────────────────────────────────────────
// config.js — Single source of truth for all environment config
//
// How it works:
//   npm run dev   → loads .env.local   (NODE_ENV=local)
//   npm start     → loads .env.production (NODE_ENV=production)
//
// You NEVER need to manually change any file when switching environments.
// Just use the correct npm script and this file handles everything.
// ─────────────────────────────────────────────────────────────────────────────

// Read NODE_ENV from process (set by npm script via cross-env)
const env = process.env.NODE_ENV || "local";

// Map environment name to the correct .env file
const envFileMap = {
  local: ".env.local",
  production: ".env.production",
};

const envFile = envFileMap[env] || ".env.local";

// Load the correct .env file using dotenv
require("dotenv").config({
  path: path.resolve(process.cwd(), envFile),
});

console.log(`🌍 Environment : ${env.toUpperCase()}`);
console.log(`📄 Config file : ${envFile}`);

// Export all config values from one place
// All other files import from here — never from process.env directly
const config = {
  env,

  server: {
    port: process.env.PORT || 5000,
  },

  mongo: {
    url: process.env.DB_URL,
  },

  mysql: {
    host: process.env.MYSQL_HOST || "localhost",
    user: process.env.MYSQL_USER || "root",
    password: process.env.MYSQL_PASSWORD || "",
    database: process.env.MYSQL_DATABASE || "blog_mysql",
    port: Number(process.env.MYSQL_PORT) || 3306,
  },
};

// Crash early if critical config is missing
if (!config.mongo.url) {
  console.error("❌ DB_URL is missing in", envFile);
  process.exit(1);
}

module.exports = config;
