const FRANKFURTER_API_URL = 'https://api.frankfurter.app/latest';

class BaseCurrencyProvider {
  constructor(name = 'base') {
    this.name = name;
  }
  async getRates(_baseCurrency) {
    throw new Error('Not implemented');
  }
}

class MockCurrencyProvider extends BaseCurrencyProvider {
  constructor() {
    super('mock');
  }
  async getRates(baseCurrency = 'USD') {
    const base = String(baseCurrency || 'USD').toUpperCase();
    const table = {
      USD: { TRY: 35.0, EUR: 0.92, GBP: 0.79, USD: 1 },
      EUR: { TRY: 38.0, USD: 1.09, GBP: 0.86, EUR: 1 },
      GBP: { TRY: 44.0, USD: 1.27, EUR: 1.16, GBP: 1 },
      TRY: { USD: 0.0285, EUR: 0.0263, GBP: 0.0227, TRY: 1 }
    };
    return {
      success: true,
      provider: this.name,
      base,
      date: '2026-12-04',
      rates: table[base] || table.USD
    };
  }
}

/**
 * FrankfurterCurrencyProvider (European Central Bank rates — 100% Free, Zero API Key)
 */
class FrankfurterCurrencyProvider extends BaseCurrencyProvider {
  constructor(config = {}) {
    super('frankfurter');
    this.timeoutMs = Number(config.timeoutMs) || 6000;
    this.fetchFn = config.fetchFn || globalThis.fetch;
  }

  async getRates(baseCurrency = 'USD') {
    const base = String(baseCurrency || 'USD').toUpperCase();
    const targets = ['TRY', 'USD', 'EUR', 'GBP'].filter((c) => c !== base).join(',');
    try {
      const url = `${FRANKFURTER_API_URL}?from=${encodeURIComponent(base)}&to=${encodeURIComponent(targets)}`;
      const opts = { headers: { Accept: 'application/json' } };
      if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
        opts.signal = AbortSignal.timeout(this.timeoutMs);
      }
      const res = await this.fetchFn(url, opts);
      if (!res.ok) return { success: false, provider: this.name, error: `Frankfurter HTTP ${res.status}` };
      const data = await res.json();
      return {
        success: true,
        provider: this.name,
        base: data.base || base,
        date: data.date || '',
        rates: { [base]: 1, ...(data.rates || {}) }
      };
    } catch (err) {
      return { success: false, provider: this.name, error: `Currency network error: ${err.message}` };
    }
  }
}

function createCurrencyProvider(options = {}) {
  const isTestRunner = process.env.NODE_ENV === 'test' || process.execArgv.includes('--test') || Boolean(process.env.NODE_TEST_CONTEXT);
  const requested = String(options.providerName || (isTestRunner ? 'mock' : (process.env.CURRENCY_PROVIDER || 'frankfurter'))).toLowerCase();
  return requested === 'mock' ? new MockCurrencyProvider() : new FrankfurterCurrencyProvider(options);
}

class CurrencyService {
  constructor(options = {}) {
    this.provider = options.provider || createCurrencyProvider(options);
    this.cache = new Map();
    this.cacheTtlMs = 30 * 60 * 1000;
  }

  getProvider() {
    return this.provider;
  }

  async getRates(base = 'USD') {
    const key = String(base || 'USD').toUpperCase();
    const cached = this.cache.get(key);
    if (cached && cached.expiresAt > Date.now()) return cached.data;
    const result = await this.provider.getRates(key);
    if (result.success) {
      this.cache.set(key, { data: result, expiresAt: Date.now() + this.cacheTtlMs });
    }
    return result;
  }

  async convertAmount(amount, from = 'USD', to = 'TRY') {
    const num = Number(amount);
    if (!Number.isFinite(num) || num <= 0) {
      return { success: false, error: 'Valid positive amount is required.' };
    }
    const src = String(from || 'USD').toUpperCase();
    const dst = String(to || 'TRY').toUpperCase();
    const rateRes = await this.getRates(src);
    if (!rateRes.success || !rateRes.rates?.[dst]) {
      return { success: false, provider: rateRes.provider, error: rateRes.error || 'Rate unavailable.' };
    }
    const converted = Math.round(num * rateRes.rates[dst]);
    return {
      success: true,
      provider: rateRes.provider,
      from: src,
      to: dst,
      rate: rateRes.rates[dst],
      original: num,
      converted,
      date: rateRes.date
    };
  }
}

const currencyService = new CurrencyService();

module.exports = {
  currencyService,
  CurrencyService,
  BaseCurrencyProvider,
  MockCurrencyProvider,
  FrankfurterCurrencyProvider,
  createCurrencyProvider
};
