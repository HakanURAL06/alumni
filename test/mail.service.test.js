const test = require('node:test');
const assert = require('node:assert');
const {
  MailService,
  MockMailProvider,
  MailtrapProvider,
  createMailProvider
} = require('../services/mail');

test('MailtrapProvider - resolves Sandbox endpoint when useSandbox is true', () => {
  const provider = new MailtrapProvider({
    apiToken: 'test-token-123',
    useSandbox: true,
    inboxId: '3456789'
  });

  assert.strictEqual(
    provider.getEndpointUrl(),
    'https://sandbox.api.mailtrap.io/api/send/3456789'
  );
});

test('MailtrapProvider - resolves Production Live Sending endpoint when useSandbox is false', () => {
  const provider = new MailtrapProvider({
    apiToken: 'test-token-123',
    useSandbox: false
  });

  assert.strictEqual(
    provider.getEndpointUrl(),
    'https://send.api.mailtrap.io/api/send'
  );
});

test('MailtrapProvider - sends properly formatted Mailtrap API request with Bearer token', async () => {
  let capturedUrl = null;
  let capturedOptions = null;

  const mockFetch = async (url, options) => {
    capturedUrl = url;
    capturedOptions = options;
    return {
      ok: true,
      status: 200,
      text: async () => JSON.stringify({
        success: true,
        message_ids: ['mt-msg-001']
      })
    };
  };

  const provider = new MailtrapProvider({
    apiToken: 'secret-mailtrap-token',
    useSandbox: true,
    inboxId: '987654',
    fetchFn: mockFetch
  });

  const result = await provider.send({
    from: { email: 'hello@demomailtrap.co', name: 'İÜ Mezun Sistemi' },
    to: [{ email: 'hakan@alumni.edu', name: 'Hakan Ural' }],
    subject: 'Hoş Geldiniz',
    text: 'Kaydınız oluşturuldu.',
    html: '<p>Kaydınız oluşturuldu.</p>',
    category: 'welcome'
  });

  assert.strictEqual(result.success, true);
  assert.strictEqual(result.provider, 'mailtrap');
  assert.strictEqual(result.mode, 'sandbox');
  assert.deepStrictEqual(result.messageIds, ['mt-msg-001']);
  assert.strictEqual(capturedUrl, 'https://sandbox.api.mailtrap.io/api/send/987654');
  assert.strictEqual(capturedOptions.method, 'POST');
  assert.strictEqual(capturedOptions.headers.Authorization, 'Bearer secret-mailtrap-token');
  assert.strictEqual(capturedOptions.headers['Content-Type'], 'application/json');

  const parsedBody = JSON.parse(capturedOptions.body);
  assert.strictEqual(parsedBody.from.email, 'hello@demomailtrap.co');
  assert.strictEqual(parsedBody.to[0].email, 'hakan@alumni.edu');
  assert.strictEqual(parsedBody.subject, 'Hoş Geldiniz');
  assert.strictEqual(parsedBody.category, 'welcome');
});

test('MailtrapProvider - handles missing API token, missing inboxId, and API error responses gracefully', async () => {
  const noTokenProvider = new MailtrapProvider({ apiToken: '', useSandbox: false });
  const res1 = await noTokenProvider.send({
    from: { email: 'a@b.com' },
    to: 'c@d.com',
    subject: 'Test',
    text: 'Body'
  });
  assert.strictEqual(res1.success, false);
  assert.ok(res1.error.includes('MAILTRAP_API_TOKEN'));

  const noInboxProvider = new MailtrapProvider({ apiToken: 'tok', useSandbox: true, inboxId: '' });
  const res2 = await noInboxProvider.send({
    from: { email: 'a@b.com' },
    to: 'c@d.com',
    subject: 'Test',
    text: 'Body'
  });
  assert.strictEqual(res2.success, false);
  assert.ok(res2.error.includes('MAILTRAP_INBOX_ID'));

  const errorProvider = new MailtrapProvider({
    apiToken: 'bad-token',
    useSandbox: false,
    fetchFn: async () => ({
      ok: false,
      status: 401,
      text: async () => JSON.stringify({ errors: ['Unauthorized'] })
    })
  });
  const res3 = await errorProvider.send({
    from: { email: 'a@b.com' },
    to: 'c@d.com',
    subject: 'Test',
    text: 'Body'
  });
  assert.strictEqual(res3.success, false);
  assert.strictEqual(res3.statusCode, 401);
  assert.ok(res3.error.includes('Unauthorized'));
});

test('createMailProvider - selects MailtrapProvider or MockMailProvider based on config', () => {
  const mt = createMailProvider({ providerName: 'mailtrap', apiToken: 'tok', useSandbox: false });
  assert.ok(mt instanceof MailtrapProvider);

  const mock = createMailProvider({ providerName: 'mock', silent: true });
  assert.ok(mock instanceof MockMailProvider);
});

test('MailService - dispatches domain emails using injected provider and supports runtime provider swap', async () => {
  const mockProvider = new MockMailProvider({ silent: true });
  const service = new MailService({
    provider: mockProvider,
    fromEmail: 'noreply@mezun.istanbul.edu.tr',
    fromName: 'İstanbul Üniversitesi Mezun Takip Sistemi',
    enableAuditLog: false
  });

  const welcomeRes = await service.sendWelcomeEmail({
    name: 'Ayşe Yılmaz',
    email: 'ayse@alumni.edu',
    role: 'alumni'
  });
  assert.strictEqual(welcomeRes.success, true);

  const pwdRes = await service.sendPasswordChangedEmail({
    name: 'Ayşe Yılmaz',
    email: 'ayse@alumni.edu'
  });
  assert.strictEqual(pwdRes.success, true);

  const statusRes = await service.sendAccountStatusEmail({
    name: 'Ayşe Yılmaz',
    email: 'ayse@alumni.edu'
  }, 'active');
  assert.strictEqual(statusRes.success, true);

  const appRes = await service.sendApplicationReceivedEmail({
    candidate: { name: 'Ayşe Yılmaz', email: 'ayse@alumni.edu' },
    job: { title: 'Backend Engineer', company: 'TechCorp' }
  });
  assert.strictEqual(appRes.success, true);

  const appStatusRes = await service.sendApplicationStatusEmail({
    candidate: { name: 'Ayşe Yılmaz', email: 'ayse@alumni.edu' },
    job: { title: 'Backend Engineer', company: 'TechCorp' },
    status: 'Accepted'
  });
  assert.strictEqual(appStatusRes.success, true);

  const annRes = await service.sendAnnouncementEmail({
    recipients: [{ email: 'ayse@alumni.edu', name: 'Ayşe Yılmaz' }],
    announcement: { title: 'Mezunlar Buluşması', content: 'Beyazıt yerleşkesinde buluşuyoruz.' }
  });
  assert.strictEqual(annRes.success, true);

  assert.strictEqual(mockProvider.getOutbox().length, 6);
  assert.ok(mockProvider.getOutbox()[0].html.includes('T.C. İSTANBUL ÜNİVERSİTESİ'));

  // Runtime swap to MailtrapProvider
  const mailtrapProvider = new MailtrapProvider({
    apiToken: 'tok-swap',
    useSandbox: false,
    fetchFn: async () => ({
      ok: true,
      status: 200,
      text: async () => JSON.stringify({ success: true, message_ids: ['swap-1'] })
    })
  });
  service.setProvider(mailtrapProvider);
  assert.strictEqual(service.getProvider().name, 'mailtrap');

  const liveRes = await service.sendMail({
    to: 'hakan@alumni.edu',
    subject: 'Mailtrap Swap Test',
    text: 'Merhaba'
  });
  assert.strictEqual(liveRes.success, true);
  assert.strictEqual(liveRes.provider, 'mailtrap');
  assert.deepStrictEqual(liveRes.messageIds, ['swap-1']);
});

test('Integration - Register and Forgot/Reset Password workflows dispatch emails via MailService', async () => {
  const app = require('../index');
  const User = require('../models/User');
  const { mailService } = require('../services/mail');

  const testOutboxProvider = new MockMailProvider({ silent: true });
  const originalProvider = mailService.getProvider();
  mailService.setProvider(testOutboxProvider);

  const server = app.listen(0);
  const { port } = server.address();
  let createdUserId = null;

  try {
    const testEmail = `mail.flow.${Date.now()}@alumni.edu`;

    // 1. Register new member -> triggers welcome email
    const regRes = await fetch(`http://127.0.0.1:${port}/api/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        name: 'Mail Test Üyesi',
        email: testEmail,
        password: 'InitialPassword123!',
        department: 'Computer Engineering',
        graduationYear: 2025,
        role: 'alumni'
      })
    });
    assert.strictEqual(regRes.status, 201);
    const regData = await regRes.json();
    createdUserId = regData?.user?.id || null;

    const welcomeMail = testOutboxProvider.getOutbox().find(
      (m) => m.category === 'welcome' && m.to.some((r) => r.email === testEmail)
    );
    assert.ok(welcomeMail, 'Registration must dispatch a welcome email');
    assert.ok(welcomeMail.html.includes('Üyelik Kaydınız Oluşturuldu'));

    // 2. Request password reset -> triggers password reset email with signed token link
    const forgotRes = await fetch(`http://127.0.0.1:${port}/api/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ email: testEmail })
    });
    assert.strictEqual(forgotRes.status, 200);
    const forgotData = await forgotRes.json();
    assert.strictEqual(forgotData.dispatched, true);

    const resetMail = testOutboxProvider.getOutbox().find(
      (m) => m.category === 'security_password_reset' && m.to.some((r) => r.email === testEmail)
    );
    assert.ok(resetMail, 'Forgot password must dispatch a password reset email');

    const tokenMatch = resetMail.text.match(/token=([^\s]+)/);
    assert.ok(tokenMatch && tokenMatch[1], 'Reset email must include a signed reset token link');
    const resetToken = decodeURIComponent(tokenMatch[1]);

    // 3. Submit new password using token -> updates password & sends security alert email
    const resetRes = await fetch(`http://127.0.0.1:${port}/api/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        token: resetToken,
        newPassword: 'ResetPassword999!',
        confirmPassword: 'ResetPassword999!'
      })
    });
    assert.strictEqual(resetRes.status, 200);

    const changedMail = testOutboxProvider.getOutbox().find(
      (m) => m.category === 'security_password_changed' && m.to.some((r) => r.email === testEmail)
    );
    assert.ok(changedMail, 'Resetting password must dispatch a password changed security alert email');

    // Newly registered user is blocked until approved by Admin
    const authBeforeApproval = await User.authenticate(testEmail, 'ResetPassword999!');
    assert.strictEqual(authBeforeApproval.success, false);
    assert.strictEqual(authBeforeApproval.status, 403);

    // After Admin approval, user can authenticate with the newly reset password
    await User.updateAccountStatus(createdUserId, 'active');
    const authAfterReset = await User.authenticate(testEmail, 'ResetPassword999!');
    assert.strictEqual(authAfterReset.success, true);
  } finally {
    if (createdUserId) {
      await User.delete(createdUserId).catch(() => {});
    }
    mailService.setProvider(originalProvider);
    await new Promise((resolve) => server.close(resolve));
  }
});
