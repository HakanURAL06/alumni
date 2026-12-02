const BaseStorageProvider = require('./BaseStorageProvider');

/**
 * MockStorageProvider
 * Zero-network in-memory storage provider for offline development and automated test suites.
 */
class MockStorageProvider extends BaseStorageProvider {
  constructor(options = {}) {
    super('mock');
    this.uploads = [];
    this.silent = options.silent !== undefined
      ? Boolean(options.silent)
      : process.env.NODE_ENV === 'test';
  }

  async upload(options = {}) {
    if (!options.file) {
      return {
        success: false,
        provider: this.name,
        error: 'MockStorageProvider: file payload is required.'
      };
    }

    const folder = String(options.folder || 'alumni-portal').replace(/^\/+|\/+$/g, '');
    const publicId = options.publicId
      ? `${folder}/${options.publicId}`
      : `${folder}/mock-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const resourceType = options.resourceType || 'auto';
    const url = `https://mock.cloudinary.local/${publicId}`;

    const record = {
      publicId,
      url,
      folder,
      resourceType,
      bytes: String(options.file).length,
      uploadedAt: new Date().toISOString()
    };

    this.uploads.push(record);

    if (!this.silent) {
      console.log(`[STORAGE:MOCK] Uploaded: ${url} (${record.bytes} bytes)`);
    }

    return {
      success: true,
      provider: this.name,
      url,
      publicId,
      resourceType,
      bytes: record.bytes,
      raw: record
    };
  }

  async delete(options = {}) {
    if (!options.publicId) {
      return {
        success: false,
        provider: this.name,
        error: 'MockStorageProvider: publicId is required.'
      };
    }

    const idx = this.uploads.findIndex((u) => u.publicId === options.publicId);
    if (idx !== -1) {
      this.uploads.splice(idx, 1);
    }

    return {
      success: true,
      provider: this.name,
      result: idx !== -1 ? 'ok' : 'not found'
    };
  }

  getUploads() {
    return this.uploads;
  }

  clearUploads() {
    this.uploads = [];
  }
}

module.exports = MockStorageProvider;
