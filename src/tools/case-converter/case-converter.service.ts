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
    {
      label: 'Camelcase:',
      value: camelCase(input, baseConfig),
    },
    {
      label: 'Capitalcase:',
      value: capitalCase(input, baseConfig),
    },
    {
      label: 'Constantcase:',
      value: constantCase(input, baseConfig),
    },
    {
      label: 'Dotcase:',
      value: dotCase(input, baseConfig),
    },
    {
      label: 'Headercase:',
      value: headerCase(input, baseConfig),
    },
    {
      label: 'Nocase:',
      value: noCase(input, baseConfig),
    },
    {
      label: 'Paramcase:',
      value: paramCase(input, baseConfig),
    },
    {
      label: 'Pascalcase:',
      value: pascalCase(input, baseConfig),
    },
    {
      label: 'Pathcase:',
      value: pathCase(input, baseConfig),
    },
    {
      label: 'Sentencecase:',
      value: sentenceCase(input, baseConfig),
    },
    {
      label: 'Snakecase:',
      value: snakeCase(input, baseConfig),
    },
    {
      label: 'Mockingcase:',
      value: input
        .split('')
        .map((char, index) => (index % 2 === 0 ? char.toUpperCase() : char.toLowerCase()))
        .join(''),
    },
  ];
}
