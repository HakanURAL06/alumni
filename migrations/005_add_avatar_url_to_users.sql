-- Migration 005: Add avatar_url column to users table for Cloudinary profile photo persistence
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS avatar_url TEXT;
