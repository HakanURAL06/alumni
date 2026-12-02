const BaseMailProvider = require('./BaseMailProvider');

/**
 * MockMailProvider
 * Zero-network outbound mail adapter for local offline development and automated test suites.
 * Captures dispatched emails in an inspectable in-memory outbox instead of making external HTTP calls.
 */
class MockMailProvider extends BaseMailProvider {
  constructor(options = {}) {
    super('mock');
    this.outbox = [];
    this.silent = options.silent !== undefined
      ? Boolean(options.silent)
      : process.env.NODE_ENV === 'test';
  }

  async send(mailPayload = {}) {
    const to = this.normalizeRecipients(mailPayload.to);
    if (to.length === 0) {
      return {
        success: false,
        provider: this.name,
        error: 'At least one valid recipient (to) is required.'
      };
    }

    const messageId = `mock-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const record = {
      messageId,
      from: mailPayload.from,
      to,
      cc: this.normalizeRecipients(mailPayload.cc),
      bcc: this.normalizeRecipients(mailPayload.bcc),
      subject: mailPayload.subject || '',
      text: mailPayload.text || '',
      html: mailPayload.html || '',
      category: mailPayload.category || 'general',
      sentAt: new Date().toISOString()
    };

    this.outbox.push(record);

    if (!this.silent) {
      const recipients = to.map((r) => r.email).join(', ');
      console.log(`[MAIL:MOCK] To: ${recipients} | Subject: "${record.subject}" | ID: ${messageId}`);
    }

    return {
      success: true,
      provider: this.name,
      messageIds: [messageId],
      raw: record
    };
  }

  getOutbox() {
    return this.outbox;
  }

  clearOutbox() {
    this.outbox = [];
  }
}

module.exports = MockMailProvider;
