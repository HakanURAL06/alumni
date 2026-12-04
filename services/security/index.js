const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
// Official Cloudflare Turnstile always-pass testing keys (https://developers.cloudflare.com/turnstile/troubleshooting/testing/)
const CLOUDFLARE_TEST_SITE_KEY = '1x00000000000000000000AA';
const CLOUDFLARE_TEST_SECRET_KEY = '1x0000000000000000000000000000000AA';

class BaseSecurityProvider {
  constructor(name = 'base') {
    this.name = name;
  }
  getSiteKey() {
    return '';
  }
  async verifyToken(_token, _remoteIp) {
    throw new Error('Not implemented');
  }
}

class MockSecurityProvider extends BaseSecurityProvider {
  constructor() {
    super('mock');
  }
  getSiteKey() {
    return CLOUDFLARE_TEST_SITE_KEY;
  }
  async verifyToken(token) {
    return {
      success: Boolean(token !== 'FORCE_FAIL'),
      provider: this.name,
      challengeTs: new Date().toISOString()
    };
  }
}

/**
 * CloudflareTurnstileProvider
 * Integrates with Cloudflare Turnstile server-side verification API (100% free bot protection).
 */
class CloudflareTurnstileProvider extends BaseSecurityProvider {
  constructor(config = {}) {
    super('cloudflare-turnstile');
    this.siteKey = String(config.siteKey ?? process.env.CLOUDFLARE_TURNSTILE_SITE_KEY ?? CLOUDFLARE_TEST_SITE_KEY).trim();
    this.secretKey = String(config.secretKey ?? process.env.CLOUDFLARE_TURNSTILE_SECRET_KEY ?? CLOUDFLARE_TEST_SECRET_KEY).trim();
    this.timeoutMs = Number(config.timeoutMs) || 8000;
    this.fetchFn = config.fetchFn || globalThis.fetch;
  }

  getSiteKey() {
    return this.siteKey;
  }

  isTestMode() {
    return this.secretKey === CLOUDFLARE_TEST_SECRET_KEY;
  }

  async verifyToken(token, remoteIp = '') {
    if (!token) {
      return {
        success: false,
        provider: this.name,
        error: 'Cloudflare Turnstile doğrulama tokenı eksik.'
      };
    }

    try {
      const formBody = new URLSearchParams({
        secret: this.secretKey,
        response: String(token)
      });
      if (remoteIp) formBody.set('remoteip', String(remoteIp));

      const opts = {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
        body: formBody.toString()
      };
      if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
        opts.signal = AbortSignal.timeout(this.timeoutMs);
      }

      const res = await this.fetchFn(TURNSTILE_VERIFY_URL, opts);
      const data = await res.json();
      return {
        success: Boolean(data.success),
        provider: this.name,
        testMode: this.isTestMode(),
        challengeTs: data.challenge_ts,
        hostname: data.hostname,
        errorCodes: data['error-codes'] || [],
        error: data.success ? undefined : `Cloudflare Turnstile doğrulaması başarısız: ${(data['error-codes'] || []).join(', ') || 'invalid-token'}`
      };
    } catch (err) {
      return {
        success: false,
        provider: this.name,
        error: `Cloudflare Turnstile ağ hatası: ${err.message}`
      };
    }
  }
}

function createSecurityProvider(options = {}) {
  const isTestRunner = process.env.NODE_ENV === 'test' || process.execArgv.includes('--test') || Boolean(process.env.NODE_TEST_CONTEXT);
  const requested = String(options.providerName || (isTestRunner ? 'mock' : (process.env.SECURITY_PROVIDER || 'cloudflare-turnstile'))).toLowerCase();
  if (requested === 'mock') return new MockSecurityProvider();
  return new CloudflareTurnstileProvider(options);
}

class SecurityService {
  constructor(options = {}) {
    this.provider = options.provider || createSecurityProvider(options);
  }

  setProvider(provider) {
    this.provider = provider;
  }

  getProvider() {
    return this.provider;
  }

  getSiteKey() {
    return this.provider.getSiteKey();
  }

  async verifyHuman(token, remoteIp = '') {
    return this.provider.verifyToken(token, remoteIp);
  }
}

const securityService = new SecurityService();

module.exports = {
  securityService,
  SecurityService,
  BaseSecurityProvider,
  MockSecurityProvider,
  CloudflareTurnstileProvider,
  createSecurityProvider,
  CLOUDFLARE_TEST_SITE_KEY,
  CLOUDFLARE_TEST_SECRET_KEY
};
