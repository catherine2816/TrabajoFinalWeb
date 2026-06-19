const path = require('path');

module.exports = {
  PORT: process.env.PORT || 3000,
  JWT_SECRET: process.env.JWT_SECRET || 'jwt_secret_purple_blue_accent_9988',
  DATA_FILE_PATH: path.join(__dirname, '../../data/submissions.json')
};
