import { Program, Result, materializeResult } from '@decipad/computer';
import { formatResultPreview } from '@decipad/format';
import { useComputer } from '@decipad/react-contexts';
import { useResolved } from '@decipad/react-utils';
import { useMemo } from 'react';

interface UseDropDownConsumerResults {
  dropdownResult: Result.Result | undefined;
  dropdownOptions: Program;
}

/**
 * @param exprRef is technically a varname `exprRef_BlockId`, so use relevant APIs.
 * @param dropdownId, undefined if the cell is NOT a dropdown or no longer available.
 */
export const useDropdownConsumer = (
  exprRef: string,
  dropdownId: string | undefined
): UseDropDownConsumerResults => {
  const computer = useComputer();

  const dropdownResult = computer.getBlockIdResult$.use(exprRef || '');
  const dropdownOptions = computer.getArtifialResults$.useWithSelector(
    (blocks) => blocks.map((b) => b.result),
    dropdownId || ''
  );

  console.log(dropdownResult);
  console.log(dropdownOptions);

  return useMemo(() => {
    return {
      dropdownResult: dropdownResult?.result,
      dropdownOptions,
    };
  }, [dropdownResult?.result, dropdownOptions]);
};
