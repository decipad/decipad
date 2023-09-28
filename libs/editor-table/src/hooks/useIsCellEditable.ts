import { useEditorTableContext } from '@decipad/react-contexts';
import type { CellProps } from '../types';
import { usePipedCellPluginOption } from './usePipedCellPluginOption';

export const useIsCellEditable = (cellProps: CellProps) => {
  const { tableFrozen } = useEditorTableContext();
  console.log('tableFrozen', tableFrozen);
  const { plugins } = cellProps;
  const useEditable = usePipedCellPluginOption(plugins, 'useEditable');
  return useEditable(!tableFrozen, cellProps);
};
