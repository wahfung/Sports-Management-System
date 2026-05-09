const mysql = require('mysql2/promise');
const logger = require('./utils/logger');

const dbConfig = {
  host: process.env.DB_HOST || 'db',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'root123',
  database: process.env.DB_NAME || 'sports_db',
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4'
};

let pool = null;

function getPool() {
  if (!pool) {
    pool = mysql.createPool(dbConfig);
  }
  return pool;
}

async function query(sql, params) {
  const p = getPool();
  const [rows] = await p.query(sql, params);
  return rows;
}

async function rawQuery(sql) {
  const p = getPool();
  const [rows] = await p.query(sql);
  return rows;
}

async function waitForDB(retries = 30, delay = 2000) {
  for (let i = 0; i < retries; i++) {
    try {
      const conn = await mysql.createConnection({
        host: dbConfig.host,
        port: dbConfig.port,
        user: dbConfig.user,
        password: dbConfig.password,
        charset: 'utf8mb4'
      });
      await conn.end();
      logger.info('Database connection established');
      return;
    } catch (err) {
      logger.info(`Waiting for database... attempt ${i + 1}/${retries}`);
      await new Promise(r => setTimeout(r, delay));
    }
  }
  throw new Error('Database connection failed after retries');
}

module.exports = { getPool, query, rawQuery, waitForDB };
