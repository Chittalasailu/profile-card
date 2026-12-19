const { test, expect } = require('../fixtures');

test('GitHub failure has a usable fallback', async ({ page }) => {
  await page.route('https://api.github.com/**', route => route.fulfill({ status: 403, body: 'Rate limited' }));
  await page.goto('/?ai=off');
  await expect(page.locator('#github-data')).toContainText('GitHub data unavailable right now');
  await expect(page.locator('#github-data').getByRole('link')).toHaveAttribute('href', 'https://github.com/ChittalaSailu');
});
