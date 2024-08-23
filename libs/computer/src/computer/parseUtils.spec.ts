import { expect, describe, it } from 'vitest';
import type { Program } from '@decipad/computer-interfaces';
import { createProgramFromMultipleStatements } from './parseUtils';
import { prettyPrintProgramBlock } from '../testUtils';
import { it, expect } from 'vitest';

it('creates multiple statements for legacy multi-statement usage', () => {
  const prettyPrint = (p: Program) =>
    p.map((block) => prettyPrintProgramBlock(block));

  expect(prettyPrint(createProgramFromMultipleStatements('1n2')))
    .toMatchInlineSnapshot(`
      [
        "1",
        "2",
      ]
    `);

  expect(prettyPrint(createProgramFromMultipleStatements(' ')))
    .toMatchInlineSnapshot(`
      [
        "(noop)",
      ]
    `);

  expect(prettyPrint(createProgramFromMultipleStatements('syntax --/-- error')))
    .toMatchInlineSnapshot(`
      [
        "Syntax error: Syntax error",
      ]
    `);
});
