import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

interface Tree {
  [key: string]: string | Tree;
}

const flatten = (tree: Tree, prefix = ''): [ string, string ][] =>
  Object.entries(tree).flatMap(([ key, value ]) =>
    typeof value === 'string' ? [ [ `${prefix}${key}`, value ] ] : flatten(value, `${prefix}${key}.`));

const directory = join(__dirname, 'translations');
const load = (file: string) => new Map(flatten(JSON.parse(readFileSync(join(directory, file), 'utf8')) as Tree));
const placeholders = (text: string) => (text.match(/<[A-Z]+>/gu) ?? []).sort();

const english = load('en.json');
const languages = readdirSync(directory).filter(file => file !== 'en.json');

describe('translations', (): void => {
  test.each(languages)('%s has every English key', file => {
    const translation = load(file);

    expect([ ...english.keys() ].filter(key => !translation.has(key))).toEqual([]);
  });

  test.each(languages)('%s keeps the placeholders of each English text', file => {
    const translation = load(file);
    const mismatches = [ ...translation ].
      filter(([ key, text ]) => english.has(key) && placeholders(text).join() !== placeholders(english.get(key)!).join()).
      map(([ key ]) => key);

    expect(mismatches).toEqual([]);
  });
});
