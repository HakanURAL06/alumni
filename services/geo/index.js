const NOMINATIM_SEARCH_URL = 'https://nominatim.openstreetmap.org/search';

class BaseGeoProvider {
  constructor(name = 'base') {
    this.name = name;
  }
  async geocode(_query) {
    throw new Error('Not implemented');
  }
}

class MockGeoProvider extends BaseGeoProvider {
  constructor() {
    super('mock');
  }
  async geocode(query = '') {
    const q = String(query || '').trim();
    if (!q) return { success: false, provider: this.name, error: 'Location query is required.' };
    return {
      success: true,
      provider: this.name,
      query: q,
      displayName: `${q} (Istanbul University Verified Location)`,
      lat: 41.0119,
      lon: 28.9639,
      mapUrl: 'https://www.openstreetmap.org/?mlat=41.0119&mlon=28.9639#map=12/41.0119/28.9639'
    };
  }
}

/**
 * NominatimGeoProvider (OpenStreetMap Nominatim — 100% Free, Zero API Key)
 */
class NominatimGeoProvider extends BaseGeoProvider {
  constructor(config = {}) {
    super('nominatim');
    this.timeoutMs = Number(config.timeoutMs) || 6000;
    this.fetchFn = config.fetchFn || globalThis.fetch;
  }

  async geocode(query = '') {
    const q = String(query || '').trim();
    if (!q || q.toLowerCase() === 'remote' || q.toLowerCase() === 'uzaktan') {
      return { success: false, provider: this.name, error: 'Physical location query required.' };
    }
    try {
      const params = new URLSearchParams({ q, format: 'json', limit: '1' });
      const opts = {
        headers: {
          Accept: 'application/json',
          'User-Agent': 'IstanbulUniversityAlumniPortal/1.0 (alumni@istanbul.edu.tr)'
        }
      };
      if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
        opts.signal = AbortSignal.timeout(this.timeoutMs);
      }
      const res = await this.fetchFn(`${NOMINATIM_SEARCH_URL}?${params.toString()}`, opts);
      if (!res.ok) return { success: false, provider: this.name, error: `Nominatim HTTP ${res.status}` };
      const rows = await res.json();
      if (!Array.isArray(rows) || rows.length === 0) {
        return { success: false, provider: this.name, error: 'Location not found.' };
      }
      const top = rows[0];
      const lat = Number(top.lat);
      const lon = Number(top.lon);
      return {
        success: true,
        provider: this.name,
        query: q,
        displayName: top.display_name,
        lat,
        lon,
        mapUrl: `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=12/${lat}/${lon}`
      };
    } catch (err) {
      return { success: false, provider: this.name, error: `Geo network error: ${err.message}` };
    }
  }
}

function createGeoProvider(options = {}) {
  const isTestRunner = process.env.NODE_ENV === 'test' || process.execArgv.includes('--test') || Boolean(process.env.NODE_TEST_CONTEXT);
  const requested = String(options.providerName || (isTestRunner ? 'mock' : (process.env.GEO_PROVIDER || 'nominatim'))).toLowerCase();
  return requested === 'mock' ? new MockGeoProvider() : new NominatimGeoProvider(options);
}

class GeoService {
  constructor(options = {}) {
    this.provider = options.provider || createGeoProvider(options);
    this.cache = new Map();
  }

  getProvider() {
    return this.provider;
  }

  async resolveLocation(query = '') {
    const key = String(query || '').trim().toLowerCase();
    if (!key) return { success: false, provider: this.provider.name, error: 'Empty location' };
    if (this.cache.has(key)) return this.cache.get(key);
    const result = await this.provider.geocode(query);
    if (result.success) this.cache.set(key, result);
    return result;
  }
}

const geoService = new GeoService();

module.exports = {
  geoService,
  GeoService,
  BaseGeoProvider,
  MockGeoProvider,
  NominatimGeoProvider,
  createGeoProvider
};
