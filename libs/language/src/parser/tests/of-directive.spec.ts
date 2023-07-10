import { parseStatementOrThrow, prettyPrintAST } from '../..';

it('parses of directive', () => {
  expect(
    prettyPrintAST(parseStatementOrThrow('grams of butter'))
  ).toMatchInlineSnapshot(
    `"(directive of (ref grams) (generic-identifier butter))"`
  );
});
