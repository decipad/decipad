import { Program, Result } from '@decipad/computer';
import { useComputer } from '@decipad/react-contexts';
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

  const dropdownOptions = computer.getSpecialResults$.use('category');

  return useMemo(() => {
    return {
      dropdownResult: dropdownResult?.result,
      dropdownOptions,
    };
  }, [dropdownResult?.result, dropdownOptions]);
};
