import { AST } from '@decipad/language-interfaces';
import DeciNumber, {
  DeciNumberInput,
  isDeciNumberInput,
} from '@decipad/number';

interface Filter {
  columnId: string;
  value: string | DeciNumberInput;
}

const getLiteral = (value: string | DeciNumberInput): AST.Literal => {
  if (typeof value === 'string') {
    return {
      type: 'literal',
      args: ['string', value],
    };
  }

  if (isDeciNumberInput(value)) {
    return {
      type: 'literal',
      args: ['number', new DeciNumber(value)],
    };
  }
  throw new Error(
    `Could not get literal for value of type ${typeof value}: ${String(value)}`
  );
};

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
            getLiteral(filter.value),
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
