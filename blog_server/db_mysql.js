require("dotenv").config();
const mysql = require("mysql2/promise");

// Create a connection pool so we don't open/close connection on every request
// Pools automatically manage multiple connections and reuse them
const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || "localhost",
  user: process.env.MYSQL_USER || "root",
  password: process.env.MYSQL_PASSWORD || "", // XAMPP default is empty password
  database: process.env.MYSQL_DATABASE || "blog_mysql",
  port: process.env.MYSQL_PORT || 3306,
  waitForConnections: true, // Wait if all connections are busy
  connectionLimit: 10, // Max 10 simultaneous connections
  queueLimit: 0, // Unlimited queue (0 = no limit)
});

// Test the MySQL connection on startup
async function connectMySQL() {
  try {
    const conn = await pool.getConnection();
    console.log("✅ MySQL Connected");
    conn.release(); // Release connection back to pool immediately after test
  } catch (error) {
    console.error("❌ MySQL connection error:", error.message);
    process.exit(1);
  }
}

// Export both pool (for queries) and connectMySQL (for startup test)
module.exports = { pool, connectMySQL };
