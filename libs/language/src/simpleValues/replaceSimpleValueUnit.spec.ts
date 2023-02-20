import { AST, decilang } from '../parser';
import { prettyPrintAST } from '../parser/utils';
import { U } from '../utils';
import { replaceSimpleValueUnit } from './replaceSimpleValueUnit';

const snapshot = (exp?: AST.Expression) => exp && prettyPrintAST(exp);

it('replaces a unit', () => {
  expect(
    snapshot(
      replaceSimpleValueUnit(decilang<AST.FunctionCall>`10 km`, U('miles'))
    )
  ).toMatchInlineSnapshot(`"(implicit* 10 (ref miles))"`);

  expect(
    snapshot(replaceSimpleValueUnit(decilang<AST.FunctionCall>`10 km`, '%'))
  ).toMatchInlineSnapshot(`"10%"`);

  expect(
    snapshot(replaceSimpleValueUnit(decilang<AST.FunctionCall>`10 km`, U('km')))
  ).toMatchInlineSnapshot(`"(implicit* 10 (ref km))"`);

  expect(
    snapshot(
      replaceSimpleValueUnit(decilang<AST.FunctionCall>`10 km/(s**2)`, null)
    )
  ).toMatchInlineSnapshot(`"10"`);

  expect(
    snapshot(
      replaceSimpleValueUnit(decilang<AST.FunctionCall>`10 km/(s**2)`, '%')
    )
  ).toMatchInlineSnapshot(`"10%"`);

  expect(
    snapshot(
      replaceSimpleValueUnit(
        decilang<AST.FunctionCall>`10 km/(s**2)`,
        U('miles/USD')
      )
    )
  ).toMatchInlineSnapshot(`"(implicit* 10 (/ (ref miles) (ref USD)))"`);
});
