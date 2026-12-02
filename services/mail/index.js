const mailService = require('./MailService');
const { MailService } = require('./MailService');
const {
  BaseMailProvider,
  MockMailProvider,
  MailtrapProvider,
  createMailProvider
} = require('./providers');

module.exports = {
  mailService,
  MailService,
  BaseMailProvider,
  MockMailProvider,
  MailtrapProvider,
  createMailProvider
};
