import {
  TableCellElement,
  TableCellType,
  TableHeaderElement,
  useTEditorRef,
} from '@decipad/editor-types';
import { useComputer } from '@decipad/react-contexts';
import { findNodePath, getNodeString } from '@udecode/plate';
import { useMemo } from 'react';
import { useCellType } from './useCellType';
import { useIsColumnSelected } from './useIsColumnSelected';

interface UseCellColumn {
  cellType: TableCellType | undefined;
  editable: boolean;
  isSeriesColumn: boolean;
  isColumnSelected: boolean;
  isDisabled: boolean;
  unit: string | undefined;
}

export const useCellColumn = (
  element: TableCellElement | TableHeaderElement
): UseCellColumn => {
  const cellType = useCellType(element);
  const editor = useTEditorRef();
  const isSeriesColumn = useMemo(
    () => (cellType && cellType.kind === 'series') || false,
    [cellType]
  );
  const editable = useMemo(() => {
    const path = findNodePath(editor, element);
    if (path && path[path.length - 2] !== 2 && isSeriesColumn) {
      // first data row
      return false;
    }
    return true;
  }, [editor, element, isSeriesColumn]);

  const isColumnSelected = useIsColumnSelected(element);

  const isDisabled = useMemo(() => {
    const path = findNodePath(editor, element);
    return (
      (isSeriesColumn &&
        path &&
        path[path.length - 2] !== 2 &&
        isColumnSelected) ||
      false
    );
  }, [editor, element, isColumnSelected, isSeriesColumn]);

  const computer = useComputer();
  const nodeText = getNodeString(element).trim();
  const hasText = nodeText !== '';
  const isSoleNumber = nodeText === Number(nodeText).toString();
  const unit =
    cellType?.kind === 'number' &&
    cellType.unit?.length &&
    hasText &&
    isSoleNumber
      ? computer.formatUnit(cellType.unit)
      : undefined;

  return {
    cellType,
    editable,
    isSeriesColumn,
    isColumnSelected,
    isDisabled,
    unit,
  };
};
