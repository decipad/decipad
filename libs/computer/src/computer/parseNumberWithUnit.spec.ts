import { prettyPrintAST } from '..';
import { parseNumberWithUnit } from './parseNumberWithUnit';

it('can parse a number', () => {
  expect(
    prettyPrintAST(parseNumberWithUnit('1', new Set()))
  ).toMatchInlineSnapshot(`"1"`);
});

it.only('can parse a number with unit', () => {
  expect(
    prettyPrintAST(parseNumberWithUnit('1 banana', new Set()))
  ).toMatchInlineSnapshot(`"(* 1 (ref banana))"`);
});

it('only accepts number with unit', () => {
  expect(
    prettyPrintAST(parseNumberWithUnit('a = 1', new Set()))
  ).toMatchInlineSnapshot();
});
