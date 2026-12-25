import { describe, expect, it } from 'vitest';
import { generateNumeronym } from './numeronym-generator.service';

describe('numeronym-generator service', () => {
  describe('generateNumeronym', () => {
    it('a numeronym of a word is the first letter, the number of letters between the first and the last letter, and the last letter', () => {
      expect(generateNumeronym('internationalization')).toBe('i18n');
      expect(generateNumeronym('accessibility')).toBe('a11y');
      expect(generateNumeronym('localization')).toBe('l10n');
    });
    it('a numeronym of a word with 3 letters is the word itself', () => {
      expect(generateNumeronym('abc')).toBe('abc');
    });
    it('counts Unicode graphemes rather than UTF-16 code units', () => {
      expect(generateNumeronym('𠮷野家')).toBe('𠮷野家');
      expect(generateNumeronym('A𠮷BC')).toBe('A2C');
    });
    it('keeps decomposed characters together', () => {
      expect(generateNumeronym('abcde\u0301')).toBe('a3e\u0301');
    });
  });
});
