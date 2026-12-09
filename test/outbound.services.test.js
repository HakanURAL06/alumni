const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../index');
const {
  JobFeedService,
  PublicJobFeedProvider,
  QRCodeService,
  GeoService,
  NominatimGeoProvider,
  CurrencyService,
  FrankfurterCurrencyProvider,
  CalendarService,
  SecurityService,
  CloudflareTurnstileProvider
} = require('../services');
const User = require('../models/User');
const JobPosting = require('../models/JobPosting');

describe('Outbound Free Services — Unit Tests', () => {
  it('JobFeedService returns normalized jobs from PublicJobFeedProvider (Remotive + Arbeitnow fallback)', async () => {
    const fakeFetch = async (url) => {
      if (url.includes('remotive.com')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            jobs: [
              {
                id: 901,
                title: 'Backend Node.js Developer',
                company_name: 'CloudWorks',
                candidate_required_location: 'Remote',
                job_type: 'full_time',
                salary: '$4,000 - $5,500',
                url: 'https://remotive.com/job/901',
                publication_date: '2026-12-04T10:00:00',
                description: '<p>Build Node.js APIs</p>'
              }
            ]
          })
        };
      }
      throw new Error('Unexpected URL');
    };

    const svc = new JobFeedService({ provider: new PublicJobFeedProvider({ fetchFn: fakeFetch }) });
    const res = await svc.getLiveJobs({ search: 'node', limit: 5 });
    assert.equal(res.success, true);
    assert.equal(res.provider, 'remotive');
    assert.equal(res.jobs.length, 1);
    assert.equal(res.jobs[0].company, 'CloudWorks');
    assert.equal(res.jobs[0].description, 'Build Node.js APIs');

    // Fallback to Arbeitnow when Remotive fails
    const fallbackFetch = async (url) => {
      if (url.includes('remotive.com')) throw new Error('Remotive 503');
      return {
        ok: true,
        status: 200,
        json: async () => ({
          data: [
            {
              slug: 'berlin-dev',
              title: 'Platform Engineer',
              company_name: 'EuroStack',
              location: 'Berlin',
              remote: true,
              url: 'https://www.arbeitnow.com/jobs/berlin-dev',
              created_at: 1764840000,
              description: '<p>Kubernetes & Node</p>'
            }
          ]
        })
      };
    };

    const fallbackSvc = new JobFeedService({ provider: new PublicJobFeedProvider({ fetchFn: fallbackFetch }) });
    const fbRes = await fallbackSvc.getLiveJobs({ limit: 3 });
    assert.equal(fbRes.success, true);
    assert.equal(fbRes.provider, 'arbeitnow');
    assert.equal(fbRes.jobs[0].title, 'Platform Engineer');
  });

  it('QRCodeService builds valid QuickChart Digital Alumni ID QR URLs', () => {
    const svc = new QRCodeService();
    const res = svc.getMemberCardQrUrl({ id: 42 }, 'https://mezun.istanbul.edu.tr');
    assert.equal(res.success, true);
    assert.equal(res.provider, 'quickchart');
    assert.equal(res.targetUrl, 'https://mezun.istanbul.edu.tr/users/42');
    assert.ok(res.qrImageUrl.startsWith('https://quickchart.io/qr?'));
    assert.ok(res.qrImageUrl.includes('mezun.istanbul.edu.tr'));
  });

  it('GeoService resolves locations via NominatimGeoProvider and caches results', async () => {
    let calls = 0;
    const fakeFetch = async () => {
      calls += 1;
      return {
        ok: true,
        status: 200,
        json: async () => [{ lat: '41.0119', lon: '28.9639', display_name: 'Beyazıt, Fatih, İstanbul, Türkiye' }]
      };
    };

    const svc = new GeoService({ provider: new NominatimGeoProvider({ fetchFn: fakeFetch }) });
    const first = await svc.resolveLocation('Beyazıt, İstanbul');
    const second = await svc.resolveLocation('Beyazıt, İstanbul');
    assert.equal(first.success, true);
    assert.equal(first.provider, 'nominatim');
    assert.equal(first.lat, 41.0119);
    assert.ok(first.mapUrl.includes('openstreetmap.org'));
    assert.equal(calls, 1, 'Second lookup should hit cache');
    assert.deepEqual(second, first);
  });

  it('CurrencyService converts salary amounts via FrankfurterCurrencyProvider', async () => {
    const fakeFetch = async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        base: 'USD',
        date: '2026-12-04',
        rates: { TRY: 35.5, EUR: 0.92, GBP: 0.79 }
      })
    });

    const svc = new CurrencyService({ provider: new FrankfurterCurrencyProvider({ fetchFn: fakeFetch }) });
    const res = await svc.convertAmount(2000, 'USD', 'TRY');
    assert.equal(res.success, true);
    assert.equal(res.provider, 'frankfurter');
    assert.equal(res.converted, 71000);
    assert.equal(res.rate, 35.5);
  });

  it('CalendarService builds valid Google Calendar links and RFC 5545 .ics files', () => {
    const svc = new CalendarService();
    const gcal = svc.buildGoogleCalendarUrl({
      title: 'Mezunlar Buluşması',
      details: 'Beyazıt Kampüsü',
      location: 'İstanbul',
      startDate: '2026-12-20T14:00:00Z'
    });
    assert.ok(gcal.startsWith('https://calendar.google.com/calendar/render?'));
    assert.ok(gcal.includes('Mezunlar'));

    const ics = svc.buildIcsContent({
      title: 'Mezunlar Buluşması',
      details: 'Beyazıt Kampüsü',
      location: 'İstanbul',
      startDate: '2026-12-20T14:00:00Z'
    });
    assert.ok(ics.includes('BEGIN:VCALENDAR'));
    assert.ok(ics.includes('BEGIN:VEVENT'));
    assert.ok(ics.includes('SUMMARY:Mezunlar Buluşması'));
    assert.ok(ics.includes('END:VCALENDAR'));
  });

  it('SecurityService verifies tokens via CloudflareTurnstileProvider', async () => {
    const fakeFetch = async (url, opts) => {
      assert.ok(url.includes('challenges.cloudflare.com/turnstile/v0/siteverify'));
      assert.equal(opts.method, 'POST');
      return {
        ok: true,
        status: 200,
        json: async () => ({ success: true, hostname: 'localhost', challenge_ts: '2026-12-04T12:00:00Z' })
      };
    };

    const provider = new CloudflareTurnstileProvider({
      siteKey: '1x00000000000000000000AA',
      secretKey: '1x0000000000000000000000000000000AA',
      fetchFn: fakeFetch
    });
    const svc = new SecurityService({ provider });
    assert.equal(svc.getSiteKey(), '1x00000000000000000000AA');

    const okRes = await svc.verifyHuman('valid-token', '127.0.0.1');
    assert.equal(okRes.success, true);
    assert.equal(okRes.provider, 'cloudflare-turnstile');

    const missingRes = await svc.verifyHuman('');
    assert.equal(missingRes.success, false);
  });
});

describe('Outbound Free Services — HTTP Integration Tests', () => {
  let server;
  let baseUrl;
  let adminCookie;

  before(async () => {
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        baseUrl = `http://127.0.0.1:${server.address().port}`;
        resolve();
      });
    });

    const users = await User.findAll();
    const adminUser = users.find((u) => u.role === 'admin') || { id: 1, name: 'Admin', email: 'admin@alumni.edu', role: 'admin', accountStatus: 'active' };
    const token = User.createSessionToken({
      id: adminUser.id,
      name: adminUser.name,
      email: adminUser.email,
      role: 'admin',
      accountStatus: 'active'
    });
    adminCookie = `session=${token}`;
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('GET /api/services/status returns all 8 active services without Discord/Telegram/Gemini', async () => {
    const res = await fetch(`${baseUrl}/api/services/status`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.ok(data.services);
    assert.deepEqual(
      Object.keys(data.services).sort(),
      ['calendar', 'currency', 'geo', 'jobFeed', 'mail', 'qrcode', 'security', 'storage']
    );
  });

  it('GET /api/services/jobs/external returns live/mock external jobs', async () => {
    const res = await fetch(`${baseUrl}/api/services/jobs/external?limit=3`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.ok(Array.isArray(data.jobs));
    assert.ok(data.jobs.length >= 1);
  });

  it('GET /api/services/geo resolves a location query and rejects empty query', async () => {
    const bad = await fetch(`${baseUrl}/api/services/geo`);
    assert.equal(bad.status, 400);

    const ok = await fetch(`${baseUrl}/api/services/geo?q=Istanbul`);
    assert.equal(ok.status, 200);
    const data = await ok.json();
    assert.equal(data.success, true);
    assert.ok(data.mapUrl.includes('openstreetmap.org'));
  });

  it('GET /api/services/currency converts USD to TRY', async () => {
    const res = await fetch(`${baseUrl}/api/services/currency?amount=1000&from=USD&to=TRY`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.equal(data.original, 1000);
    assert.ok(data.converted > 0);
  });

  it('GET /api/services/calendar/ics serves valid text/calendar file', async () => {
    const res = await fetch(`${baseUrl}/api/services/calendar/ics?title=Kariyer+Gunu&date=2026-12-22`);
    assert.equal(res.status, 200);
    assert.ok(res.headers.get('content-type').includes('text/calendar'));
    const body = await res.text();
    assert.ok(body.includes('BEGIN:VCALENDAR'));
    assert.ok(body.includes('SUMMARY:Kariyer Gunu'));
  });

  it('POST /api/services/security/verify validates Turnstile tokens', async () => {
    const okRes = await fetch(`${baseUrl}/api/services/security/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: 'mock-valid-token' })
    });
    assert.equal(okRes.status, 200);
    const okData = await okRes.json();
    assert.equal(okData.success, true);

    const failRes = await fetch(`${baseUrl}/api/services/security/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: 'FORCE_FAIL' })
    });
    assert.equal(failRes.status, 400);
  });

  it('POST /api/admin/jobs/sync imports external jobs and cleans them up afterward', async () => {
    const createdIds = [];
    try {
      const res = await fetch(`${baseUrl}/api/admin/jobs/sync`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Cookie: adminCookie
        },
        body: JSON.stringify({ limit: 1 })
      });
      assert.equal(res.status, 201);
      const data = await res.json();
      assert.equal(data.count, 1);
      assert.ok(Array.isArray(data.jobs));
      for (const j of data.jobs) {
        if (j && j.id) createdIds.push(j.id);
      }
      assert.ok(createdIds.length >= 1);
    } finally {
      for (const id of createdIds) {
        await JobPosting.delete(id).catch(() => {});
      }
    }
  });

  it('GET /profile/card renders the Digital Card with Profilim dropdown (Profil & Dijital Kart)', async () => {
    const res = await fetch(`${baseUrl}/profile/card`, {
      headers: { Accept: 'text/html', Cookie: adminCookie }
    });
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.ok(html.includes('Dijital Mezun Kimlik Kartı'));
    assert.ok(html.includes('nav-dropdown'));
    assert.ok(html.includes('href="/profile"'));
    assert.ok(html.includes('href="/profile/card"'));
    assert.ok(html.includes('Dijital Kart'));
  });

  it('Registration enforces Faculty/Department catalog, requires Admin approval, and GET /login redirects logged-in members safely to /profile', async () => {
    // 1. Invalid faculty + department is rejected with 400
    const badDeptRes = await fetch(`${baseUrl}/api/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        name: 'Geçersiz Bölüm Adayı',
        email: `invalid.dept.${Date.now()}@alumni.edu`,
        password: 'Password123!',
        confirmPassword: 'Password123!',
        faculty: 'Kafadan Uydurma Fakülte',
        department: 'Rastgele Bölüm',
        graduationYear: 2024,
        role: 'alumni'
      })
    });
    assert.equal(badDeptRes.status, 400);

    // 2. Valid IU Faculty + Department creates pending_verification account
    const email = `approval.flow.${Date.now()}@alumni.edu`;
    const regRes = await fetch(`${baseUrl}/api/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        name: 'Onay Test Adayı',
        email,
        password: 'Password123!',
        confirmPassword: 'Password123!',
        faculty: 'Bilgisayar ve Bilişim Teknolojileri Fakültesi',
        department: 'Bilgisayar Bilimleri',
        graduationYear: 2025,
        role: 'student'
      })
    });
    assert.equal(regRes.status, 201);
    const regData = await regRes.json();
    const userId = regData.user.id;
    assert.equal(regData.user.accountStatus, 'pending_verification');

    try {
      // 3. Cannot log in before Admin approval (403)
      const blockedLogin = await fetch(`${baseUrl}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email, password: 'Password123!' })
      });
      assert.equal(blockedLogin.status, 403);

      // 4. Admin approves user via POST /api/admin/users/:id/approve
      const approveRes = await fetch(`${baseUrl}/api/admin/users/${userId}/approve`, {
        method: 'POST',
        headers: { Accept: 'application/json', Cookie: adminCookie }
      });
      assert.equal(approveRes.status, 200);

      // 5. Approved user can now log in
      const okLogin = await fetch(`${baseUrl}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email, password: 'Password123!' })
      });
      assert.equal(okLogin.status, 200);
      const loginJson = await okLogin.json();
      assert.ok(loginJson.token);

      // 6. Logged-in non-admin visiting /login (e.g. from Sandbox email link) redirects to /profile (NOT /users -> 403)
      const emailLinkRes = await fetch(`${baseUrl}/login`, {
        headers: { Accept: 'text/html', Cookie: `session=${loginJson.token}` },
        redirect: 'manual'
      });
      assert.equal(emailLinkRes.status, 302);
      assert.equal(emailLinkRes.headers.get('location'), '/profile');
    } finally {
      await User.delete(userId).catch(() => {});
    }
  });

  it('Production security headers and /api/health/details endpoint are active', async () => {
    const res = await fetch(`${baseUrl}/api/health/details`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.headers.get('x-frame-options'), 'SAMEORIGIN');
    assert.equal(res.headers.get('x-powered-by'), null);
    const data = await res.json();
    assert.equal(data.status, 'ok');
    assert.ok(typeof data.uptime === 'number');
  });
});
