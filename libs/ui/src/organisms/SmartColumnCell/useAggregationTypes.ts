import { getNode, isElement } from '@udecode/plate';
import { useMemo } from 'react';
import { Path } from 'slate';
import {
  ELEMENT_TH,
  TableCellType,
  TableColumn,
  useTEditorRef,
} from '@decipad/editor-types';
import { useTableColumnFormulaResult } from '@decipad/react-contexts';
import {
  AggregationType,
  columnAggregationTypes,
} from './columnAggregationTypes';
import { Column } from '../../types';

interface UseAggregationTypeProps {
  column: Column;
  tablePath?: Path;
  columnIndex: number;
}

export const useAggregationTypes = ({
  column,
  tablePath,
  columnIndex,
}: UseAggregationTypeProps): AggregationType[] => {
  const editor = useTEditorRef();
  const headerElement = useMemo(() => {
    const columnHeaderPath = tablePath && [...tablePath, 1, columnIndex];
    const el = columnHeaderPath && getNode(editor, columnHeaderPath);
    if (isElement(el) && el.type === ELEMENT_TH) {
      return el;
    }
    return undefined;
  }, [columnIndex, editor, tablePath]);

  // const formulaResult = useTableColumnFormulaResult(headerElement);
  // console.log({ formulaResult });
  // if (formulaResult) {
  //   // it's a forumla, so we must infer the column type
  //   return columnAggregationTypes({
  //     ...column,
  //     cellType: formulaResult.type as unknown as TableColumn['cellType'],
  //   });
  // }

  return columnAggregationTypes(column);
};
