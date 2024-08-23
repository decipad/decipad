import { expect, describe, it } from 'vitest';
// eslint-disable-next-line no-restricted-imports
import { assign, block, c, col, l, prop, table } from '@decipad/language-utils';
import { prettyPrintAST } from '../utils';
import { it, expect } from 'vitest';

it('can pretty print the AST', () => {
  expect(
    prettyPrintAST(
      block(
        assign('A', c('+', l(1), l(2))),
        col(l(1), l(2)),
        prop('Foo', 'Bar')
      )
    )
  ).toMatchInlineSnapshot(`
    "(block
      (assign
        (def A)
        (+ 1 2))
      (column 1 2)
      (prop (ref Foo).Bar))"
  `);
});

it('can pretty print tables', () => {
  expect(
    prettyPrintAST(
      table('Table', {
        Col1: col(1, 2, 3),
        Col2: l(1),
      })
    )
  ).toMatchInlineSnapshot(`
    "(table Table
      Col1 (column 1 2 3)
      Col2 1)"
  `);
});
