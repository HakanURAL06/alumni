const REMOTIVE_API_URL = 'https://remotive.com/api/remote-jobs';
const ARBEITNOW_API_URL = 'https://www.arbeitnow.com/api/job-board-api';

class BaseJobFeedProvider {
  constructor(name = 'base') {
    this.name = name;
  }

  async fetchJobs(_options = {}) {
    throw new Error(`fetchJobs() is not implemented for job feed provider "${this.name}"`);
  }
}

class MockJobFeedProvider extends BaseJobFeedProvider {
  constructor() {
    super('mock');
  }

  async fetchJobs(options = {}) {
    const limit = Math.min(Math.max(Number(options.limit) || 6, 1), 20);
    const search = String(options.search || '').trim().toLowerCase();
    const samples = [
      {
        externalId: 'mock-job-1',
        title: 'Senior Full-Stack Engineer (Node.js & PostgreSQL)',
        company: 'EuroTech Cloud',
        location: 'Remote / Istanbul',
        jobType: 'Remote',
        salary: '$5,500 - $7,000 / mo',
        url: 'https://remotive.com/remote-jobs',
        publishedAt: '2026-12-01',
        source: 'mock',
        description: 'Build scalable distributed web services with Node.js, Express, and PostgreSQL.'
      },
      {
        externalId: 'mock-job-2',
        title: 'Data Science & ML Intern',
        company: 'Bosphorus AI Labs',
        location: 'Istanbul, Turkey',
        jobType: 'Internship',
        salary: '€1,500 / mo',
        url: 'https://www.arbeitnow.com',
        publishedAt: '2026-12-02',
        source: 'mock',
        description: 'Work on NLP and analytics models alongside Istanbul University alumni engineers.'
      },
      {
        externalId: 'mock-job-3',
        title: 'DevOps & Cloud Platform Engineer',
        company: 'Anatolia Systems',
        location: 'Berlin / Remote',
        jobType: 'Full-time',
        salary: '€5,200 / mo',
        url: 'https://remotive.com/remote-jobs',
        publishedAt: '2026-12-03',
        source: 'mock',
        description: 'Manage Docker, Kubernetes, CI/CD pipelines, and cloud observability.'
      }
    ];

    const filtered = search
      ? samples.filter((j) => `${j.title} ${j.company} ${j.location}`.toLowerCase().includes(search))
      : samples;

    return {
      success: true,
      provider: this.name,
      jobs: filtered.slice(0, limit)
    };
  }
}

/**
 * PublicJobFeedProvider
 * Fetches real-time global tech/engineering jobs from free, no-key public APIs:
 * Primary: Remotive API (https://remotive.com/api/remote-jobs)
 * Fallback: Arbeitnow API (https://www.arbeitnow.com/api/job-board-api)
 */
class PublicJobFeedProvider extends BaseJobFeedProvider {
  constructor(config = {}) {
    super('remotive');
    this.timeoutMs = Number(config.timeoutMs) || 8000;
    this.fetchFn = config.fetchFn || globalThis.fetch;
  }

  async fetchFromRemotive({ search = '', limit = 8 } = {}) {
    const params = new URLSearchParams({ limit: String(limit) });
    if (search) params.set('search', search);
    const url = `${REMOTIVE_API_URL}?${params.toString()}`;
    const opts = { headers: { Accept: 'application/json' } };
    if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
      opts.signal = AbortSignal.timeout(this.timeoutMs);
    }

    const res = await this.fetchFn(url, opts);
    if (!res.ok) throw new Error(`Remotive HTTP ${res.status}`);
    const data = await res.json();
    const rawJobs = Array.isArray(data.jobs) ? data.jobs.slice(0, limit) : [];

    return rawJobs.map((j) => ({
      externalId: `remotive-${j.id}`,
      title: String(j.title || 'Open Position').slice(0, 140),
      company: String(j.company_name || 'Global Employer').slice(0, 100),
      location: String(j.candidate_required_location || 'Remote').slice(0, 100),
      jobType: String(j.job_type || '').toLowerCase().includes('intern') ? 'Internship' : 'Remote',
      salary: j.salary ? String(j.salary).slice(0, 80) : 'Competitive',
      url: j.url || 'https://remotive.com',
      publishedAt: j.publication_date ? String(j.publication_date).slice(0, 10) : new Date().toISOString().slice(0, 10),
      source: 'remotive',
      description: String(j.description || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 420)
    }));
  }

  async fetchFromArbeitnow({ search = '', limit = 8 } = {}) {
    const opts = { headers: { Accept: 'application/json' } };
    if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
      opts.signal = AbortSignal.timeout(this.timeoutMs);
    }
    const res = await this.fetchFn(ARBEITNOW_API_URL, opts);
    if (!res.ok) throw new Error(`Arbeitnow HTTP ${res.status}`);
    const data = await res.json();
    let rawJobs = Array.isArray(data.data) ? data.data : [];
    if (search) {
      const q = search.toLowerCase();
      rawJobs = rawJobs.filter((j) => `${j.title} ${j.company_name} ${j.location}`.toLowerCase().includes(q));
    }
    return rawJobs.slice(0, limit).map((j) => ({
      externalId: `arbeitnow-${j.slug}`,
      title: String(j.title || 'Open Position').slice(0, 140),
      company: String(j.company_name || 'Employer').slice(0, 100),
      location: String(j.location || (j.remote ? 'Remote' : 'Europe')).slice(0, 100),
      jobType: j.remote ? 'Remote' : 'Full-time',
      salary: 'Competitive',
      url: j.url || 'https://www.arbeitnow.com',
      publishedAt: j.created_at ? new Date(j.created_at * 1000).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10),
      source: 'arbeitnow',
      description: String(j.description || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 420)
    }));
  }

  async fetchJobs(options = {}) {
    const limit = Math.min(Math.max(Number(options.limit) || 8, 1), 20);
    const search = String(options.search || '').trim();

    try {
      const jobs = await this.fetchFromRemotive({ search, limit });
      return { success: true, provider: 'remotive', jobs };
    } catch (remotiveErr) {
      try {
        const jobs = await this.fetchFromArbeitnow({ search, limit });
        return { success: true, provider: 'arbeitnow', jobs };
      } catch (arbErr) {
        return {
          success: false,
          provider: 'remotive/arbeitnow',
          jobs: [],
          error: `Job feed unavailable: ${remotiveErr.message}; ${arbErr.message}`
        };
      }
    }
  }
}

function createJobFeedProvider(options = {}) {
  const isTestRunner = process.env.NODE_ENV === 'test' || process.execArgv.includes('--test') || Boolean(process.env.NODE_TEST_CONTEXT);
  const requested = String(options.providerName || (isTestRunner ? 'mock' : (process.env.JOB_FEED_PROVIDER || 'remotive'))).toLowerCase();
  if (requested === 'mock') return new MockJobFeedProvider();
  return new PublicJobFeedProvider(options);
}

class JobFeedService {
  constructor(options = {}) {
    this.provider = options.provider || createJobFeedProvider(options);
    this.cache = new Map();
    this.cacheTtlMs = Number(options.cacheTtlMs) || 5 * 60 * 1000;
  }

  setProvider(provider) {
    this.provider = provider;
    this.cache.clear();
  }

  getProvider() {
    return this.provider;
  }

  async getLiveJobs({ search = '', limit = 8, bypassCache = false } = {}) {
    const cacheKey = `${search.toLowerCase()}::${limit}`;
    const cached = this.cache.get(cacheKey);
    if (!bypassCache && cached && cached.expiresAt > Date.now()) {
      return { ...cached.data, cached: true };
    }

    const result = await this.provider.fetchJobs({ search, limit });
    if (result.success) {
      this.cache.set(cacheKey, { data: result, expiresAt: Date.now() + this.cacheTtlMs });
    }
    return { ...result, cached: false };
  }
}

const jobFeedService = new JobFeedService();

module.exports = {
  jobFeedService,
  JobFeedService,
  BaseJobFeedProvider,
  MockJobFeedProvider,
  PublicJobFeedProvider,
  createJobFeedProvider
};
