import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CONFIG, INTERFACE_LANGUAGES, normalizeConfig } from '../js/config.js';

test('All interface languages are offered by default', () => {
  assert.deepEqual(DEFAULT_CONFIG.interfaceLanguages, ['en', 'ar', 'ku', 'tr']);
  assert.deepEqual(normalizeConfig({}).interfaceLanguages, INTERFACE_LANGUAGES);
});

test('A journal can offer a subset in canonical order, ignoring unknown codes', () => {
  assert.deepEqual(normalizeConfig({interfaceLanguages: ['tr', 'xx', 'en', 'ar', 'en']}).interfaceLanguages, ['en', 'ar', 'tr']);
});

for (const value of [[], ['xx'], 'en', null, 42]) {
  test(`Invalid or empty interfaceLanguages ${JSON.stringify(value)} keeps all languages`, () => {
    assert.deepEqual(normalizeConfig({interfaceLanguages: value}).interfaceLanguages, ['en', 'ar', 'ku', 'tr']);
  });
}

test('A journal can limit manuscript languages in canonical order; invalid lists keep all five', async () => {
  const { MANUSCRIPT_LANGUAGES } = await import('../js/config.js');
  assert.deepEqual(normalizeConfig({}).manuscriptLanguages, MANUSCRIPT_LANGUAGES);
  assert.deepEqual(normalizeConfig({manuscriptLanguages: ['tr', 'ku-Arab', 'xx', 'en', 'tr']}).manuscriptLanguages, ['tr', 'ku-Arab', 'en']);
  for (const value of [[], ['xx'], 'en', null]) assert.deepEqual(normalizeConfig({manuscriptLanguages: value}).manuscriptLanguages, ['en', 'ar', 'tr', 'ku', 'ku-Arab']);
});
