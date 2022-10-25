import { getOnly } from '@decipad/utils';
import { createProgramFromMultipleStatements } from './parseUtils';
import { IdentifiedBlock, Program } from '../types';
import { prettyPrintAST } from '..';

it('creates multiple statements for legacy multi-statement usage', () => {
  const prettyPrint = (p: Program) =>
    p.map((block) => {
      if (block.type === 'identified-block') {
        const node = getOnly((block as IdentifiedBlock).block.args);
        return prettyPrintAST(node);
      }
      return `Syntax error: ${block.error?.message}`;
    });

  expect(prettyPrint(createProgramFromMultipleStatements('1\n2')))
    .toMatchInlineSnapshot(`
      Array [
        "1",
        "2",
      ]
    `);

  expect(prettyPrint(createProgramFromMultipleStatements(' ')))
    .toMatchInlineSnapshot(`
      Array [
        "(noop)",
      ]
    `);

  expect(prettyPrint(createProgramFromMultipleStatements('syntax --/-- error')))
    .toMatchInlineSnapshot(`
      Array [
        "Syntax error: Syntax error",
      ]
    `);
});
