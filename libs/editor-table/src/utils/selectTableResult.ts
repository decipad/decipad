import { Result, isTableResult } from '@decipad/computer';
import { IdentifiedError, IdentifiedResult } from '../../../computer/src/types';

const unknownResult: Result.Result<'pending'> = {
  type: {
    kind: 'pending',
  },
  value: Result.Unknown,
};

export const selectTableResult = (
  result: Readonly<IdentifiedError> | Readonly<IdentifiedResult> | undefined
): Result.Result<'table' | 'materialized-table'> | Result.Result<'pending'> => {
  const tableResult = result?.result;
  if (isTableResult(tableResult)) {
    return tableResult;
  }
  return unknownResult;
};
