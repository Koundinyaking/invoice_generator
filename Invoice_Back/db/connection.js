require('dotenv').config();
const mysql = require('mysql2');

const dbName = process.env.DB_NAME || 'invoiceland';
const baseConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
};

// Connection pool (targets the app database) — used everywhere in the app.
const pool = mysql.createPool({
  ...baseConfig,
  database: dbName,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Create the database if it doesn't exist yet. Connects WITHOUT a database
// first, runs CREATE DATABASE IF NOT EXISTS, then the pool above can be used.
// This makes a fresh clone work with only MySQL + credentials — no manual setup.
const ensureDatabase = () =>
  new Promise((resolve, reject) => {
    const boot = mysql.createConnection(baseConfig);
    boot.query(
      `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
      (err) => {
        boot.end();
        if (err) return reject(err);
        console.log(`Database "${dbName}" is ready.`);
        resolve();
      }
    );
  });

module.exports = pool;
module.exports.ensureDatabase = ensureDatabase;
