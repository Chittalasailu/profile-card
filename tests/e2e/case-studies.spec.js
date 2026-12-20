const { test, expect } = require('../fixtures');

test('each case study has the six section headings', async ({ page }) => {
  await page.goto('/?ai=off');
  await page.getByRole('button',{name:'Expand all'}).click();
  for(const detail of await page.locator('.case-study').all()) {
    await expect(detail.locator('h4')).toHaveText([
      'Problem','Architecture','Key decisions','Reliability & scale','Testing','What I built'
    ]);
  }
});

test('case study group toggle opens and closes the disclosures', async ({ page }) => {
  await page.goto('/?ai=off');
  const toggle=page.getByRole('button',{name:'Expand all'});
  await toggle.click();
  await expect(page.locator('.case-study[open]')).toHaveCount(6);
  await page.getByRole('button',{name:'Collapse all'}).click();
  await expect(page.locator('.case-study[open]')).toHaveCount(0);
});

test('expanded case studies fit at 320px', async ({ page }) => {
  await page.setViewportSize({width:320,height:900});
  await page.goto('/?ai=off');
  await page.getByRole('button',{name:'Expand all'}).click();
  const size=await page.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.clientWidth]);
  expect(size[0]).toBeLessThanOrEqual(size[1]);
});

test('keyword assistant links to the analytics project for churn features', async ({ page }) => {
  await page.goto('/?ai=off');
  await page.getByRole('tab',{name:'Ask me'}).click();
  await page.locator('#ask-input').fill('how does she prevent data leakage in the churn model?');
  await page.locator('#ask-input').press('Enter');
  const answer=page.locator('#chat-log .answer').last();
  await expect(answer).toContainText('cutoff');
  await expect(answer.getByRole('link',{name:'AI-Powered Data Analytics Platform'}))
    .toHaveAttribute('href','#project-ai-powered-data-analytics-platform');
});
