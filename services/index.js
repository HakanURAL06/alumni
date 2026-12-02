const mail = require('./mail');
const storage = require('./storage');

module.exports = {
  ...mail,
  ...storage,
  mail,
  storage
};
