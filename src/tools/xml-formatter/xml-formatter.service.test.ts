import { describe, expect, it } from 'vitest';
import { formatXml, isValidXML } from './xml-formatter.service';

describe('xml-formatter service', () => {
  describe('formatXml', () => {
    it('converts XML into a human readable format', () => {
      const initString = '<hello><world>foo</world><world>bar</world></hello>';

      expect(formatXml(initString)).toMatchInlineSnapshot(`
        "<hello>
            <world>
                foo
            </world>
            <world>
                bar
            </world>
        </hello>"
      `);
    });

    it('returns an empty string if the input is not valid XML', () => {
      const initString = 'hello world';

      expect(formatXml(initString)).toEqual('');
    });

    it('returns an empty string for malformed XML instead of repairing it', () => {
      expect(formatXml('<a><b>1</a>')).toEqual('');
      expect(formatXml('<a></b>')).toEqual('');
      expect(formatXml('<a>1')).toEqual('');
    });
  });

  describe('isValidXML', () => {
    it('accepts well-formed XML', () => {
      expect(isValidXML('<hello><world>foo</world></hello>')).toBe(true);
      expect(isValidXML('<a x="1.234" y="It\'s"/>')).toBe(true);
      expect(isValidXML('')).toBe(true);
    });

    it('rejects unclosed and mismatched tags', () => {
      expect(isValidXML('<a><b>1</a>')).toBe(false);
      expect(isValidXML('<a></b>')).toBe(false);
      expect(isValidXML('<a>1')).toBe(false);
      expect(isValidXML('hello world')).toBe(false);
    });
  });
});
