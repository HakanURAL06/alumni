const fs = require('fs');
const path = require('path');
const { createStorageProvider } = require('./providers');

const STORAGE_LOG_PATH = path.join(__dirname, '..', '..', 'logs', 'storage.logs');

/**
 * StorageService
 * Central Service Layer orchestrator for all outbound file/media uploads (avatars, CVs, banners).
 * Decouples controllers from concrete cloud storage providers (e.g. Cloudinary).
 */
class StorageService {
  constructor(options = {}) {
    this.provider = options.provider || createStorageProvider(options);
    const isTestRunner = process.env.NODE_ENV === 'test' || process.execArgv.includes('--test') || Boolean(process.env.NODE_TEST_CONTEXT);
    this.enableAuditLog = options.enableAuditLog !== undefined
      ? Boolean(options.enableAuditLog)
      : !isTestRunner;
  }

  setProvider(provider) {
    if (!provider || typeof provider.upload !== 'function') {
      throw new Error('StorageService.setProvider requires a valid provider with an upload() method.');
    }
    this.provider = provider;
  }

  getProvider() {
    return this.provider;
  }

  recordAuditLog(entry) {
    if (!this.enableAuditLog) return;
    try {
      const logDir = path.dirname(STORAGE_LOG_PATH);
      if (!fs.existsSync(logDir)) {
        fs.mkdirSync(logDir, { recursive: true });
      }
      const line = `[${new Date().toISOString()}] provider=${entry.provider} | action=${entry.action} | status=${entry.success ? 'OK' : 'FAILED'} | folder=${entry.folder || '-'} | publicId=${entry.publicId || '-'}${entry.url ? ` | url=${entry.url}` : ''}${entry.error ? ` | error="${entry.error}"` : ''}\n`;
      fs.appendFileSync(STORAGE_LOG_PATH, line, 'utf8');
    } catch {
      // Never block callers if audit logging fails
    }
  }

  /**
   * Core upload method delegating to the configured outbound storage provider.
   * Never throws; returns a structured result object.
   */
  async uploadFile(options = {}) {
    try {
      const result = await this.provider.upload(options);
      this.recordAuditLog({
        provider: result.provider || this.provider.name,
        action: 'upload',
        success: Boolean(result.success),
        folder: options.folder,
        publicId: result.publicId || options.publicId,
        url: result.url,
        error: result.error
      });
      return result;
    } catch (err) {
      const failure = {
        success: false,
        provider: this.provider?.name || 'unknown',
        error: err.message
      };
      this.recordAuditLog({
        provider: failure.provider,
        action: 'upload',
        success: false,
        folder: options.folder,
        error: failure.error
      });
      return failure;
    }
  }

  /**
   * Deletes an asset by publicId via the configured provider.
   */
  async deleteFile(options = {}) {
    try {
      const result = await this.provider.delete(options);
      this.recordAuditLog({
        provider: result.provider || this.provider.name,
        action: 'delete',
        success: Boolean(result.success),
        publicId: options.publicId,
        error: result.error
      });
      return result;
    } catch (err) {
      return {
        success: false,
        provider: this.provider?.name || 'unknown',
        error: err.message
      };
    }
  }

  // ==========================================================
  // Institutional Domain Storage Helpers
  // ==========================================================

  async uploadAvatar({ file, userId }) {
    return this.uploadFile({
      file,
      folder: 'alumni-portal/avatars',
      publicId: userId ? `user-${userId}-${Date.now()}` : undefined,
      resourceType: 'image'
    });
  }

  async uploadResume({ file, userId }) {
    return this.uploadFile({
      file,
      folder: 'alumni-portal/resumes',
      publicId: userId ? `cv-user-${userId}-${Date.now()}.pdf` : undefined,
      resourceType: 'raw'
    });
  }
}

const storageService = new StorageService();

module.exports = storageService;
module.exports.StorageService = StorageService;
