import { Result } from '@decipad/computer';
import { IdentifiedError, IdentifiedResult } from '../../../computer/src/types';

export const selectTableResult = (
  result: Readonly<IdentifiedError> | Readonly<IdentifiedResult> | undefined
): Result.Result<'table'> | Result.Result<'pending'> => {
  const tableResult = result?.result;
  if (tableResult?.type.kind === 'table') {
    return tableResult as Result.Result<'table'>;
  }
  return {
    type: {
      kind: 'pending',
    },
    value: Result.Unknown,
  };
};
