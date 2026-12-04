const mail = require('./mail');
const storage = require('./storage');
const jobFeed = require('./jobFeed');
const qrcode = require('./qrcode');
const geo = require('./geo');
const currency = require('./currency');
const calendar = require('./calendar');
const security = require('./security');

module.exports = {
  ...mail,
  ...storage,
  ...jobFeed,
  ...qrcode,
  ...geo,
  ...currency,
  ...calendar,
  ...security,
  mail,
  storage,
  jobFeed,
  qrcode,
  geo,
  currency,
  calendar,
  security
};
