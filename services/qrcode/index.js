/**
 * QRCodeService (Outbound QuickChart QR API — 100% Free, Zero API Key)
 * Generates scannable Digital Istanbul University Alumni ID QR codes.
 */
class BaseQrProvider {
  constructor(name = 'base') {
    this.name = name;
  }
  buildQrUrl(_data, _options) {
    throw new Error('Not implemented');
  }
}

class QuickChartQrProvider extends BaseQrProvider {
  constructor() {
    super('quickchart');
  }

  buildQrUrl(data, options = {}) {
    const size = Math.min(Math.max(Number(options.size) || 180, 80), 500);
    const dark = String(options.dark || '094A2E').replace('#', '');
    const light = String(options.light || 'FFFFFF').replace('#', '');
    const params = new URLSearchParams({
      text: String(data || ''),
      size: String(size),
      dark,
      light,
      margin: '2',
      ecLevel: 'M'
    });
    return `https://quickchart.io/qr?${params.toString()}`;
  }
}

class QRCodeService {
  constructor(options = {}) {
    this.provider = options.provider || new QuickChartQrProvider();
  }

  getProvider() {
    return this.provider;
  }

  getMemberCardQrUrl(user = {}, baseUrl = process.env.APP_URL || 'http://localhost:3000') {
    const id = user.id || user.userId || 0;
    const payload = `${String(baseUrl).replace(/\/+$/, '')}/users/${id}`;
    return {
      success: true,
      provider: this.provider.name,
      targetUrl: payload,
      qrImageUrl: this.provider.buildQrUrl(payload, { size: 170, dark: '094A2E' })
    };
  }
}

const qrCodeService = new QRCodeService();

module.exports = {
  qrCodeService,
  QRCodeService,
  BaseQrProvider,
  QuickChartQrProvider
};
