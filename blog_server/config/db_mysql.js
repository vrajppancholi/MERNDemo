// ─────────────────────────────────────────────
// FILE: config/db_mysql.js
// ─────────────────────────────────────────────
// MySQL connection using mysql2 with a pool.
// Pool = multiple connections managed automatically.
// Much better than opening/closing one connection per request.
// ─────────────────────────────────────────────

const mysql = require("mysql2/promise");

// Create pool using values from whichever .env file was loaded
const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || "localhost",
  user: process.env.MYSQL_USER || "root",
  password: process.env.MYSQL_PASSWORD || "",
  database: process.env.MYSQL_DATABASE || "blog_mysql",
  port: process.env.MYSQL_PORT || 3306,
  waitForConnections: true, // Queue requests if all connections are busy
  connectionLimit: 10, // Max 10 connections at once
  queueLimit: 0, // Unlimited queue
});

// Test the connection at startup — crash early if DB is unreachable
async function connectMySQL() {
  try {
    const conn = await pool.getConnection();
    console.log(
      `✅ MySQL Connected → ${process.env.MYSQL_HOST}/${process.env.MYSQL_DATABASE}`,
    );
    conn.release(); // Return connection to pool immediately — we just tested it
  } catch (error) {
    console.error("❌ MySQL connection failed:", error.message);
    process.exit(1);
  }
}

// Export both so app.js can test the connection and routes can run queries
module.exports = { pool, connectMySQL };
