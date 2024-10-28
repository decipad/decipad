import { Filter } from '@decipad/editor-types';
import { AST } from '@decipad/language-interfaces';

export const applyFilters = (
  expression: AST.Expression,
  filters: Filter[]
): AST.Expression => {
  const filterExpressions = filters.map((filter): AST.Expression => {
    return {
      type: 'function-call',
      args: [
        {
          type: 'funcref',
          args: ['eq'],
        },
        {
          type: 'argument-list',
          args: [
            expression,
            {
              type: 'literal',
              args: ['string', filter.value],
            },
          ],
        },
      ],
    };
  });

  const composed = filterExpressions.reduce((exp, filter): AST.Expression => {
    return {
      type: 'function-call',
      args: [
        {
          type: 'funcref',
          args: ['and'],
        },
        {
          type: 'argument-list',
          args: [exp, filter],
        },
      ],
    };
  });

  return {
    type: 'function-call',
    args: [
      {
        type: 'funcref',
        args: ['filter'],
      },
      {
        type: 'argument-list',
        args: [expression, composed],
      },
    ],
  };
};
