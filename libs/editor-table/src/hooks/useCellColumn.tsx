import {
  ELEMENT_TH,
  TableCellElement,
  TableCellType,
  TableHeaderElement,
  useTEditorRef,
} from '@decipad/editor-types';
import { useComputer } from '@decipad/react-contexts';
import { findNodePath } from '@udecode/plate';
import { FC, PropsWithChildren, useMemo } from 'react';
import { templates } from '@decipad/ui';
import { useNodePath, useNodeText } from '@decipad/editor-utils';
import { getDefined } from '@decipad/utils';
import { useCellType } from './useCellType';
import { useIsColumnSelected } from './useIsColumnSelected';
import { useTableCellCategory } from './useTableCellCategory';

const wrapper: Partial<
  Record<TableCellType['kind'], FC<PropsWithChildren<WithCategoryItems>>>
> = {
  category: templates.CategoryCell,
};

const IdentityWrapper: FC<PropsWithChildren> = ({ children }) => (
  <>{children}</>
);

interface WithCategoryItems {
  items: string[];
}

interface UseCellColumn {
  cellType: TableCellType | undefined;
  editable: boolean;
  isSeriesColumn: boolean;
  isColumnSelected: boolean;
  isDisabled: boolean;
  unit: string | undefined;
  nodeText: string;
}

interface UseCellColumnWithoutCategory extends UseCellColumn {
  isCategorical: false;
  Wrapper: FC<PropsWithChildren>;
  items?: undefined;
}

interface UseCellColumnWithCategory extends UseCellColumn {
  isCategorical: true;
  Wrapper: FC<PropsWithChildren<WithCategoryItems>>;
  items: string[];
}

export const useCellColumn = (
  element: TableCellElement | TableHeaderElement
): UseCellColumnWithoutCategory | UseCellColumnWithCategory => {
  const editor = useTEditorRef();
  const computer = useComputer();
  const cellType = useCellType(element);
  const isSeriesColumn = (cellType && cellType.kind === 'series') || false;
  const isCategorical = (cellType && cellType.kind === 'category') || false;
  const editable = useMemo(() => {
    const path = findNodePath(editor, element);
    if (path && path[path.length - 2] !== 2 && isSeriesColumn) {
      // first data row
      return false;
    }
    return true;
  }, [editor, element, isSeriesColumn]);

  const isColumnSelected = useIsColumnSelected(element);

  const path = useNodePath(element);

  const isDisabled = useMemo(() => {
    return (
      (isSeriesColumn &&
        path &&
        path[path.length - 2] !== 2 &&
        isColumnSelected) ||
      false
    );
  }, [isColumnSelected, isSeriesColumn, path]);

  const cellUnit = cellType && cellType.kind === 'number' && cellType.unit;
  const nodeText = useNodeText(element);

  const unit = useMemo(() => {
    const hasText = nodeText !== '';
    const isSoleNumber = nodeText === Number(nodeText).toString();
    return cellUnit && cellUnit.length > 0 && hasText && isSoleNumber
      ? computer.formatUnit(cellUnit)
      : undefined;
  }, [nodeText, cellUnit, computer]);

  const Wrapper = useMemo(
    () =>
      (element.type !== ELEMENT_TH && cellType && wrapper[cellType.kind]) ||
      undefined,
    [cellType, element.type]
  );

  const items = useTableCellCategory(element);

  const result = {
    cellType,
    editable,
    isSeriesColumn,
    isColumnSelected,
    isDisabled,
    unit,
  };

  if (!isCategorical) {
    return {
      ...result,
      isCategorical,
      Wrapper: IdentityWrapper,
    };
  }
  return {
    ...result,
    isCategorical,
    items,
    Wrapper: getDefined(Wrapper),
  };
};
