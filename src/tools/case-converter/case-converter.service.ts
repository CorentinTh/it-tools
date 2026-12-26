import {
  camelCase,
  capitalCase,
  constantCase,
  dotCase,
  headerCase,
  noCase,
  paramCase,
  pascalCase,
  pathCase,
  sentenceCase,
  snakeCase,
} from 'change-case';

const baseConfig = {
  stripRegexp: /[^\p{L}\p{N}\p{M}]+/gu,
};

const caseConverters = {
  Camelcase: camelCase,
  Capitalcase: capitalCase,
  Constantcase: constantCase,
  Dotcase: dotCase,
  Headercase: headerCase,
  Nocase: noCase,
  Paramcase: paramCase,
  Pascalcase: pascalCase,
  Pathcase: pathCase,
  Sentencecase: sentenceCase,
  Snakecase: snakeCase,
};

export function getCaseConversions(input: string) {
  return [
    {
      label: 'Lowercase:',
      value: input.toLocaleLowerCase(),
    },
    {
      label: 'Uppercase:',
      value: input.toLocaleUpperCase(),
    },
    ...Object.entries(caseConverters).map(([name, convert]) => ({
      label: `${name}:`,
      value: convert(input, baseConfig),
    })),
    {
      label: 'Mockingcase:',
      value: input
        .split('')
        .map((char, index) => (index % 2 === 0 ? char.toUpperCase() : char.toLowerCase()))
        .join(''),
    },
  ];
}
