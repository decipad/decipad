import { useEditorRef } from '@udecode/plate';
import { dequal } from 'dequal';
import { useEffect, useState } from 'react';
import { distinctUntilChanged, map, Observable } from 'rxjs';
import { ReactEditor } from 'slate-react';

import {
  ELEMENT_TD,
  TableCellElement,
  TableHeaderElement,
} from '@decipad/editor-types';
import { Computer, Result } from '@decipad/language';
import { useComputer } from '@decipad/react-contexts';
import { noop } from '@decipad/utils';
import { useEditorTableContext } from '../../contexts/EditorTableContext';

function subscribeToFormulaResult(
  computer: Computer,
  blockId: string,
  rowIndex: number,
  columnIndex: number
): Observable<Result<'table'>> {
  return computer.results.pipe(
    map((computeRes) => {
      const table = computeRes.blockResults[blockId]?.results[0] as
        | Result<'table'>
        | undefined;
      if (table == null || table.type.kind !== 'table') {
        return null;
      }
      const type = table.type.columnTypes[columnIndex];
      const value = table.value[columnIndex]?.[rowIndex];
      if (!type || !value) {
        return null;
      }
      return { type, value };
    }),
    distinctUntilChanged(dequal)
  );
}

export function useFormulaResult(
  element: TableHeaderElement | TableCellElement
): Result<'table'> | null {
  const editor = useEditorRef();
  const computer = useComputer();
  const [result, setResult] = useState<Result<'table'> | null>(null);
  const tableContext = useEditorTableContext();

  useEffect(() => {
    if (element.type === ELEMENT_TD) {
      const path = ReactEditor.findPath(editor, element);
      const headerRowCount = 1; // the first <tr> is the column headers
      const rowIndex = path[path.length - 2] - headerRowCount;
      const colIndex = path[path.length - 1];

      if (tableContext.cellTypes[colIndex]?.kind === 'table-formula') {
        const sub = subscribeToFormulaResult(
          computer,
          tableContext.blockId,
          rowIndex,
          colIndex
        ).subscribe(setResult);
        return () => sub.unsubscribe();
      }
      // When switching away from the "formula" type, remove the CodeResult element.
      setResult(null);
    }

    return noop;
  }, [editor, computer, element, tableContext]);

  return result;
}
