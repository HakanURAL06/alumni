/**
 * BaseStorageProvider
 * Abstract contract for all outbound media/file storage providers (Cloudinary, S3, Mock).
 * Keeps controllers and domain models completely decoupled from third-party storage SDKs.
 */
class BaseStorageProvider {
  constructor(name = 'base') {
    this.name = name;
  }

  /**
   * Uploads a file (Data URI, remote URL, or base64 payload) to the storage provider.
   * @param {Object} _options
   * @returns {Promise<{ success: boolean, provider: string, url?: string, publicId?: string, format?: string, bytes?: number, raw?: any, error?: string }>}
   */
  async upload(_options) {
    throw new Error(`upload() is not implemented for storage provider "${this.name}"`);
  }

  /**
   * Deletes a previously uploaded asset by its provider public identifier.
   * @param {Object} _options
   * @returns {Promise<{ success: boolean, provider: string, result?: string, raw?: any, error?: string }>}
   */
  async delete(_options) {
    throw new Error(`delete() is not implemented for storage provider "${this.name}"`);
  }
}

module.exports = BaseStorageProvider;
