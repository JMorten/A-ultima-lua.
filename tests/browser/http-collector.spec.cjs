const { test, expect } = require('playwright/test');
const { isApplicationRequest } = require('./http-origin.cjs');

test('HTTP collector reports missing assets at the configured QA port', async ({ page, baseURL }) => {
  const errors = [];
  page.on('response', response => {
    if (isApplicationRequest(response.url(), baseURL) && response.status() >= 400) {
      errors.push(response.status() + ' ' + new URL(response.url()).pathname);
    }
  });
  await page.route('**/__collector_probe.png', route => route.fulfill({status:404,body:'probe'}));
  await page.goto('/');
  await page.evaluate(async () => { await fetch('/__collector_probe.png'); });
  await expect.poll(() => errors).toEqual(['404 /__collector_probe.png']);
});
