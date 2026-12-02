const BaseMailProvider = require('./BaseMailProvider');
const MockMailProvider = require('./MockMailProvider');
const MailtrapProvider = require('./MailtrapProvider');

/**
 * Factory that instantiates the configured outbound mail provider.
 *
 * Selection priority:
 * 1. Explicit `options.providerName`
 * 2. `process.env.MAIL_PROVIDER` ('mailtrap' | 'mock')
 * 3. Automatic fallback: 'mock' during `NODE_ENV=test`, or 'mailtrap' if MAILTRAP_API_TOKEN is set
 *
 * @param {Object} options
 * @returns {BaseMailProvider}
 */
function createMailProvider(options = {}) {
  const isTestRunner = process.env.NODE_ENV === 'test' || process.execArgv.includes('--test') || Boolean(process.env.NODE_TEST_CONTEXT);
  const envProvider = String(process.env.MAIL_PROVIDER || '').trim().toLowerCase();
  const requested = String(
    options.providerName ||
    (isTestRunner ? 'mock' : envProvider) ||
    (isTestRunner
      ? 'mock'
      : (process.env.MAILTRAP_API_TOKEN ? 'mailtrap' : 'mock'))
  ).toLowerCase();

  switch (requested) {
    case 'mailtrap':
      return new MailtrapProvider(options);
    case 'mock':
    default:
      return new MockMailProvider(options);
  }
}

module.exports = {
  BaseMailProvider,
  MockMailProvider,
  MailtrapProvider,
  createMailProvider
};
