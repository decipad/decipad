import { findNodePath } from '@udecode/plate';
import { dequal } from 'dequal';
import { useEffect, useState } from 'react';
import { distinctUntilChanged, map, Observable, Subscription } from 'rxjs';

import {
  MyReactEditor,
  TableCellElement,
  TableHeaderElement,
  useTEditorRef,
} from '@decipad/editor-types';
import { Computer, Result } from '@decipad/computer';
import { useComputer } from '@decipad/react-contexts';
import { useEditorTableContext } from './editor-table';

function columnFormulaResult$(
  computer: Computer,
  blockId: string,
  columnIndex: number
): Observable<Result.Result<'column'> | null> {
  return computer.results.pipe(
    map((computeRes) => {
      const table = computeRes.blockResults[blockId]?.results[0] as
        | Result.Result<'table'>
        | undefined;

      if (table == null || table.type.kind !== 'table') {
        return null;
      }
      return table;
    }),
    distinctUntilChanged(dequal),
    map((table) => {
      if (table) {
        const type = table.type.columnTypes[columnIndex];
        const value = table.value[columnIndex];
        if (type && value) {
          return { type, value };
        }
      }
      return null;
    })
  );
}

function cellFormulaResult$(
  computer: Computer,
  blockId: string,
  rowIndex: number,
  columnIndex: number
): Observable<Result.Result<'table'> | null> {
  return computer.results.pipe(
    map((computeRes) => {
      const table = computeRes.blockResults[blockId]?.results[0] as
        | Result.Result<'table'>
        | undefined;

      if (table == null || table.type.kind !== 'table') {
        return null;
      }
      return table;
    }),
    distinctUntilChanged(dequal),
    map((table) => {
      if (table) {
        const type = table.type.columnTypes[columnIndex];
        const value = table.value[columnIndex]?.[rowIndex];

        if (type && value) {
          return { type, value };
        }
      }
      return null;
    })
  );
}

const findFormulaCoordinates = (
  editor: MyReactEditor,
  element: TableCellElement | TableHeaderElement | undefined
): [rowIdx: number, colIdx: number] | undefined => {
  const path = element && findNodePath(editor, element);
  if (!path) {
    return;
  }
  const headerRowCount = 2; // skip caption and column headers
  const rowIndex = path[path.length - 2] - headerRowCount;
  const colIndex = path[path.length - 1];

  return [rowIndex, colIndex];
};

export function useTableColumnFormulaResultForElement(
  element: TableCellElement | TableHeaderElement
): Result.Result<'table'> | null {
  const editor = useTEditorRef();
  const computer = useComputer();
  const [result, setResult] = useState<Result.Result<'table'> | null>(null);
  const tableContext = useEditorTableContext();

  const coordinates = findFormulaCoordinates(editor, element);

  useEffect(() => {
    if (!coordinates || !element) {
      return;
    }
    const [rowIndex, colIndex] = coordinates;
    let sub: Subscription;
    if (tableContext.cellTypes[colIndex]?.kind === 'table-formula') {
      sub = cellFormulaResult$(
        computer,
        tableContext.blockId,
        rowIndex,
        colIndex
      ).subscribe(setResult);
    } else {
      // When switching away from the "formula" type, remove the CodeResult element.
      setResult(null);
    }

    return () => sub?.unsubscribe();
  }, [computer, element, tableContext, coordinates]);

  return result;
}

export function useTableColumnFormulaResultForColumn(
  colIndex: number
): Result.Result<'column'> | null {
  const computer = useComputer();
  const [result, setResult] = useState<Result.Result<'column'> | null>(null);
  const tableContext = useEditorTableContext();

  useEffect(() => {
    let sub: Subscription;
    if (tableContext.cellTypes[colIndex]?.kind === 'table-formula') {
      sub = columnFormulaResult$(
        computer,
        tableContext.blockId,
        colIndex
      ).subscribe(setResult);
    } else {
      // When switching away from the "formula" type, remove the CodeResult element.
      setResult(null);
    }

    return () => sub?.unsubscribe();
  }, [computer, tableContext, colIndex]);

  return result;
}
