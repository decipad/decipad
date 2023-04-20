import { Result } from '@decipad/computer';
import { all } from '@decipad/generator-utils';
import { useResolved } from '@decipad/react-utils';
import { useMemo } from 'react';

export const useMaterializedColumnResult = (
  result: Result.Result<'column'> | undefined,
  start = 0,
  end = Infinity
): Result.Result<'materialized-column'> | Result.Result<'pending'> => {
  if (end < start) {
    throw new Error('end needs to be >= start');
  }
  const columnP = useMemo(
    () => (result != null ? all(result.value(start, end)) : undefined),
    [end, result, start]
  );

  const column = useResolved(columnP);

  return useMemo(
    () =>
      result != null && column != null
        ? {
            type: {
              ...result.type,
              kind: 'materialized-column',
            },
            value: column,
          }
        : {
            type: {
              kind: 'pending',
            },
            value: Result.Unknown,
          },
    [column, result]
  );
};
