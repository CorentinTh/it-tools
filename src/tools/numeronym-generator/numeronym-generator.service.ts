/// <reference lib="es2022.intl" />

export { generateNumeronym };

function splitGraphemes(word: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    return Array.from(segmenter.segment(word), ({ segment }) => segment);
  }

  // Fallback for browsers without Intl.Segmenter: keep surrogate pairs together.
  return Array.from(word);
}

function generateNumeronym(word: string): string {
  const characters = splitGraphemes(word);
  const wordLength = characters.length;

  if (wordLength <= 3) {
    return word;
  }

  return `${characters.at(0)}${wordLength - 2}${characters.at(-1)}`;
}
