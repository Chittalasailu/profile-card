const { test: base, expect } = require('@playwright/test');

const profile = { public_repos: 12, followers: 8 };
const repos = [
  { name: 'AI-Resume-Analyzer', description: 'Resume analysis', language: 'Python' },
  { name: 'SmartExpenseTracker', description: 'Expense tracking', language: 'JavaScript' },
  { name: 'Data-Analytics', description: 'Analytics', language: 'Python' }
].map((repo, i) => ({ ...repo, updated_at: new Date(Date.now() - i * 86400000).toISOString() }));
const events = [{ type: 'PushEvent', created_at: new Date().toISOString() }];

const test = base.extend({
  page: async ({ page }, use) => {
    await page.route('https://api.github.com/**', async route => {
      const url = new URL(route.request().url());
      const json = url.pathname.endsWith('/events/public') ? events
        : url.pathname.endsWith('/repos') ? repos : profile;
      await route.fulfill({ json });
    });
    await page.route('https://fonts.googleapis.com/**', route =>
      route.fulfill({ contentType: 'text/css', body: '' }));
    await page.route('https://fonts.gstatic.com/**', route => route.abort());
    await page.route('**/assets/img/sailu-chittala.webp', route => route.fulfill({
      contentType: 'image/svg+xml',
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="440" height="440"><rect width="440" height="440" fill="#333"/></svg>'
    }));
    await use(page);
  }
});

module.exports = { test, expect };
