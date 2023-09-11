import { useComputer } from '@decipad/react-contexts';
import { useResolved } from '@decipad/react-utils';
import { useMemo } from 'react';
import { materializeResult } from '@decipad/computer';

export const useMaterializedDropdownResult = (blockId: string | undefined) => {
  const computer = useComputer();

  const dropdownResult = computer.getBlockIdResult$.use(blockId)?.result;

  const hasResult = dropdownResult?.type.kind === 'pending';

  const materializedDropdownResult = useResolved(
    useMemo(
      () => (hasResult ? materializeResult(dropdownResult) : undefined),
      [dropdownResult, hasResult]
    )
  );

  return materializedDropdownResult;
};
