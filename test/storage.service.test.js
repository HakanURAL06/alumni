const test = require('node:test');
const assert = require('node:assert');
const crypto = require('crypto');
const {
  StorageService,
  MockStorageProvider,
  CloudinaryProvider,
  createStorageProvider
} = require('../services/storage');

test('CloudinaryProvider - parses CLOUDINARY_URL and resolves upload/destroy endpoints', () => {
  const provider = new CloudinaryProvider({
    cloudinaryUrl: 'cloudinary://123456789:super_secret_abc@iu-alumni-cloud'
  });

  assert.strictEqual(provider.cloudName, 'iu-alumni-cloud');
  assert.strictEqual(provider.apiKey, '123456789');
  assert.strictEqual(provider.apiSecret, 'super_secret_abc');
  assert.strictEqual(
    provider.getUploadUrl('image'),
    'https://api.cloudinary.com/v1_1/iu-alumni-cloud/image/upload'
  );
  assert.strictEqual(
    provider.getDestroyUrl('image'),
    'https://api.cloudinary.com/v1_1/iu-alumni-cloud/image/destroy'
  );
});

test('CloudinaryProvider - computes valid SHA-1 signature and uploads via signed POST', async () => {
  let capturedUrl = null;
  let capturedOptions = null;

  const mockFetch = async (url, options) => {
    capturedUrl = url;
    capturedOptions = options;
    return {
      ok: true,
      status: 200,
      text: async () => JSON.stringify({
        public_id: 'alumni-portal/avatars/user-1',
        secure_url: 'https://res.cloudinary.com/iu-alumni-cloud/image/upload/v1/alumni-portal/avatars/user-1.png',
        resource_type: 'image',
        format: 'png',
        bytes: 2048,
        width: 256,
        height: 256
      })
    };
  };

  const provider = new CloudinaryProvider({
    cloudName: 'iu-alumni-cloud',
    apiKey: 'key_999',
    apiSecret: 'secret_xyz',
    fetchFn: mockFetch
  });

  const expectedSig = crypto
    .createHash('sha1')
    .update('folder=alumni-portal/avatars&public_id=user-1&timestamp=1700000000secret_xyz')
    .digest('hex');
  assert.strictEqual(
    provider.signParams({ timestamp: 1700000000, folder: 'alumni-portal/avatars', public_id: 'user-1' }),
    expectedSig
  );

  const result = await provider.upload({
    file: 'data:image/png;base64,iVBORw0KGgo=',
    folder: 'alumni-portal/avatars',
    publicId: 'user-1',
    resourceType: 'image'
  });

  assert.strictEqual(result.success, true);
  assert.strictEqual(result.provider, 'cloudinary');
  assert.strictEqual(result.publicId, 'alumni-portal/avatars/user-1');
  assert.ok(result.url.startsWith('https://res.cloudinary.com/iu-alumni-cloud/'));
  assert.strictEqual(capturedUrl, 'https://api.cloudinary.com/v1_1/iu-alumni-cloud/image/upload');
  assert.strictEqual(capturedOptions.method, 'POST');
  assert.ok(capturedOptions.body.includes('api_key=key_999'));
  assert.ok(capturedOptions.body.includes('signature='));
});

test('CloudinaryProvider - handles missing credentials and API errors gracefully', async () => {
  const missingCreds = new CloudinaryProvider({ cloudName: '', apiKey: '', apiSecret: '' });
  const res1 = await missingCreds.upload({ file: 'https://example.com/a.jpg' });
  assert.strictEqual(res1.success, false);
  assert.ok(res1.error.includes('CLOUDINARY_URL'));

  const errorProvider = new CloudinaryProvider({
    cloudName: 'demo',
    apiKey: 'bad',
    apiSecret: 'bad',
    fetchFn: async () => ({
      ok: false,
      status: 401,
      text: async () => JSON.stringify({ error: { message: 'Invalid Signature' } })
    })
  });
  const res2 = await errorProvider.upload({ file: 'https://example.com/a.jpg' });
  assert.strictEqual(res2.success, false);
  assert.strictEqual(res2.statusCode, 401);
  assert.ok(res2.error.includes('Invalid Signature'));
});

test('createStorageProvider & StorageService - dispatches avatar/resume uploads and supports runtime provider swap', async () => {
  const mockProvider = createStorageProvider({ providerName: 'mock', silent: true });
  assert.ok(mockProvider instanceof MockStorageProvider);

  const cloudProvider = createStorageProvider({
    providerName: 'cloudinary',
    cloudinaryUrl: 'cloudinary://k:s@c'
  });
  assert.ok(cloudProvider instanceof CloudinaryProvider);

  const service = new StorageService({
    provider: mockProvider,
    enableAuditLog: false
  });

  const avatarRes = await service.uploadAvatar({
    file: 'data:image/png;base64,AAAA',
    userId: 1
  });
  assert.strictEqual(avatarRes.success, true);
  assert.ok(avatarRes.publicId.includes('alumni-portal/avatars/'));

  const resumeRes = await service.uploadResume({
    file: 'data:application/pdf;base64,BBBB',
    userId: 1
  });
  assert.strictEqual(resumeRes.success, true);
  assert.ok(resumeRes.publicId.includes('alumni-portal/resumes/'));
  assert.strictEqual(mockProvider.getUploads().length, 2);

  const delRes = await service.deleteFile({ publicId: avatarRes.publicId });
  assert.strictEqual(delRes.success, true);
  assert.strictEqual(mockProvider.getUploads().length, 1);
});
