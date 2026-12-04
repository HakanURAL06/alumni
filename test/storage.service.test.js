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

test('Integration - POST /profile/avatar uploads avatar via StorageService and renders img on GET /profile', async () => {
  const app = require('../index');
  const User = require('../models/User');
  const { storageService } = require('../services/storage');

  const testStorageProvider = new MockStorageProvider({ silent: true });
  const originalProvider = storageService.getProvider();
  storageService.setProvider(testStorageProvider);

  const server = app.listen(0);
  const { port } = server.address();
  const existingBefore = await User.findById(1);
  const originalAvatarUrl = existingBefore ? existingBefore.avatarUrl : null;

  try {
    const token = User.createSessionToken({
      id: 1,
      name: 'Hakan Ural',
      email: 'hakan@alumni.edu',
      role: 'admin',
      accountStatus: 'active'
    });

    // 1. Upload profile photo via JSON API
    const uploadRes = await fetch(`http://127.0.0.1:${port}/api/profile/avatar`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Cookie: `session=${token}`
      },
      body: JSON.stringify({
        avatarData: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='
      })
    });
    assert.strictEqual(uploadRes.status, 200);
    const data = await uploadRes.json();
    assert.ok(data.avatarUrl.includes('alumni-portal/avatars/'));

    // 2. GET /profile renders the uploaded avatar image inside .profile-avatar-circle
    const profileRes = await fetch(`http://127.0.0.1:${port}/profile`, {
      headers: {
        Accept: 'text/html',
        Cookie: `session=${token}`
      }
    });
    assert.strictEqual(profileRes.status, 200);
    const html = await profileRes.text();
    assert.ok(html.includes(data.avatarUrl));
    assert.ok(html.includes('action="/profile/avatar"'));
  } finally {
    await User.update(1, { avatarUrl: originalAvatarUrl });
    storageService.setProvider(originalProvider);
    await new Promise((resolve) => server.close(resolve));
  }
});
