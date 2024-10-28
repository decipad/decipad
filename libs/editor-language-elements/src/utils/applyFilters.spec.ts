/* eslint-disable no-restricted-imports */
import { expect, describe, it } from 'vitest';
import { Filter } from '@decipad/editor-types';
import { AST } from '@decipad/language-interfaces';
import { prettyPrintAST } from '@decipad/language';
import { applyFilters } from './applyFilters';

describe('applyFilters', () => {
  it('should apply filters', () => {
    const expression: AST.Expression = {
      type: 'literal',
      args: ['string', 'hello'],
    };
    const filters: Filter[] = [
      {
        filterName: 'filter',
        columnId: 'column1',
        value: 'val1',
      },
      {
        filterName: 'filter2',
        columnId: 'column2',
        value: 'val2',
      },
    ];

    const result = applyFilters(expression, filters);

    expect(prettyPrintAST(result)).toMatchInlineSnapshot(
      `"(filter "hello" (and (eq "hello" "val1") (eq "hello" "val2")))"`
    );
  });
});
