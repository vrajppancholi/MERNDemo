// ─────────────────────────────────────────────
// FILE: config/env.js
// ─────────────────────────────────────────────
// This file auto-selects the correct .env file
// based on the APP_ENV variable passed in the command.
//
// How it works:
//   npm run dev        → loads .env.local
//   npm run start:prod → loads .env.production
//
// You NEVER need to manually change any file
// when switching between local and production.
// ─────────────────────────────────────────────

const path = require("path");
const dotenv = require("dotenv");

// Read APP_ENV from the command, default to "local" if not set
const environment = process.env.APP_ENV || "local";

// Build the path to the correct .env file
const envFile = path.resolve(__dirname, `../.env.${environment}`);

// Load the correct .env file
const result = dotenv.config({ path: envFile });

if (result.error) {
  console.error(`❌ Could not load env file: .env.${environment}`);
  console.error(`   Make sure the file exists at: ${envFile}`);
  process.exit(1);
}

console.log(
  `✅ Environment loaded: .env.${environment} (NODE_ENV=${process.env.NODE_ENV})`,
);

module.exports = environment;
