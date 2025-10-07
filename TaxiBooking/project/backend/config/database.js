// backend/config/database.js
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

let pool;

export const connectDB = async () => {
  pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'taxi_booking',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });

  // Test connection
  const conn = await pool.getConnection();
  console.log(' Database connected');
  conn.release();
};

export const executeQuery = async (query, params = []) => {
  if (!pool) throw new Error('Database not initialized');
  const [results] = await pool.execute(query, params);
  return results;
};

export const executeTransaction = async (queries = []) => {
  if (!pool) throw new Error('Database not initialized');
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const results = [];
    for (const { query, params } of queries) {
      const [res] = await conn.execute(query, params || []);
      results.push(res);
    }
    await conn.commit();
    return results;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};
