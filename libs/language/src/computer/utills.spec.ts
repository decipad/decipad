import { r, c, l, assign } from '../utils';

import { findSymbolsUsed, getDefinedSymbol } from './utils';

it('figures out what symbol a statement creates, if any', () => {
  expect(getDefinedSymbol(assign('A', l(1)))).toEqual('var:A');
  expect(getDefinedSymbol(l('no-op'))).toEqual(null);
});

it('figures out what symbols a statement uses, if any', () => {
  expect(findSymbolsUsed(c('+', r('A'), l(1)))).toEqual(['fn:+', 'var:A']);
  expect(findSymbolsUsed(l('no-op'))).toEqual([]);
});
