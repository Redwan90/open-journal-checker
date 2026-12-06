import { test, expect } from '@playwright/test';

const hostedPreset = {
  journalName: 'Hosted Journal of Testing',
  journalWebsite: 'https://journal.example.org/',
  abstractMinWords: 150,
  abstractMaxWords: 300
};

test('Reset restores the hosted journal preset instead of the demo', async ({page}) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.route('**/journal-settings.json', route => route.fulfill({json: hostedPreset}));
  await page.goto('/open-journal-checker/');
  await expect(page.locator('#journal-name')).toHaveText(hostedPreset.journalName);
  await page.locator('#open-settings').click();
  await page.locator('[name=journalName]').fill('Locally edited journal');
  await page.locator('[name=abstractMaxWords]').fill('999');
  await page.locator('[type=submit]').click();
  await expect(page.locator('#journal-name')).toHaveText('Locally edited journal');
  await page.locator('#open-settings').click();
  await page.locator('#config-reset').click();
  await expect(page.locator('#journal-name')).toHaveText(hostedPreset.journalName);
  await expect(page.locator('#abstract-range')).toContainText('150–300');
  await expect(page.locator('#journal-website')).toHaveAttribute('href', hostedPreset.journalWebsite);
  await page.reload();
  await expect(page.locator('#journal-name')).toHaveText(hostedPreset.journalName);
  expect(errors).toEqual([]);
});

test('Reset falls back to the demo when no hosted preset is deployed', async ({page}) => {
  await page.route('**/journal-settings.json', route => route.fulfill({status: 404, body: ''}));
  await page.goto('/open-journal-checker/');
  await page.locator('#open-settings').click();
  await page.locator('[name=journalName]').fill('Locally edited journal');
  await page.locator('[type=submit]').click();
  await page.locator('#open-settings').click();
  await page.locator('#config-reset').click();
  await expect(page.locator('#journal-name')).toHaveText('Open Journal Demo');
});

test('The journal name is the link back to the journal, or plain text without a website', async ({page}) => {
  await page.route('**/journal-settings.json', route => route.fulfill({json: hostedPreset}));
  await page.goto('/open-journal-checker/');
  const home = page.locator('#journal-website');
  await expect(home).toHaveAttribute('href', hostedPreset.journalWebsite);
  await expect(home).toContainText(hostedPreset.journalName);
  await expect(home).toHaveAttribute('title', 'Journal website');
  await page.locator('#language').selectOption('tr');
  await expect(home).toHaveAttribute('title', 'Dergi web sitesi');
  await page.locator('#open-settings').click();
  await page.locator('[name=journalWebsite]').fill('');
  await page.locator('[type=submit]').click();
  await expect(home).not.toHaveAttribute('href', /.*/);
  await expect(page.locator('#journal-name')).toBeVisible();
});
