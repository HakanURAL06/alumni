const crypto = require('crypto');
const BaseStorageProvider = require('./BaseStorageProvider');

const CLOUDINARY_API_BASE = 'https://api.cloudinary.com/v1_1';

/**
 * Parses a standard CLOUDINARY_URL string:
 * cloudinary://<api_key>:<api_secret>@<cloud_name>
 * @param {string} rawUrl
 * @returns {{ cloudName: string, apiKey: string, apiSecret: string } | null}
 */
function parseCloudinaryUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  const match = trimmed.match(/^cloudinary:\/\/([^:]+):([^@]+)@(.+)$/i);
  if (!match) return null;
  return {
    apiKey: decodeURIComponent(match[1]),
    apiSecret: decodeURIComponent(match[2]),
    cloudName: decodeURIComponent(match[3]).replace(/\/+$/, '')
  };
}

/**
 * CloudinaryProvider
 * Outbound Media & File Storage Provider integrating with the official Cloudinary REST API.
 * Uses Node.js native crypto (SHA-1 signed uploads) and native fetch (zero extra npm dependencies).
 */
class CloudinaryProvider extends BaseStorageProvider {
  /**
   * @param {Object} config
   * @param {string} [config.cloudinaryUrl] Standard CLOUDINARY_URL (cloudinary://key:secret@cloud)
   * @param {string} [config.cloudName] Cloudinary Cloud Name
   * @param {string} [config.apiKey] Cloudinary API Key
   * @param {string} [config.apiSecret] Cloudinary API Secret
   * @param {number} [config.timeoutMs] Request timeout in ms (default: 15000)
   * @param {Function} [config.fetchFn] Optional custom fetch implementation (for unit tests)
   */
  constructor(config = {}) {
    super('cloudinary');
    const parsedFromUrl = parseCloudinaryUrl(config.cloudinaryUrl ?? process.env.CLOUDINARY_URL ?? '');

    this.cloudName = String(
      config.cloudName ?? process.env.CLOUDINARY_CLOUD_NAME ?? parsedFromUrl?.cloudName ?? ''
    ).trim();
    this.apiKey = String(
      config.apiKey ?? process.env.CLOUDINARY_API_KEY ?? parsedFromUrl?.apiKey ?? ''
    ).trim();
    this.apiSecret = String(
      config.apiSecret ?? process.env.CLOUDINARY_API_SECRET ?? parsedFromUrl?.apiSecret ?? ''
    ).trim();

    this.timeoutMs = Number(config.timeoutMs) || 15000;
    this.fetchFn = config.fetchFn || globalThis.fetch;
  }

  /**
   * Computes a Cloudinary SHA-1 API signature for signed upload/destroy requests.
   * Parameters are sorted alphabetically, joined as key=value with '&', suffixed with apiSecret.
   * @param {Object} params
   * @returns {string}
   */
  signParams(params = {}) {
    const keys = Object.keys(params)
      .filter((k) => params[k] !== undefined && params[k] !== null && params[k] !== '')
      .sort();

    const toSign = keys.map((k) => `${k}=${params[k]}`).join('&') + this.apiSecret;
    return crypto.createHash('sha1').update(toSign).digest('hex');
  }

  /**
   * Resolves the Cloudinary REST upload endpoint URL.
   * @param {string} [resourceType='auto'] 'auto' | 'image' | 'raw' | 'video'
   * @returns {string}
   */
  getUploadUrl(resourceType = 'auto') {
    const safeType = encodeURIComponent(String(resourceType || 'auto').trim());
    return `${CLOUDINARY_API_BASE}/${encodeURIComponent(this.cloudName)}/${safeType}/upload`;
  }

  /**
   * Resolves the Cloudinary REST destroy endpoint URL.
   * @param {string} [resourceType='image']
   * @returns {string}
   */
  getDestroyUrl(resourceType = 'image') {
    const safeType = encodeURIComponent(String(resourceType || 'image').trim());
    return `${CLOUDINARY_API_BASE}/${encodeURIComponent(this.cloudName)}/${safeType}/destroy`;
  }

  /**
   * Uploads a file (Data URI, base64, or remote URL) to Cloudinary via signed POST request.
   * @param {Object} options
   */
  async upload(options = {}) {
    if (!this.cloudName || !this.apiKey || !this.apiSecret) {
      return {
        success: false,
        provider: this.name,
        error: 'CloudinaryProvider: CLOUDINARY_URL (or CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) is missing.'
      };
    }

    if (!options.file) {
      return {
        success: false,
        provider: this.name,
        error: 'CloudinaryProvider: file (Data URI or URL) is required.'
      };
    }

    if (typeof this.fetchFn !== 'function') {
      return {
        success: false,
        provider: this.name,
        error: 'CloudinaryProvider: Fetch API is not available in this Node.js runtime.'
      };
    }

    let resourceType = options.resourceType || 'auto';
    const fileStr = String(options.file).trim();
    const isPdf = /^data:application\/pdf/i.test(fileStr) || /\.pdf(\?.*)?$/i.test(fileStr);
    if (resourceType === 'auto' && isPdf) {
      // Cloudinary free-tier blocks public delivery of PDFs under image/upload (401 ACL).
      // Uploading PDFs under raw/upload ensures 200 OK public delivery.
      resourceType = 'raw';
    }
    const endpoint = this.getUploadUrl(resourceType);
    const timestamp = Math.floor(Date.now() / 1000);

    const signable = {
      timestamp,
      ...(options.folder ? { folder: String(options.folder).trim() } : {}),
      ...(options.publicId ? { public_id: String(options.publicId).trim() } : {})
    };

    const signature = this.signParams(signable);

    const formBody = new URLSearchParams();
    formBody.append('file', String(options.file));
    formBody.append('api_key', this.apiKey);
    formBody.append('timestamp', String(timestamp));
    formBody.append('signature', signature);
    if (signable.folder) formBody.append('folder', signable.folder);
    if (signable.public_id) formBody.append('public_id', signable.public_id);

    try {
      const fetchOptions = {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: 'application/json'
        },
        body: formBody.toString()
      };

      if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
        fetchOptions.signal = AbortSignal.timeout(this.timeoutMs);
      }

      const response = await this.fetchFn(endpoint, fetchOptions);
      const rawText = await response.text();
      let data = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        data = { rawText };
      }

      if (!response.ok || data.error) {
        const errMessage = data.error?.message || data.error || `HTTP ${response.status}`;
        return {
          success: false,
          provider: this.name,
          endpoint,
          statusCode: response.status,
          error: `Cloudinary API error: ${errMessage}`,
          raw: data
        };
      }

      return {
        success: true,
        provider: this.name,
        endpoint,
        statusCode: response.status,
        url: data.secure_url || data.url,
        publicId: data.public_id,
        resourceType: data.resource_type,
        format: data.format,
        bytes: data.bytes,
        width: data.width,
        height: data.height,
        raw: data
      };
    } catch (err) {
      return {
        success: false,
        provider: this.name,
        endpoint,
        error: `Cloudinary network error: ${err.message}`
      };
    }
  }

  /**
   * Deletes an uploaded asset from Cloudinary by publicId.
   * @param {Object} options
   */
  async delete(options = {}) {
    if (!this.cloudName || !this.apiKey || !this.apiSecret) {
      return {
        success: false,
        provider: this.name,
        error: 'CloudinaryProvider: Cloudinary credentials are missing.'
      };
    }

    if (!options.publicId) {
      return {
        success: false,
        provider: this.name,
        error: 'CloudinaryProvider: publicId is required.'
      };
    }

    const resourceType = options.resourceType || 'image';
    const endpoint = this.getDestroyUrl(resourceType);
    const timestamp = Math.floor(Date.now() / 1000);
    const publicId = String(options.publicId).trim();

    const signature = this.signParams({ public_id: publicId, timestamp });

    const formBody = new URLSearchParams();
    formBody.append('public_id', publicId);
    formBody.append('api_key', this.apiKey);
    formBody.append('timestamp', String(timestamp));
    formBody.append('signature', signature);

    try {
      const response = await this.fetchFn(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: 'application/json'
        },
        body: formBody.toString()
      });

      const rawText = await response.text();
      let data = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        data = { rawText };
      }

      if (!response.ok || data.error) {
        const errMessage = data.error?.message || data.error || `HTTP ${response.status}`;
        return {
          success: false,
          provider: this.name,
          statusCode: response.status,
          error: `Cloudinary delete error: ${errMessage}`,
          raw: data
        };
      }

      return {
        success: true,
        provider: this.name,
        statusCode: response.status,
        result: data.result || 'ok',
        raw: data
      };
    } catch (err) {
      return {
        success: false,
        provider: this.name,
        error: `Cloudinary network error: ${err.message}`
      };
    }
  }
}

CloudinaryProvider.parseCloudinaryUrl = parseCloudinaryUrl;

module.exports = CloudinaryProvider;
