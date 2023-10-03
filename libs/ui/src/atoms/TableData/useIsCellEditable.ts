import type { CellProps } from './types';
import { usePipedCellPluginOption } from './usePipedCellPluginOption';

export const useIsCellEditable = (cellProps: CellProps) => {
  const { plugins, isUserContent, isTableFrozen } = cellProps;
  const useEditable = usePipedCellPluginOption(plugins, 'useEditable');
  const baseEditable = isUserContent && !isTableFrozen;
  return useEditable(baseEditable, cellProps);
};
