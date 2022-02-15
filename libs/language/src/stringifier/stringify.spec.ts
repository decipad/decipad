import { AST } from '..';
import { parse } from '../parser/parser';
import { stringifyAST } from './stringify';

const qParse = (source: string) => parse(source)[0] as AST.Node;

const testStringifyAST = (source: string) => {
  const parsed = qParse(source);
  const stringified = stringifyAST(parsed);

  // Ensure the AST is equivalent to the input
  expect(stringifyAST(parsed)).toEqual(stringifyAST(qParse(stringified)));

  return stringified;
};

it('can stringify numbers bools and strings', () => {
  expect(testStringifyAST('1')).toEqual('1');
  expect(testStringifyAST('true')).toEqual('true');
  expect(testStringifyAST('"1"')).toEqual('"1"');
});

it('can stringify dates', () => {
  expect(testStringifyAST('date(2020)')).toMatchInlineSnapshot(`"date(2020)"`);
  expect(
    testStringifyAST('date(2020-10-23T05:04:05.000)')
  ).toMatchInlineSnapshot(`"date(2020-10-23T05:04:05.000)"`);
});

it('can stringify unit-ed numbers', () => {
  expect(testStringifyAST('10 metres')).toMatchInlineSnapshot(`"10 metres"`);
  expect(testStringifyAST('10 (meters/second)')).toMatchInlineSnapshot(
    `"10 (meters / second)"`
  );
  expect(testStringifyAST('10 (meters/second^2)')).toMatchInlineSnapshot(
    `"10 (meters / second ^ 2)"`
  );
  expect(testStringifyAST('10 (meters^2/second)')).toMatchInlineSnapshot(
    `"10 (meters ^ 2 / second)"`
  );
  expect(testStringifyAST('10 (meters/(second * 2))')).toMatchInlineSnapshot(
    `"10 (meters / (second * 2))"`
  );
  expect(testStringifyAST('10 (meters/second * 2)')).toMatchInlineSnapshot(
    `"10 (meters / second * 2)"`
  );
});

it('can stringify more operators', () => {
  expect(testStringifyAST('10 < 10 == true')).toMatchInlineSnapshot(
    `"10 < 10 == true"`
  );
  expect(testStringifyAST('true || true && false')).toMatchInlineSnapshot(
    `"true || true && false"`
  );
  expect(testStringifyAST('true && true || false')).toMatchInlineSnapshot(
    `"true && true || false"`
  );
});
