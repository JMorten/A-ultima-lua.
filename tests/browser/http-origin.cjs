const { URL } = require('node:url');

function isApplicationRequest(url, baseURL) {
  try {
    return new URL(url).origin === new URL(baseURL).origin;
  } catch {
    return false;
  }
}

module.exports = { isApplicationRequest };
