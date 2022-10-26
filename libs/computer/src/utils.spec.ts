import { parseStatementOrThrow } from '@decipad/language';
import { program } from './testUtils';
import {
  findSymbolsUsed,
  getDefinedSymbol,
  getDefinedSymbolAt,
  parseDefName,
  setIntersection,
} from './utils';

it('figures out what symbol a statement creates, if any', () => {
  expect(getDefinedSymbol(parseStatementOrThrow('A=1'))).toEqual('var:A');
  expect(getDefinedSymbol(parseStatementOrThrow('"no-op"'))).toEqual(null);
  expect(
    getDefinedSymbol(parseStatementOrThrow('Set = categories [ Exp ]'))
  ).toEqual('var:Set');
  expect(getDefinedSymbol(parseStatementOrThrow('Mat[Set] = Exp'))).toEqual(
    'var:Mat'
  );
  expect(getDefinedSymbol(parseStatementOrThrow('Mat[Set]'))).toEqual(null);
  expect(getDefinedSymbol(parseStatementOrThrow('table.Col = 1'))).toEqual(
    'var:table'
  );
});

it('intersects two sets of strings', () => {
  expect(setIntersection(new Set(['1.', '2.']), new Set(['2.', '3.']))).toEqual(
    new Set(['2.'])
  );
});

it('figures out what symbols a statement uses, if any', () => {
  expect(findSymbolsUsed(parseStatementOrThrow('A + 1'))).toEqual([
    'fn:+',
    'var:A',
  ]);
  expect(findSymbolsUsed(parseStatementOrThrow('"no-op"'))).toEqual([]);
  expect(findSymbolsUsed(parseStatementOrThrow('Mat[Set]'))).toEqual([
    'var:Mat',
    'var:Set',
  ]);
  expect(findSymbolsUsed(parseStatementOrThrow('Mat[Set] = Exp'))).toEqual([
    'var:Set',
    'var:Exp',
    'var:Mat',
  ]);
  expect(findSymbolsUsed(parseStatementOrThrow('Table.Col = Hello'))).toEqual([
    'var:Hello',
    'var:Table',
  ]);
});

it('can parse a def name', () => {
  expect(parseDefName('var:A')).toEqual(['var', 'A']);
  expect(parseDefName('fn:A')).toEqual(['fn', 'A']);
  expect(() => parseDefName('malformed:A')).toThrow();
});

it('finds which symbol was defined at a loc', () => {
  expect(getDefinedSymbolAt(program, 'block-0')).toEqual('var:A');
  expect(getDefinedSymbolAt(program, 'block-1')).toEqual('var:Unused');
  expect(getDefinedSymbolAt(program, 'block-3')).toEqual(null);

  expect(() => getDefinedSymbolAt(program, 'block-99999')).toThrow();
});
