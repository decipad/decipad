import {
  TableCellElement,
  CellValueType,
  TableHeaderElement,
  useTEditorRef,
} from '@decipad/editor-types';
import { useNodePath } from '@decipad/editor-utils';
import { getNode } from '@udecode/plate';
import { useMemo } from 'react';
import { useColumnInferredType } from './useColumnInferredType';

export const useCellType = (
  element: TableCellElement | TableHeaderElement
): CellValueType | undefined => {
  const editor = useTEditorRef();
  const path = useNodePath(element);
  const headerPath = useMemo(() => {
    if (path) {
      const colIndex = path[path.length - 1];
      const tablePath = path.slice(0, -2);
      return [...tablePath, 1, colIndex];
    }
    return undefined;
  }, [path]);

  const header = useMemo(() => {
    return (
      (headerPath && getNode<TableHeaderElement>(editor, headerPath)) ??
      undefined
    );
  }, [editor, headerPath]);

  return useColumnInferredType(header)?.type;
};
