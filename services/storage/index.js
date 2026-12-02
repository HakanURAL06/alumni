const storageService = require('./StorageService');
const { StorageService } = require('./StorageService');
const {
  BaseStorageProvider,
  MockStorageProvider,
  CloudinaryProvider,
  createStorageProvider
} = require('./providers');

module.exports = {
  storageService,
  StorageService,
  BaseStorageProvider,
  MockStorageProvider,
  CloudinaryProvider,
  createStorageProvider
};
