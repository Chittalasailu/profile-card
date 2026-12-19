const { test, expect } = require('../fixtures');

test.beforeEach(async ({ page }) => {
  await page.goto('/?ai=off');
});

test('loads without console or page errors', async ({ page }) => {
  const errors = [];
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('pageerror', error => errors.push(error.message));
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Sailu Chittala', exact: true })).toBeVisible();
  await expect(page.locator('#github-data')).toContainText('public repositories');
  expect(errors).toEqual([]);
});

test('theme and accent persist after reload', async ({ page }) => {
  const root = page.locator('html');
  const initial = await root.getAttribute('data-theme');
  const next = initial === 'dark' ? 'light' : 'dark';
  await page.locator('#theme').click();
  await expect(root).toHaveAttribute('data-theme', next);
  await page.getByRole('button', { name: 'Violet accent' }).click();
  await page.reload();
  await expect(root).toHaveAttribute('data-theme', next);
  await expect(root).toHaveAttribute('data-accent', 'violet');
});

for (const [name, count] of [['All', 3], ['React', 2], ['FastAPI', 2], ['PySpark', 1],
  ['Databricks', 1], ['Scikit-learn', 1]]) {
  test(`filter ${name} and reset`, async ({ page }) => {
    const filters = page.locator('#projects .filters');
    await filters.getByRole('button', { name, exact: true }).click();
    await expect(page.locator('.project:visible')).toHaveCount(count);
    if (name !== 'All') await filters.getByRole('button', { name, exact: true }).click();
    await expect(page.locator('.project:visible')).toHaveCount(3);
    await expect(filters.getByRole('button', { name: 'All', exact: true })).toHaveAttribute('aria-pressed', 'true');
  });
}

test('command palette searches and navigates with Enter', async ({ page }) => {
  await page.keyboard.press('Control+k');
  await expect(page.getByRole('dialog', { name: 'Command palette' })).toBeVisible();
  await page.locator('#palette-input').fill('go to projects');
  await page.locator('#palette-input').press('Enter');
  await expect(page.locator('#palette')).not.toBeVisible();
  await expect(page.locator('#projects-title')).toBeFocused();
});

test('terminal commands', async ({ page }) => {
  await page.getByRole('tab', { name: 'Terminal' }).click();
  const input = page.locator('#terminal-input');
  for (const [command, expected] of [['help', 'whoami'], ['whoami', 'Sailu Chittala'],
    ['not-a-command', 'Unknown command']]) {
    await input.fill(command);
    await input.press('Enter');
    await expect(page.locator('#terminal-output > div').last()).toContainText(expected);
  }
});

test('assistant cites known answers and refuses unknown questions', async ({ page }) => {
  await page.getByRole('tab', { name: 'Ask me' }).click();
  const input = page.locator('#ask-input');
  await input.fill('What did she do at FOSSEE?');
  await input.press('Enter');
  await expect(page.locator('#chat-log .answer').last().getByRole('link').first()).toBeVisible();
  await input.fill('What is her favourite food?');
  await input.press('Enter');
  await expect(page.locator('#chat-log .answer').last()).toContainText("I don't have that information on this page.");
});

test('share dialog draws QR and downloads a vCard', async ({ page }) => {
  await page.locator('#share-open').click();
  await expect(page.locator('#share-qr')).toBeVisible();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('#vcard').click()
  ]);
  expect(download.suggestedFilename()).toBe('Sailu_Chittala.vcf');
  const stream = await download.createReadStream();
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  const card = Buffer.concat(chunks).toString('utf8');
  expect(card).toContain('BEGIN:VCARD');
  expect(card).toContain('FN:Sailu Chittala');
  expect(card).toContain('EMAIL:chittalasailu02@gmail.com');
  expect(card).toContain('END:VCARD');
});

test('Konami toggles hacker mode and Escape exits', async ({ page }) => {
  const keys = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
  for (const key of keys) await page.keyboard.press(key);
  await expect(page.locator('html')).toHaveClass(/hacker/);
  await page.keyboard.press('Escape');
  await expect(page.locator('html')).not.toHaveClass(/hacker/);
});

for (const width of [320, 768, 1440]) {
  test(`no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const sizes = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth
    }));
    expect(sizes.scroll).toBeLessThanOrEqual(sizes.client);
  });
}

test('voice control is offered only when supported', async ({ page, browserName }) => {
  const supported = await page.evaluate(() => !!(window.SpeechRecognition || window.webkitSpeechRecognition));
  test.skip(!supported, `SpeechRecognition is unavailable in ${browserName}; microphone permission is never requested by tests.`);
  await page.getByRole('tab', { name: 'Voice' }).click();
  await expect(page.locator('#mic')).toBeEnabled();
});

test('WebGL hero renders a frame when available', async ({ page, browserName }) => {
  const frames = await page.evaluate(() => new Promise(resolve => {
    const timer = setTimeout(() => resolve(false), 4000);
    requestAnimationFrame(() => { clearTimeout(timer); resolve(true); });
  }));
  test.skip(!frames, `Animation frames are unavailable in this ${browserName} environment.`);
  const supported = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    return !!canvas.getContext('webgl') && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  test.skip(!supported, `WebGL is unavailable or reduced motion is enabled in ${browserName}.`);
  await expect(page.locator('.hero')).toHaveClass(/shader-ready/);
  const hasPixels = await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => {
    const canvas = document.querySelector('.hero-shader');
    const gl = canvas.getContext('webgl');
    const pixels = new Uint8Array(canvas.width * canvas.height * 4);
    gl.readPixels(0, 0, canvas.width, canvas.height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    resolve(pixels.some((value, index) => index % 4 === 3 && value > 0));
  })));
  expect(hasPixels).toBeTruthy();
});
