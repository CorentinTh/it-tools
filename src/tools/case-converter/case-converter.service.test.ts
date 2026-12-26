import { describe, expect, it } from 'vitest';
import { getCaseConversions } from './case-converter.service';

describe('case-converter service', () => {
  it.each([
    {
      name: 'converts latin text',
      input: 'hello world',
      expected: {
        'Lowercase:': 'hello world',
        'Uppercase:': 'HELLO WORLD',
        'Camelcase:': 'helloWorld',
        'Constantcase:': 'HELLO_WORLD',
        'Snakecase:': 'hello_world',
      },
    },
    {
      name: 'converts Cyrillic text instead of dropping it',
      input: 'привет мир',
      expected: {
        'Camelcase:': 'приветМир',
        'Constantcase:': 'ПРИВЕТ_МИР',
        'Snakecase:': 'привет_мир',
        'Pascalcase:': 'ПриветМир',
      },
    },
    {
      name: 'converts Greek text instead of dropping it',
      input: 'ΑΒΓ δεζ',
      expected: {
        'Camelcase:': 'αβγΔεζ',
        'Constantcase:': 'ΑΒΓ_ΔΕΖ',
        'Snakecase:': 'αβγ_δεζ',
      },
    },
    {
      name: 'keeps CJK words in mixed text',
      input: 'hello 世界 world',
      expected: {
        'Camelcase:': 'hello世界World',
        'Constantcase:': 'HELLO_世界_WORLD',
        'Snakecase:': 'hello_世界_world',
      },
    },
    {
      name: 'keeps combining marks in decomposed text',
      input: 'cafe\u0301 au lait',
      expected: {
        'Snakecase:': 'cafe\u0301_au_lait',
        'Constantcase:': 'CAFE\u0301_AU_LAIT',
      },
    },
  ])('$name', ({ input, expected }) => {
    const formats = Object.fromEntries(getCaseConversions(input).map(({ label, value }) => [label, value]));

    expect(formats).toMatchObject(expected);
  });
});
