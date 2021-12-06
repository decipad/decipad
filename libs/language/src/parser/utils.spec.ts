import { getDefined } from '@decipad/utils';
import { as, assign, block, c, col, l, prop, table, units } from '../utils';
import { prettyPrintAST, prettyPrintSolutions } from './utils';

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
        (+ {\\"s\\":\\"1\\",\\"n\\":\\"1\\",\\"d\\":\\"1\\"} {\\"s\\":\\"1\\",\\"n\\":\\"2\\",\\"d\\":\\"1\\"}))
      (column {\\"s\\":\\"1\\",\\"n\\":\\"1\\",\\"d\\":\\"1\\"} {\\"s\\":\\"1\\",\\"n\\":\\"2\\",\\"d\\":\\"1\\"})
      (prop (ref Foo).Bar))"
  `);
});

const meters = {
  exp: 1n,
  known: true,
  multiplier: 1,
  unit: 'meters',
};
it('can pretty print units', () => {
  expect(
    prettyPrintAST(as(l(10, meters), getDefined(units(meters))))
  ).toMatchInlineSnapshot(
    `"(directive as {\\"s\\":\\"1\\",\\"n\\":\\"10\\",\\"d\\":\\"1\\"}meters meters)"`
  );
});

it('can pretty print tables', () => {
  expect(
    prettyPrintAST(
      table({
        Col1: col(1, 2, 3),
        Col2: l(1),
      })
    )
  ).toMatchInlineSnapshot(`
    "(table
      Col1 (column {\\"s\\":\\"1\\",\\"n\\":\\"1\\",\\"d\\":\\"1\\"} {\\"s\\":\\"1\\",\\"n\\":\\"2\\",\\"d\\":\\"1\\"} {\\"s\\":\\"1\\",\\"n\\":\\"3\\",\\"d\\":\\"1\\"})
      Col2 {\\"s\\":\\"1\\",\\"n\\":\\"1\\",\\"d\\":\\"1\\"})"
  `);
});

it('can print multiple parsed solutions', () => {
  expect(prettyPrintSolutions([l(1), l(2)])).toMatchInlineSnapshot(`
    "Result:
    {\\"s\\":\\"1\\",\\"n\\":\\"1\\",\\"d\\":\\"1\\"}
    -------
    Result:
    {\\"s\\":\\"1\\",\\"n\\":\\"2\\",\\"d\\":\\"1\\"}
    -------
    "
  `);
});
