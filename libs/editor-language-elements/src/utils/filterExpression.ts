import { Filter, FilterType, FilterWithValue } from '@decipad/editor-types';
import { type AST } from '@decipad/language-interfaces';
import { fromNumber } from '@decipad/number';
import { dateToAST } from 'libs/parse/src/utils/dateToAST';

const getLiteral = (filter: FilterWithValue): AST.Literal | AST.Date => {
  switch (filter.type) {
    case 'date': {
      return dateToAST(
        {
          kind: 'date',
          date: filter.value.specificity,
        },
        BigInt(filter.value.time)
      );
    }
    case 'number': {
      return {
        type: 'literal',
        args: ['number', fromNumber(filter.value)],
      };
    }
    case 'string': {
      return {
        type: 'literal',
        args: ['string', filter.value as string],
      };
    }
    case 'boolean': {
      return {
        type: 'literal',
        args: ['boolean', filter.value as boolean],
      };
    }
  }
};

const getComparisonArguments = (filter: FilterWithValue): AST.ArgList => {
  switch (filter.type) {
    case 'date':
    case 'boolean':
    case 'number': {
      return {
        type: 'argument-list',
        args: [
          {
            type: 'externalref',
            args: [filter.columnId],
          },
          getLiteral(filter),
        ],
      };
    }
    case 'string': {
      return {
        type: 'argument-list',
        args: [
          {
            type: 'function-call',
            args: [
              {
                type: 'funcref',
                args: ['lowercase'],
              },
              {
                type: 'argument-list',
                args: [
                  {
                    type: 'externalref',
                    args: [filter.columnId],
                  },
                ],
              },
            ],
          },
          {
            type: 'function-call',
            args: [
              {
                type: 'funcref',
                args: ['lowercase'],
              },
              {
                type: 'argument-list',
                args: [getLiteral(filter)],
              },
            ],
          },
        ],
      };
    }
  }
};

export const filterExpression = (
  filters: Filter<FilterType>[]
): AST.Expression | undefined => {
  const filterExpressions = filters
    .filter((filter): filter is FilterWithValue => filter.value !== undefined)
    .map((filter): AST.Expression => {
      return {
        type: 'function-call',
        args: [
          {
            type: 'funcref',
            args: ['=='],
          },
          getComparisonArguments(filter),
        ],
      };
    });

  if (!filterExpressions.length) {
    return undefined;
  }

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
