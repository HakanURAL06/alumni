const express = require('express');
const router = express.Router();
const {
  mailService,
  storageService,
  jobFeedService,
  qrCodeService,
  geoService,
  currencyService,
  calendarService,
  securityService
} = require('../services');

/**
 * GET /api/services/status
 * Reports the active provider name for every outbound service in the platform.
 */
router.get('/status', (req, res) => {
  return res.status(200).json({
    services: {
      mail: { provider: mailService.getProvider()?.name || 'mock' },
      storage: { provider: storageService.getProvider()?.name || 'mock' },
      jobFeed: { provider: jobFeedService.getProvider()?.name || 'mock' },
      qrcode: { provider: qrCodeService.getProvider()?.name || 'quickchart' },
      geo: { provider: geoService.getProvider()?.name || 'mock' },
      currency: { provider: currencyService.getProvider()?.name || 'mock' },
      calendar: { provider: calendarService.getProvider()?.name || 'icalendar-google' },
      security: { provider: securityService.getProvider()?.name || 'mock' }
    }
  });
});

/**
 * GET /api/services/jobs/external
 * Fetches live external job postings from Remotive / Arbeitnow public APIs.
 */
router.get('/jobs/external', async (req, res) => {
  const search = String(req.query?.search || '').trim();
  const limit = Number(req.query?.limit) || 8;
  const bypassCache = req.query?.refresh === '1';
  const result = await jobFeedService.getLiveJobs({ search, limit, bypassCache });
  return res.status(result.success ? 200 : 502).json(result);
});

/**
 * GET /api/services/geo?q=Istanbul
 * Geocodes a location string via OpenStreetMap Nominatim.
 */
router.get('/geo', async (req, res) => {
  const q = String(req.query?.q || '').trim();
  if (!q) return res.status(400).json({ success: false, error: 'Location query (?q=) is required.' });
  const result = await geoService.resolveLocation(q);
  return res.status(result.success ? 200 : 404).json(result);
});

/**
 * GET /api/services/currency?amount=3000&from=USD&to=TRY
 * Converts salary or currency amounts using live ECB rates (Frankfurter API).
 */
router.get('/currency', async (req, res) => {
  const from = String(req.query?.from || 'USD').toUpperCase();
  const to = String(req.query?.to || 'TRY').toUpperCase();
  const amount = req.query?.amount !== undefined ? Number(req.query.amount) : null;

  if (amount !== null) {
    const result = await currencyService.convertAmount(amount, from, to);
    return res.status(result.success ? 200 : 400).json(result);
  }
  const rates = await currencyService.getRates(from);
  return res.status(rates.success ? 200 : 502).json(rates);
});

/**
 * GET /api/services/calendar/ics?title=...&date=...&location=...
 * Downloads an RFC 5545 .ics calendar invite file.
 */
router.get('/calendar/ics', (req, res) => {
  const title = String(req.query?.title || 'İstanbul Üniversitesi Etkinliği');
  const details = String(req.query?.details || 'İstanbul Üniversitesi Mezun Takip Sistemi');
  const location = String(req.query?.location || 'İstanbul Üniversitesi Beyazıt Yerleşkesi');
  const startDate = req.query?.date || new Date().toISOString();
  const ics = calendarService.buildIcsContent({ title, details, location, startDate });

  res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="iu-etkinlik.ics"');
  return res.status(200).send(ics);
});

/**
 * POST /api/services/security/verify
 * Verifies a Cloudflare Turnstile token via SecurityService.
 */
router.post('/security/verify', async (req, res) => {
  const token = String(req.body?.token || req.body?.['cf-turnstile-response'] || '').trim();
  const result = await securityService.verifyHuman(token, req.ip);
  return res.status(result.success ? 200 : 400).json(result);
});

module.exports = router;
