import { findNodePath } from '@udecode/plate';
import { Result } from '@decipad/computer';
import {
  MyReactEditor,
  TableCellElement,
  TableHeaderElement,
  useTEditorRef,
} from '@decipad/editor-types';
import { useComputer, useEditorTableContext } from '@decipad/react-contexts';
import { findGreatestOffsets } from 'libs/language/src/tables/evaluate';

export function useTableColumnFormulaResultForCell(
  element: TableCellElement | TableHeaderElement
): Result.Result | undefined {
  const editor = useTEditorRef();
  const computer = useComputer();

  const [rowIndex, colIndex] = findFormulaCoordinates(editor, element);
  const columnBlockId = useColumnBlockId(colIndex);

  return computer.getBlockIdResult$.useWithSelector((result) => {
    const column = getColumnResult(result?.result);

    const ast = result?.type === 'identified-error' ? undefined : result?.ast;
    let lowest = 0;
    let highest = 0;
    if (ast?.type === 'table-column-assign') {
      const offsets = findGreatestOffsets(ast.args[2]);
      lowest = offsets[0];
      highest = offsets[1]; // currently not used
    }

    if (column && rowIndex != null) {
      const type = column.type.cellType;
      const value = column.value.at(rowIndex);

      const { length } = column.value;
      if (rowIndex < lowest || rowIndex > length - highest) {
        return undefined;
      }

      return (type && value && { type, value }) || undefined;
    }
    return undefined;
  }, columnBlockId);
}

export function useTableColumnFormulaResultForColumn(
  colIndex?: number
): Result.Result<'column'> | undefined {
  const computer = useComputer();
  const blockId = useColumnBlockId(colIndex);

  return getColumnResult(computer.getBlockIdResult$.use(blockId)?.result);
}

const findFormulaCoordinates = (
  editor: MyReactEditor,
  element: TableCellElement | TableHeaderElement | undefined
) => {
  const path = element && findNodePath(editor, element);
  if (!path) {
    return [undefined, undefined] as const;
  }
  const headerRowCount = 2; // skip caption and column headers
  const rowIndex = path[path.length - 2] - headerRowCount;
  const colIndex = path[path.length - 1];

  return [rowIndex, colIndex] as const;
};

const getColumnResult = (result: Result.Result | undefined) => {
  if (result?.type.kind === 'column') {
    return result as Result.Result<'column'>;
  }
  return undefined;
};

const useColumnBlockId = (colIndex?: number) => {
  const { cellTypes, columnBlockIds } = useEditorTableContext();

  return colIndex != null && cellTypes[colIndex]?.kind === 'table-formula'
    ? columnBlockIds.at(colIndex)
    : undefined;
};
