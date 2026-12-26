import { describe, expect, it } from 'vitest';
import { getCaseConversions } from './case-converter.service';

function convert(input: string) {
  return Object.fromEntries(getCaseConversions(input).map(({ label, value }) => [label, value]));
}

describe('case-converter service', () => {
  it('converts latin text', () => {
    const formats = convert('hello world');

    expect(formats['Lowercase:']).toBe('hello world');
    expect(formats['Uppercase:']).toBe('HELLO WORLD');
    expect(formats['Camelcase:']).toBe('helloWorld');
    expect(formats['Constantcase:']).toBe('HELLO_WORLD');
    expect(formats['Snakecase:']).toBe('hello_world');
  });

  it('converts Cyrillic text instead of dropping it', () => {
    const formats = convert('привет мир');

    expect(formats['Camelcase:']).toBe('приветМир');
    expect(formats['Constantcase:']).toBe('ПРИВЕТ_МИР');
    expect(formats['Snakecase:']).toBe('привет_мир');
    expect(formats['Pascalcase:']).toBe('ПриветМир');
  });

  it('converts Greek text instead of dropping it', () => {
    const formats = convert('ΑΒΓ δεζ');

    expect(formats['Camelcase:']).toBe('αβγΔεζ');
    expect(formats['Constantcase:']).toBe('ΑΒΓ_ΔΕΖ');
    expect(formats['Snakecase:']).toBe('αβγ_δεζ');
  });

  it('keeps CJK words in mixed text', () => {
    const formats = convert('hello 世界 world');

    expect(formats['Camelcase:']).toBe('hello世界World');
    expect(formats['Constantcase:']).toBe('HELLO_世界_WORLD');
    expect(formats['Snakecase:']).toBe('hello_世界_world');
  });

  it('keeps combining marks in decomposed text', () => {
    const formats = convert('cafe\u0301 au lait');

    expect(formats['Snakecase:']).toBe('cafe\u0301_au_lait');
    expect(formats['Constantcase:']).toBe('CAFE\u0301_AU_LAIT');
  });
});
