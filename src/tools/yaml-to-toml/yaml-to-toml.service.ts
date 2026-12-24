import { stringify as stringifyToml } from 'iarna-toml-esm';
import { parse as parseYaml } from 'yaml';
import { isNotThrowing } from '@/utils/boolean';
import { withDefaultOnError } from '@/utils/defaults';

export function isYamlValid(value: string): boolean {
  return isNotThrowing(() => parseYaml(value));
}

export function convertYamlToToml(value: string): string {
  if (value.trim() === '') {
    return '';
  }

  return withDefaultOnError(() => {
    const parsed = parseYaml(value);

    // A comment-only YAML document parses to null and has no TOML representation.
    if (parsed === null) {
      return '';
    }

    return [stringifyToml(parsed)].flat().join('\n').trim();
  }, '');
}
