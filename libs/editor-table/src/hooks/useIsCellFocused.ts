import { useSelected } from 'slate-react';
import { useTableStore } from '../contexts/tableStore';

export const useIsCellFocused = () => {
  const selectedCells = useTableStore().get.selectedCells() ?? [];
  const focused = useSelected();
  return focused && selectedCells.length <= 1;
};
