import { Result, isTableResult } from '@decipad/computer';
import { IdentifiedError, IdentifiedResult } from '../../../computer/src/types';

export const selectTableResult = (
  result: Readonly<IdentifiedError> | Readonly<IdentifiedResult> | undefined
): Result.Result<'table' | 'materialized-table'> | Result.Result<'pending'> => {
  const tableResult = result?.result;
  if (isTableResult(tableResult)) {
    return tableResult as Result.Result<'table' | 'materialized-table'>;
  }
  return {
    type: {
      kind: 'pending',
    },
    value: Result.Unknown,
  };
};
