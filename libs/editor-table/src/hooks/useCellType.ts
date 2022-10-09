import {
  TableCellElement,
  CellValueType,
  TableHeaderElement,
  useTEditorRef,
} from '@decipad/editor-types';
import { useBlockSelector } from '@decipad/editor-utils';
import { getNode } from '@udecode/plate';
import { useCallback } from 'react';
import { Path } from 'slate';
import { useColumnInferredType } from './useColumnInferredType';

type TableCellOrHeaderElement = TableCellElement | TableHeaderElement;

export const useCellType = (
  element: TableCellOrHeaderElement
): CellValueType | undefined => {
  const editor = useTEditorRef();
  const selectHeader = useCallback(
    (_: TableCellOrHeaderElement, cellPath: Path) => {
      const colIndex = cellPath[cellPath.length - 1];
      const tablePath = cellPath.slice(0, -2);
      const headerPath = [...tablePath, 1, colIndex];
      return getNode<TableHeaderElement>(editor, headerPath) ?? undefined;
    },
    [editor]
  );
  const header = useBlockSelector(element, selectHeader);

  return useColumnInferredType(header)?.type ?? { kind: 'anything' };
};
