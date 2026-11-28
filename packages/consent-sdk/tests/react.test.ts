import { test, describe } from 'node:test';
import * as assert from 'node:assert';
import { I18N_STRINGS } from '../src/i18n/strings.js';
import { SUPPORTED_LANGUAGES } from '../src/types.js';

describe('Vouch Consent Multilingual i18n Suite', () => {
  test('provides complete translations for all 12 supported Indian languages', () => {
    assert.strictEqual(SUPPORTED_LANGUAGES.length, 12);

    for (const lang of SUPPORTED_LANGUAGES) {
      const dict = I18N_STRINGS[lang.code];
      assert.ok(dict, `Missing dictionary for language code: ${lang.code}`);
      assert.ok(dict.modalTitle.length > 0, `Missing modalTitle for: ${lang.code}`);
      assert.ok(dict.acceptAll.length > 0, `Missing acceptAll for: ${lang.code}`);
      assert.ok(dict.withdrawAll.length > 0, `Missing withdrawAll for: ${lang.code}`);
      assert.ok(dict.deleteMyData.length > 0, `Missing deleteMyData for: ${lang.code}`);
      assert.ok(dict.isMinorLabel.length > 0, `Missing isMinorLabel for: ${lang.code}`);
    }
  });

  test('verifies Eighth Schedule languages native names', () => {
    const hindi = SUPPORTED_LANGUAGES.find(l => l.code === 'hi');
    assert.strictEqual(hindi?.nativeName, 'हिन्दी');

    const tamil = SUPPORTED_LANGUAGES.find(l => l.code === 'ta');
    assert.strictEqual(tamil?.nativeName, 'தமிழ்');

    const telugu = SUPPORTED_LANGUAGES.find(l => l.code === 'te');
    assert.strictEqual(telugu?.nativeName, 'తెలుగు');

    const bengali = SUPPORTED_LANGUAGES.find(l => l.code === 'bn');
    assert.strictEqual(bengali?.nativeName, 'বাংলা');
  });
});
