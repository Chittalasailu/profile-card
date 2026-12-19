const AxeBuilder = require('@axe-core/playwright').default;
const { test, expect } = require('../fixtures');

test.describe('@axe accessibility', () => {
  for (const theme of ['light', 'dark']) {
    test(`${theme} theme has no serious or critical violations`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/?ai=off');
      if (await page.locator('html').getAttribute('data-theme') !== theme) {
        await page.locator('#theme').click();
      }
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      // Audit the settled theme, after the view transition and finite fades.
      await page.waitForFunction(() => document.getAnimations().every(animation =>
        animation.effect?.getTiming().iterations === Infinity ||
        animation.playState === 'finished' || animation.playState === 'idle'));
      const results = await new AxeBuilder({ page }).analyze();
      const violations = results.violations.filter(v => ['serious', 'critical'].includes(v.impact));
      expect(violations.map(v => ({ id: v.id, nodes: v.nodes.map(n => ({
        target: n.target, summary: n.failureSummary
      })) }))).toEqual([]);
    });
  }
});
