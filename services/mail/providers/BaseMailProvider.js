/**
 * BaseMailProvider
 * Abstract contract that all outbound email providers must implement.
 * Ensures the Service Layer remains completely decoupled from third-party transports.
 */
class BaseMailProvider {
  constructor(name = 'base') {
    this.name = name;
  }

  /**
   * Normalizes recipient input into an array of { email, name? } objects.
   * @param {string|Object|Array<string|Object>} recipients
   * @returns {Array<{ email: string, name?: string }>}
   */
  normalizeRecipients(recipients) {
    if (!recipients) return [];
    const list = Array.isArray(recipients) ? recipients : [recipients];
    return list
      .map((item) => {
        if (typeof item === 'string') {
          const email = item.trim();
          return email ? { email } : null;
        }
        if (item && typeof item === 'object' && item.email) {
          const entry = { email: String(item.email).trim() };
          if (item.name) entry.name = String(item.name).trim();
          return entry;
        }
        return null;
      })
      .filter(Boolean);
  }

  /**
   * Dispatches an email payload via the concrete outbound provider.
   * @param {Object} mailPayload
   * @returns {Promise<{ success: boolean, provider: string, messageIds?: Array<string>, raw?: any, error?: string }>}
   */
  async send(_mailPayload) {
    throw new Error(`send() is not implemented for mail provider "${this.name}"`);
  }
}

module.exports = BaseMailProvider;
