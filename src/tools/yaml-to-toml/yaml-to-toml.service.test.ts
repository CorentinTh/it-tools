import { describe, expect, it } from 'vitest';
import { convertYamlToToml, isYamlValid } from './yaml-to-toml.service';

describe('yaml-to-toml service', () => {
  describe('isYamlValid', () => {
    it('accepts valid YAML documents, including empty and comment-only input', () => {
      expect(isYamlValid('foo: bar')).toBe(true);
      expect(isYamlValid('# comment only')).toBe(true);
      expect(isYamlValid('')).toBe(true);
    });

    it('accepts documents that parse to falsy values', () => {
      expect(isYamlValid('false')).toBe(true);
      expect(isYamlValid('0')).toBe(true);
      expect(isYamlValid('null')).toBe(true);
    });

    it('rejects invalid YAML', () => {
      expect(isYamlValid('a: [')).toBe(false);
    });
  });

  describe('convertYamlToToml', () => {
    it('converts a YAML mapping to TOML', () => {
      expect(convertYamlToToml('foo: bar')).toBe('foo = "bar"');
    });

    it('returns an empty string for blank and comment-only documents', () => {
      expect(convertYamlToToml('')).toBe('');
      expect(convertYamlToToml('# comment only')).toBe('');
    });

    it('returns an empty string for invalid YAML', () => {
      expect(convertYamlToToml('a: [')).toBe('');
    });
  });
});
