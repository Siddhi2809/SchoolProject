// lib/db.js (updated: Add connection pooling for Railway stability)
import mysql from 'mysql2/promise';

export async function connectDB() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT || 3306,
    connectionLimit: 10, // Pool for better Railway performance
    waitForConnections: true,
    queueLimit: 0
  });
  return pool;
}
