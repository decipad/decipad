import {
  TableCellElement,
  CellValueType,
  TableHeaderElement,
  useTEditorRef,
} from '@decipad/editor-types';
import { useBlockSelector } from '@decipad/react-contexts';
import { findNodePath, getNode } from '@udecode/plate';
import { useColumnInferredType } from './useColumnInferredType';

export const useCellType = (
  element: TableCellElement | TableHeaderElement
): CellValueType | undefined => {
  const editor = useTEditorRef();
  const header = useBlockSelector(element, (el) => {
    const cellPath = findNodePath(editor, el);
    if (cellPath) {
      const colIndex = cellPath[cellPath.length - 1];
      const tablePath = cellPath.slice(0, -2);
      const headerPath = [...tablePath, 1, colIndex];
      return getNode<TableHeaderElement>(editor, headerPath) ?? undefined;
    }
    return undefined;
  });

  return useColumnInferredType(header)?.type ?? { kind: 'anything' };
};
