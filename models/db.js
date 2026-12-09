/**
 * Database Connection Module (PostgreSQL Connection Pool)
 * Manages database pooling, query execution, and environment configuration.
 */

const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

// Basic .env file loader for standalone script / dev execution
const envPath = path.join(__dirname, '..', '.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf-8');
  for (const line of envContent.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const [key, ...values] = trimmed.split('=');
    const value = values.join('=').trim().replace(/^["']|["']$/g, '');
    if (key && !process.env[key.trim()]) {
      process.env[key.trim()] = value;
    }
  }
}

const connectionString =
  process.env.DATABASE_URL ||
  `postgres://${process.env.POSTGRES_USER || 'alumni_user'}:${process.env.POSTGRES_PASSWORD || 'alumni_password'}@${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || 5432}/${process.env.POSTGRES_DB || 'alumni_db'}`;

function resolveSslConfig(connStr) {
  const flag = String(process.env.DATABASE_SSL || '').trim().toLowerCase();
  if (flag === 'false' || flag === '0' || flag === 'disable') return false;
  if (flag === 'true' || flag === '1' || flag === 'require') return { rejectUnauthorized: false };
  const isProd = process.env.NODE_ENV === 'production';
  const isLocalHost = /@(localhost|127\.0\.0\.1|db)(:|\/)/i.test(String(connStr || ''));
  return (isProd && !isLocalHost) ? { rejectUnauthorized: false } : false;
}

const pool = new Pool({
  connectionString,
  ssl: resolveSslConfig(connectionString),
  max: Number(process.env.DB_POOL_MAX) || 10,
  idleTimeoutMillis: 10000,
  connectionTimeoutMillis: 8000,
  allowExitOnIdle: true
});

pool.on('error', (err) => {
  console.error('[DATABASE POOL ERROR]: Unexpected idle client error:', err.message);
});

const isTestRunner =
  process.env.NODE_ENV === 'test' ||
  process.execArgv.includes('--test') ||
  Boolean(process.env.NODE_TEST_CONTEXT);

module.exports = {
  pool,
  query: (text, params) => {
    if (isTestRunner && process.env.USE_LIVE_DB_IN_TESTS !== 'true') {
      return Promise.reject(new Error('Test mode: isolated in-memory store'));
    }
    return pool.query(text, params);
  }
};
