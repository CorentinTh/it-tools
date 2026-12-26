import { describe, expect, it } from 'vitest';
import { getCaseConversions } from './case-converter.service';

describe('case-converter service', () => {
  const labels = ['Camelcase:', 'Constantcase:', 'Snakecase:', 'Lowercase:', 'Uppercase:', 'Pascalcase:'] as const;

  // Each row lists expected results in label order; undefined means that a format is not asserted for that input.
  const cases = [
    ['hello world', ['helloWorld', 'HELLO_WORLD', 'hello_world', 'hello world', 'HELLO WORLD']],
    ['привет мир', ['приветМир', 'ПРИВЕТ_МИР', 'привет_мир', undefined, undefined, 'ПриветМир']],
    ['ΑΒΓ δεζ', ['αβγΔεζ', 'ΑΒΓ_ΔΕΖ', 'αβγ_δεζ']],
    ['hello 世界 world', ['hello世界World', 'HELLO_世界_WORLD', 'hello_世界_world']],
    ['cafe\u0301 au lait', [undefined, 'CAFE\u0301_AU_LAIT', 'cafe\u0301_au_lait']],
  ] as const;

  it.each(cases)('converts %s', (input, expected) => {
    const formats = Object.fromEntries(getCaseConversions(input).map(({ label, value }) => [label, value]));

    labels.forEach((label, index) => {
      const value = expected[index];
      if (value !== undefined) {
        expect(formats[label], label).toBe(value);
      }
    });
  });
});
