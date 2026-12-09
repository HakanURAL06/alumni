/**
 * Production Bootstrapper (scripts/bootstrap.js)
 * 1. Runs idempotent PostgreSQL migrations (001..006) with startup retry
 * 2. Ensures production Admin account exists with hashed credentials (ADMIN_EMAIL / ADMIN_PASSWORD)
 * 3. Starts the hardened Express server on 0.0.0.0:$PORT with graceful SIGTERM/SIGINT shutdown
 */
const crypto = require('crypto');
const runMigrations = require('./migrate');

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runMigrationsWithRetry(maxAttempts = 5) {
  if (process.env.SKIP_AUTO_MIGRATE === 'true') {
    console.log('[BOOTSTRAP] SKIP_AUTO_MIGRATE=true — skipping automatic migrations.');
    return;
  }
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      await runMigrations({ exitOnError: false });
      return;
    } catch (err) {
      console.warn(`[BOOTSTRAP] Migration attempt ${attempt}/${maxAttempts} failed: ${err.message}`);
      if (attempt < maxAttempts) {
        await sleep(3000);
      } else {
        console.warn('[BOOTSTRAP] Proceeding without PostgreSQL migration (in-memory fallback active until DB is reachable).');
      }
    }
  }
}

async function ensureAdminAccount() {
  const db = require('../models/db');
  const User = require('../models/User');

  try {
    await db.query(
      "UPDATE users SET role = 'admin', account_status = 'active' WHERE LOWER(email) IN ('hakan@alumni.edu', 'admin@istanbul.edu.tr');"
    );

    const adminEmail = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const adminPassword = String(process.env.ADMIN_PASSWORD || '').trim();
    const adminName = String(process.env.ADMIN_NAME || 'Hakan Ural').trim();

    if (adminEmail && adminPassword) {
      const salt = crypto.randomBytes(16).toString('hex');
      const hash = User.hashPassword(adminPassword, salt);
      await db.query(
        `INSERT INTO users (name, department, graduation_year, email, role, account_status, password_hash, password_salt)
         VALUES ($1, $2, $3, $4, 'admin', 'active', $5, $6)
         ON CONFLICT (email) DO UPDATE SET
           role = 'admin',
           account_status = 'active',
           password_hash = EXCLUDED.password_hash,
           password_salt = EXCLUDED.password_salt,
           updated_at = CURRENT_TIMESTAMP;`,
        [adminName, 'Bilgisayar ve Bilişim Teknolojileri Fakültesi — Bilgisayar Bilimleri', 2024, adminEmail, hash, salt]
      );
      console.log(`[BOOTSTRAP] Production Admin verified: ${adminEmail}`);
    }
  } catch (err) {
    console.warn(`[BOOTSTRAP] Admin bootstrap skipped: ${err.message}`);
  }
}

async function start() {
  await runMigrationsWithRetry(5);
  await ensureAdminAccount();

  const app = require('../index');
  const PORT = process.env.PORT || 3000;

  if (
    process.env.NODE_ENV === 'production' &&
    (!process.env.SESSION_SECRET || process.env.SESSION_SECRET === 'iu-alumni-tracking-system-secret-key-2024')
  ) {
    console.warn('[SECURITY WARNING] Running in production with default SESSION_SECRET! Set a strong random SESSION_SECRET env var.');
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`[BOOTSTRAP] Alumni Tracking System listening on 0.0.0.0:${PORT} (env=${process.env.NODE_ENV || 'development'})`);
  });

  const gracefulShutdown = async (signal) => {
    console.log(`[SHUTDOWN] Received ${signal}. Closing HTTP server and DB pool...`);
    server.close(async () => {
      try {
        const db = require('../models/db');
        if (db && db.pool) await db.pool.end();
      } catch {
        // Ignore pool close errors
      }
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };

  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
}

start().catch((err) => {
  console.error('[BOOTSTRAP] Fatal startup error:', err);
  process.exit(1);
});
