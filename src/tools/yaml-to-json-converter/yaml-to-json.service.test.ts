import { describe, expect, it } from 'vitest';
import { yamlToJson } from './yaml-to-json.service';

describe('yaml-to-json', () => {
  it('converts a mapping', () => {
    expect(yamlToJson('foo: bar')).toEqual('{\n   "foo": "bar"\n}');
  });

  it('converts a document that parses to a falsy value', () => {
    expect(yamlToJson('false')).toEqual('false');
    expect(yamlToJson('0')).toEqual('0');
    expect(yamlToJson('null')).toEqual('null');
    expect(yamlToJson('~')).toEqual('null');
    expect(yamlToJson('\'\'')).toEqual('""');
    expect(yamlToJson('[]')).toEqual('[]');
  });

  it('returns an empty string for a blank input', () => {
    expect(yamlToJson('')).toEqual('');
    expect(yamlToJson('   \n  ')).toEqual('');
  });

  it('returns an empty string for invalid yaml', () => {
    expect(yamlToJson('foo: [bar')).toEqual('');
  });

  it('keeps merge keys', () => {
    expect(yamlToJson('default: &default\n  name: John\nperson:\n  <<: *default\n  age: 3'))
      .toEqual('{\n   "default": {\n      "name": "John"\n   },\n   "person": {\n      "name": "John",\n      "age": 3\n   }\n}');
  });
});
