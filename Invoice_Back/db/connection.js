require('dotenv').config();
const mysql = require('mysql2');

// Use a connection pool so idle connections don't get dropped and
// concurrent requests can be served reliably.
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'invoiceland',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Verify connectivity once at startup (does not block the pool).
pool.getConnection((err, connection) => {
  if (err) {
    console.error('Error connecting to the database:', err.message);
    return;
  }
  console.log('Connected to the MySQL database.');
  connection.release();
});

module.exports = pool;
