const BaseStorageProvider = require('./BaseStorageProvider');
const MockStorageProvider = require('./MockStorageProvider');
const CloudinaryProvider = require('./CloudinaryProvider');

/**
 * Factory that instantiates the configured outbound media/file storage provider.
 *
 * Selection priority:
 * 1. Explicit `options.providerName`
 * 2. Automatic 'mock' when running inside `node --test` or `NODE_ENV=test`
 * 3. `process.env.STORAGE_PROVIDER` ('cloudinary' | 'mock')
 * 4. Automatic 'cloudinary' if CLOUDINARY_URL or CLOUDINARY_CLOUD_NAME is configured
 *
 * @param {Object} options
 * @returns {BaseStorageProvider}
 */
function createStorageProvider(options = {}) {
  const isTestRunner = process.env.NODE_ENV === 'test' || process.execArgv.includes('--test') || Boolean(process.env.NODE_TEST_CONTEXT);
  const envProvider = String(process.env.STORAGE_PROVIDER || '').trim().toLowerCase();
  const hasCloudinaryEnv = Boolean(process.env.CLOUDINARY_URL || process.env.CLOUDINARY_CLOUD_NAME);

  const requested = String(
    options.providerName ||
    (isTestRunner ? 'mock' : envProvider) ||
    (isTestRunner ? 'mock' : (hasCloudinaryEnv ? 'cloudinary' : 'mock'))
  ).toLowerCase();

  switch (requested) {
    case 'cloudinary':
      return new CloudinaryProvider(options);
    case 'mock':
    default:
      return new MockStorageProvider(options);
  }
}

module.exports = {
  BaseStorageProvider,
  MockStorageProvider,
  CloudinaryProvider,
  createStorageProvider
};
