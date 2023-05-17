import { AST, prettyPrintAST } from '@decipad/computer';
import { parseWorkerResult } from './parseWorkerResult';

const J = (obj: any) => JSON.stringify(obj);
const maybePrettyPrintAST = (node?: AST.Node) => {
  if (node) {
    return prettyPrintAST(node);
  }
  return undefined;
};

it('should return undefined for certain types', () => {
  expect(parseWorkerResult(J(() => {}))).toMatchInlineSnapshot(`undefined`);
  expect(parseWorkerResult(J(undefined))).toMatchInlineSnapshot(`undefined`);
});

it('should return valid AST nodes for strings', () => {
  expect(maybePrettyPrintAST(parseWorkerResult(J('myString'))))
    .toMatchInlineSnapshot(`
    "(assign
      (def jsblock)
      \\"myString\\")"
  `);
});

it('should return valid AST nodes for numbers', () => {
  expect(maybePrettyPrintAST(parseWorkerResult(J(420)))).toMatchInlineSnapshot(`
    "(assign
      (def jsblock)
      420)"
  `);
});

it('should return undefined for objects', () => {
  expect(
    maybePrettyPrintAST(parseWorkerResult(J({ object: 'i am object' })))
  ).toMatchInlineSnapshot(`undefined`);
});

it.todo('should return table for array with same object inside');
