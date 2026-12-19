const { test, expect } = require('../fixtures');

// The built-in suite checks actual registration and control.
test.use({ serviceWorkers: 'allow' });
test('built-in test mode reports zero failures', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('/?test=1&ai=off');
  await expect(page.locator('.test-summary')).toContainText('Settings restored', { timeout: 75_000 });
  await expect(page.locator('.test-summary')).toContainText('0 failed');
  await expect(page.locator('.test-fail')).toHaveCount(0);
});
