const test = require('node:test');
const assert = require('node:assert/strict');
const { isApplicationRequest } = require('./browser/http-origin.cjs');

test('HTTP collector follows the configured application origin across ports', () => {
  for (const port of [4179, 4205, 4206, 4311]) {
    const base = 'http://127.0.0.1:' + port;
    assert.equal(isApplicationRequest(base + '/missing.png', base), true);
    assert.equal(isApplicationRequest('http://127.0.0.1:9999/other.png', base), false);
    assert.equal(isApplicationRequest('https://example.com/other.png', base), false);
    assert.equal(isApplicationRequest('data:image/png;base64,AA==', base), false);
    assert.equal(isApplicationRequest('invalid', base), false);
  }
});
