import { parse as parseYaml } from 'yaml';
import { withDefaultOnError } from '@/utils/defaults';

export function yamlToJson(value: string): string {
  // A blank input has nothing to convert, while a document that parses to a
  // falsy value (false, 0, null, '') still has a JSON representation.
  if (value.trim() === '') {
    return '';
  }

  return withDefaultOnError(() => JSON.stringify(parseYaml(value, { merge: true }), null, 3) ?? '', '');
}
