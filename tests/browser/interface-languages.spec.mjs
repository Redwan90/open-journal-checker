import { test, expect } from '@playwright/test';

const optionValues = page => page.locator('#language option').evaluateAll(options => options.map(o => o.value));

test('A hosted preset can remove an interface language and saving keeps the choice', async ({page}) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.route('**/journal-settings.json', route => route.fulfill({json: {journalName: 'Limited languages', interfaceLanguages: ['en', 'ar', 'tr']}}));
  await page.goto('/open-journal-checker/');
  await expect(page.locator('#journal-name')).toHaveText('Limited languages');
  expect(await optionValues(page)).toEqual(['en', 'ar', 'tr']);
  await page.locator('#language').selectOption('ar');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await page.locator('#open-settings').click();
  await page.locator('[type=submit]').click();
  expect(await optionValues(page)).toEqual(['en', 'ar', 'tr']);
  await expect(page.locator('#language')).toHaveValue('ar');
  expect(errors).toEqual([]);
});

test('A single interface language hides the menu and switches to that language', async ({page}) => {
  await page.route('**/journal-settings.json', route => route.fulfill({json: {interfaceLanguages: ['tr']}}));
  await page.goto('/open-journal-checker/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'tr');
  await expect(page.locator('#language')).toBeHidden();
});

test('Without the setting all four interface languages remain', async ({page}) => {
  await page.goto('/open-journal-checker/');
  await expect(page.locator('#journal-name')).toHaveText('Open Journal Demo');
  expect(await optionValues(page)).toEqual(['en', 'ar', 'ku', 'tr']);
  await expect(page.locator('#language')).toBeVisible();
});

const manuscriptValues = page => page.locator('#manuscript-language option').evaluateAll(options => options.map(o => o.value));

test('A hosted preset can limit manuscript languages; labels translate and Clear entries uses the first', async ({page}) => {
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.route('**/journal-settings.json', route => route.fulfill({json: {journalName: 'Limited manuscripts', manuscriptLanguages: ['tr', 'en']}}));
  await page.goto('/open-journal-checker/');
  await expect(page.locator('#journal-name')).toHaveText('Limited manuscripts');
  // The journal's first-listed language is the default, in the journal's order.
  expect(await manuscriptValues(page)).toEqual(['tr', 'en']);
  await expect(page.locator('#manuscript-language')).toHaveValue('tr');
  await page.locator('#manuscript-language').selectOption('en');
  await page.locator('#language').selectOption('ar');
  await expect(page.locator('#manuscript-language option').last()).toHaveText('الإنجليزية');
  await expect(page.locator('#manuscript-language')).toHaveValue('en');
  await page.locator('#open-settings').click();
  await page.locator('[type=submit]').click();
  expect(await manuscriptValues(page)).toEqual(['tr', 'en']);
  await expect(page.locator('#manuscript-language')).toHaveValue('en');
  await page.locator('#clear').click();
  await expect(page.locator('#manuscript-language')).toHaveValue('tr');
  expect(errors).toEqual([]);
});

test('Without the setting all five manuscript languages remain', async ({page}) => {
  await page.goto('/open-journal-checker/');
  await expect(page.locator('#journal-name')).toHaveText('Open Journal Demo');
  expect(await manuscriptValues(page)).toEqual(['en', 'ar', 'tr', 'ku', 'ku-Arab']);
});
