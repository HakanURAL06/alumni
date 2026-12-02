const BaseMailProvider = require('./BaseMailProvider');

const MAILTRAP_SEND_URL = 'https://send.api.mailtrap.io/api/send';
const MAILTRAP_SANDBOX_BASE_URL = 'https://sandbox.api.mailtrap.io/api/send';

/**
 * MailtrapProvider
 * Outbound Email Provider integrating with the official Mailtrap Email API (docs.mailtrap.io).
 *
 * Supports both official Mailtrap modes:
 * - Sandbox (Email Testing): POST https://sandbox.api.mailtrap.io/api/send/{inbox_id}
 * - Production (Live Sending): POST https://send.api.mailtrap.io/api/send
 *
 * Uses Node.js native fetch (zero external runtime dependencies) with Bearer Token authentication.
 */
class MailtrapProvider extends BaseMailProvider {
  /**
   * @param {Object} config
   * @param {string} [config.apiToken] Mailtrap API Token (process.env.MAILTRAP_API_TOKEN)
   * @param {boolean} [config.useSandbox] True for Mailtrap Sandbox API, false for Live Sending API
   * @param {string|number} [config.inboxId] Numeric Mailtrap Sandbox Inbox ID (required when useSandbox=true)
   * @param {number} [config.timeoutMs] HTTP request timeout in milliseconds (default: 10000)
   * @param {Function} [config.fetchFn] Optional custom fetch implementation (for unit tests)
   */
  constructor(config = {}) {
    super('mailtrap');
    this.apiToken = config.apiToken ?? process.env.MAILTRAP_API_TOKEN ?? '';
    this.inboxId = config.inboxId ?? process.env.MAILTRAP_INBOX_ID ?? '';

    if (config.useSandbox !== undefined) {
      this.useSandbox = Boolean(config.useSandbox);
    } else if (process.env.MAILTRAP_USE_SANDBOX !== undefined) {
      this.useSandbox = String(process.env.MAILTRAP_USE_SANDBOX).toLowerCase() === 'true';
    } else {
      // Default to Sandbox mode when an inboxId is configured
      this.useSandbox = Boolean(this.inboxId);
    }

    this.timeoutMs = Number(config.timeoutMs) || 10000;
    this.fetchFn = config.fetchFn || globalThis.fetch;
  }

  /**
   * Resolves the target Mailtrap API endpoint URL based on Sandbox vs. Production mode.
   * @returns {string}
   */
  getEndpointUrl() {
    if (this.useSandbox) {
      if (!this.inboxId) {
        throw new Error('MailtrapProvider: MAILTRAP_INBOX_ID is required when MAILTRAP_USE_SANDBOX=true.');
      }
      return `${MAILTRAP_SANDBOX_BASE_URL}/${encodeURIComponent(String(this.inboxId).trim())}`;
    }
    return MAILTRAP_SEND_URL;
  }

  /**
   * Builds a Mailtrap API compliant JSON payload.
   * @param {Object} mailPayload
   * @returns {Object}
   */
  buildRequestBody(mailPayload = {}) {
    const to = this.normalizeRecipients(mailPayload.to);
    const cc = this.normalizeRecipients(mailPayload.cc);
    const bcc = this.normalizeRecipients(mailPayload.bcc);

    const from = (mailPayload.from && typeof mailPayload.from === 'object')
      ? {
          email: String(mailPayload.from.email || '').trim(),
          ...(mailPayload.from.name ? { name: String(mailPayload.from.name).trim() } : {})
        }
      : { email: String(mailPayload.from || '').trim() };

    const body = {
      from,
      to,
      subject: String(mailPayload.subject || ''),
      ...(mailPayload.text ? { text: String(mailPayload.text) } : {}),
      ...(mailPayload.html ? { html: String(mailPayload.html) } : {}),
      ...(mailPayload.category ? { category: String(mailPayload.category) } : {})
    };

    if (cc.length > 0) body.cc = cc;
    if (bcc.length > 0) body.bcc = bcc;

    return body;
  }

  /**
   * Sends an email via Mailtrap's HTTP REST API.
   * @param {Object} mailPayload
   * @returns {Promise<{ success: boolean, provider: string, mode: string, endpoint?: string, statusCode?: number, messageIds?: Array<string>, raw?: any, error?: string }>}
   */
  async send(mailPayload = {}) {
    const mode = this.useSandbox ? 'sandbox' : 'production';

    if (!this.apiToken) {
      return {
        success: false,
        provider: this.name,
        mode,
        error: 'MailtrapProvider: MAILTRAP_API_TOKEN is missing.'
      };
    }

    if (typeof this.fetchFn !== 'function') {
      return {
        success: false,
        provider: this.name,
        mode,
        error: 'MailtrapProvider: Fetch API is not available in this Node.js runtime.'
      };
    }

    let endpoint;
    try {
      endpoint = this.getEndpointUrl();
    } catch (err) {
      return {
        success: false,
        provider: this.name,
        mode,
        error: err.message
      };
    }

    const payload = this.buildRequestBody(mailPayload);
    if (!payload.from.email) {
      return {
        success: false,
        provider: this.name,
        mode,
        endpoint,
        error: 'MailtrapProvider: Sender email address (from.email) is required.'
      };
    }
    if (payload.to.length === 0) {
      return {
        success: false,
        provider: this.name,
        mode,
        endpoint,
        error: 'MailtrapProvider: At least one valid recipient (to) is required.'
      };
    }
    if (!payload.text && !payload.html) {
      return {
        success: false,
        provider: this.name,
        mode,
        endpoint,
        error: 'MailtrapProvider: Either text or html content is required.'
      };
    }

    try {
      const fetchOptions = {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.apiToken}`,
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(payload)
      };

      if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
        fetchOptions.signal = AbortSignal.timeout(this.timeoutMs);
      }

      const response = await this.fetchFn(endpoint, fetchOptions);
      let data = null;
      const rawText = await response.text();
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        data = { rawText };
      }

      if (!response.ok || data.success === false) {
        const errorDetails = Array.isArray(data.errors)
          ? data.errors.join('; ')
          : (data.error || data.message || `HTTP ${response.status}`);
        return {
          success: false,
          provider: this.name,
          mode,
          endpoint,
          statusCode: response.status,
          error: `Mailtrap API error: ${errorDetails}`,
          raw: data
        };
      }

      return {
        success: true,
        provider: this.name,
        mode,
        endpoint,
        statusCode: response.status,
        messageIds: Array.isArray(data.message_ids) ? data.message_ids : [],
        raw: data
      };
    } catch (err) {
      return {
        success: false,
        provider: this.name,
        mode,
        endpoint,
        error: `Mailtrap network error: ${err.message}`
      };
    }
  }
}

module.exports = MailtrapProvider;
