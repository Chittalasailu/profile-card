const { test, expect } = require('../fixtures');

test('section navigation scrolls and marks each destination', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?ai=off');
  const nav = page.getByRole('navigation', { name: 'Portfolio sections' });
  const links = nav.getByRole('link');
  for (let i=0; i<await links.count(); i++) {
    const link=links.nth(i), href=await link.getAttribute('href');
    await link.click();
    await expect(link).toHaveAttribute('aria-current', 'location');
    await expect(page.locator(href)).toBeInViewport();
  }
});

test('case studies expand and collapse', async ({ page }) => {
  await page.goto('/?ai=off');
  const cases=page.locator('.case-study');
  await expect(cases).toHaveCount(6);
  for (const detail of await cases.all()) {
    await detail.locator('summary').click();
    await expect(detail).toHaveAttribute('open', '');
    await expect(detail.getByRole('heading', {name:'Architecture'})).toBeVisible();
    await detail.locator('summary').click();
    await expect(detail).not.toHaveAttribute('open', '');
  }
});

test('contact validates and prepares a mailto', async ({ page }) => {
  await page.addInitScript(() => document.addEventListener('click', event => {
    if (event.target.closest('a[href^="mailto:"]')) event.preventDefault();
  }, true));
  await page.goto('/?ai=off');
  const form=page.locator('#contact-form');
  await form.getByRole('button').click();
  await expect(page.locator('#contact-error')).toContainText('valid email');
  await expect(page.locator('#contact-name')).toBeFocused();
  await page.locator('#contact-name').fill('Test visitor');
  await page.locator('#contact-email').fill('visitor@example.com');
  await page.locator('#contact-message').fill('Hello from the portfolio');
  await form.getByRole('button').click();
  await expect(form).toHaveAttribute('data-mailto', /^mailto:chittalasailu02@gmail\.com\?/);
  const url=decodeURIComponent(await form.getAttribute('data-mailto'));
  expect(url).toContain('Hello from the portfolio');
  expect(url).toContain('visitor@example.com');
});

test('number band reaches its supplied values', async ({ page }) => {
  await page.goto('/?ai=off');
  await page.locator('#numbers').scrollIntoViewIfNeeded();
  const values=page.locator('#numbers [data-count]');
  for (const [i,value] of ['406','9','4','78','31'].entries())
    await expect(values.nth(i)).toHaveText(value, {timeout:15000});
});

test('assistant retrieves education and CGPA in keyword mode', async ({ page }) => {
  await page.goto('/?ai=off');
  await page.getByRole('tab', {name:'Ask me'}).click();
  await page.locator('#ask-input').fill('What is her CGPA?');
  await page.locator('#ask-input').press('Enter');
  await expect(page.locator('#chat-log .answer').last()).toContainText('7.94/10');
});
