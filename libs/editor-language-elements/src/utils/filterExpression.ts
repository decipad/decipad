import { AST } from '@decipad/language-interfaces';

interface Filter {
  columnId: string;
  value: string;
}

export const filterExpression = (
  filters: Filter[]
): AST.Expression | undefined => {
  if (!filters.length) {
    return undefined;
  }
  const filterExpressions = filters.map((filter): AST.Expression => {
    return {
      type: 'function-call',
      args: [
        {
          type: 'funcref',
          args: ['=='],
        },
        {
          type: 'argument-list',
          args: [
            {
              type: 'externalref',
              args: [filter.columnId],
            },
            {
              type: 'literal',
              args: ['string', filter.value],
            },
          ],
        },
      ],
    };
  });

  return filterExpressions.reduce((exp, filter): AST.Expression => {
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
};
