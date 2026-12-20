const { test, expect } = require('../fixtures');
const fs = require('node:fs');
const vm = require('node:vm');

test('embedding self-check rejects inverted similarities', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  const source = html.match(/<script type="text\/plain" id="ai-worker-source">([\s\S]*?)<\/script>/)[1];
  const context = vm.createContext({ self: { addEventListener() {} } });
  vm.runInContext(source, context);
  expect(context.passesSelfCheck(.371, -.05)).toBe(true);
  expect(context.passesSelfCheck(.433, .742)).toBe(false);
  expect(context.passesSelfCheck(NaN, 0)).toBe(false);
});

test('keyword engine is available without a model download', async ({ page }) => {
  const modelRequests = [];
  page.on('request', request => {
    if (/cdn\.jsdelivr\.net|huggingface\.co/.test(request.url())) modelRequests.push(request.url());
  });
  await page.goto('/?ai=off');
  await page.getByRole('tab', { name: 'Ask me' }).click();
  await expect(page.locator('#ai-engine')).toContainText('Keyword (TF-IDF)');
  await expect(page.locator('#ai-loading')).toBeHidden();
  expect(modelRequests).toEqual([]);
});

test('particle canvas preserves the accessible name', async ({ page }) => {
  await page.goto('/?ai=off');
  await expect(page.locator('canvas[data-hero-particles]')).toHaveCount(1);
  await expect(page.getByRole('heading', { name: 'Sailu Chittala', exact: true })).toBeVisible();
});

test('reduced motion keeps the static name without particle animation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?ai=off');
  await expect(page.getByRole('heading', { name: 'Sailu Chittala', exact: true })).toBeVisible();
  await expect(page.locator('.hero')).not.toHaveClass(/particles-active/);
  const colour = await page.locator('#name').evaluate(el => getComputedStyle(el).color);
  expect(colour).not.toBe('rgba(0, 0, 0, 0)');
});

test('@ai semantic model answers a paraphrased question', async ({ page, browserName }) => {
  test.skip(!!process.env.CI || process.env.RUN_AI !== '1' || browserName !== 'chromium',
    'Optional model download: set RUN_AI=1 locally in Chromium.');
  test.setTimeout(240_000);
  await page.goto('/?ai=on');
  await page.getByRole('tab', { name: 'Ask me' }).click();
  await expect(page.locator('#ai-engine')).toContainText('Semantic AI (MiniLM · WASM q8)', { timeout: 210_000 });
  await page.locator('#ask-input').fill('where is she interning?');
  await page.locator('#ask-input').press('Enter');
  const answer = page.locator('#chat-log .answer').last();
  await expect(answer).toContainText('FOSSEE', { timeout: 30_000 });
  await expect(answer.getByRole('link').first()).toBeVisible();
  for (const [question, keyword] of [
    ['what cloud stuff does she know?', 'AWS'],
    ['show me her python work', 'Python']
  ]) {
    await page.locator('#ask-input').fill(question);
    await page.locator('#ask-input').press('Enter');
    await expect(page.locator('#chat-log .answer').last()).toContainText(keyword, { timeout: 30000 });
  }
  await page.locator('#ask-input').fill('What is her CGPA?');
  await page.locator('#ask-input').press('Enter');
  await expect(page.locator('#chat-log .answer').last()).toContainText('7.94/10', {timeout:30000});
  await page.locator('#ask-input').fill('how does she prevent data leakage in the churn model?');
  await page.locator('#ask-input').press('Enter');
  await expect(page.locator('#chat-log .answer').last()).toContainText('cutoff', {timeout:30000});
  await expect(page.locator('#chat-log .answer').last().getByRole('link', {
    name:'AI-Powered Data Analytics Platform'
  })).toBeVisible();
  for (const question of ['What is her favourite food?', 'Is she good at cooking?',
    'Does she know Kubernetes?']) {
    const count = await page.locator('#chat-log .answer').count();
    await page.locator('#ask-input').fill(question);
    await page.locator('#ask-input').press('Enter');
    await expect(page.locator('#chat-log .answer')).toHaveCount(count + 1, { timeout: 30000 });
    await expect(page.locator('#chat-log .answer').last()).toContainText("I don't have that information");
  }
});
