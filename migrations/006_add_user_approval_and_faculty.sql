-- Migration 006: Persist user role, account_status (admin approval), faculty, profile metadata & credentials in PostgreSQL
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS role VARCHAR(30) DEFAULT 'alumni',
  ADD COLUMN IF NOT EXISTS account_status VARCHAR(40) DEFAULT 'active',
  ADD COLUMN IF NOT EXISTS faculty VARCHAR(150),
  ADD COLUMN IF NOT EXISTS title VARCHAR(150),
  ADD COLUMN IF NOT EXISTS company VARCHAR(150),
  ADD COLUMN IF NOT EXISTS student_number VARCHAR(40),
  ADD COLUMN IF NOT EXISTS linkedin_url VARCHAR(300),
  ADD COLUMN IF NOT EXISTS is_mentor BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS password_hash VARCHAR(256),
  ADD COLUMN IF NOT EXISTS password_salt VARCHAR(64);
