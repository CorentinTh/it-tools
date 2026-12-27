import { describe, expect, it } from 'vitest';
import { encodeKey, generateKey, sizes } from './secret-key-generator.service';

describe('secret key generator', () => {
  for (const bits of sizes) {
    it(`requests ${bits} bits from Web Crypto`, () => {
      const key = generateKey(bits, {
        getRandomValues(array) {
          if (array instanceof Uint8Array) {
            array.fill(42);
          }
          return array;
        },
      });
      expect(key).toEqual(new Uint8Array(bits / 8).fill(42));
    });
  }

  it('preserves leading zeros and uses unpadded URL-safe Base64', () => {
    const bytes = new Uint8Array([0, 15, 191, 255]);
    expect(encodeKey(bytes, 'Hex')).toBe('000fbfff');
    expect(encodeKey(bytes, 'Base64')).toBe('AA+//w==');
    expect(encodeKey(bytes, 'Base64URL')).toBe('AA-__w');
  });

  it('removes one padding character and preserves unpadded Base64URL values', () => {
    expect(encodeKey(new Uint8Array([255, 255]), 'Base64URL')).toBe('__8');
    expect(encodeKey(new Uint8Array([255, 255, 255]), 'Base64URL')).toBe('____');
  });
});
