import { SerializedType } from '@decipad/computer';
import {
  useEditorChange,
  useEditorChangeCallback,
} from '@decipad/editor-hooks';
import {
  DataViewElement,
  ELEMENT_DATA_VIEW_TR,
  MyEditor,
} from '@decipad/editor-types';
import { assertElementType, matchNodeType } from '@decipad/editor-utils';
import { findNode, findNodePath } from '@udecode/plate';
import { useCallback, useEffect, useState } from 'react';
import { Path } from 'slate';
import { useDataViewActions, useSortColumns } from '.';
import { AggregationKind, Column } from '../types';

interface UseDataViewProps {
  editor: MyEditor;
  element: DataViewElement;
  availableColumns: Column[] | undefined;
}

type UseDataViewReturnType = {
  tableName?: string;
  onDelete: () => void;
  onInsertColumn: (name: string, serializedType: SerializedType) => void;
  onDeleteColumn: (dataViewHeaderPath: Path) => void;
  onVariableNameChange: (newName: string) => void;
  sortedColumns: Column[] | undefined;
  selectedAggregationTypes: Array<AggregationKind | undefined>;
  selectedRoundings: Array<string | undefined>;
};

const greaterOrEqualToZero = (n: number): boolean => n >= 0;

export const useDataView = ({
  editor,
  element,
  availableColumns,
}: UseDataViewProps): UseDataViewReturnType => {
  const {
    onDelete,
    onInsertColumn,
    onDeleteColumn,
    onVariableNameChange,
    setDataColumns,
    columnChanges$,
  } = useDataViewActions(editor, element);
  const [sortedColumns, setSortedColumns] = useState<Column[] | undefined>();

  const sortColumns = useSortColumns({
    sortedColumns,
    setSortedColumns,
    availableColumns,
  });

  const selectColumnOrder = useCallback((): number[] | undefined => {
    if (!availableColumns) {
      return;
    }
    const dataViewPath = findNodePath(editor, element);

    if (dataViewPath) {
      const columnRowEntry = findNode(editor, {
        at: dataViewPath,
        match: matchNodeType(ELEMENT_DATA_VIEW_TR),
      });
      if (columnRowEntry) {
        const [columnRow] = columnRowEntry;
        assertElementType(columnRow, ELEMENT_DATA_VIEW_TR);
        const columnHeaders = columnRow.children;
        return columnHeaders
          .map((column) =>
            availableColumns.findIndex(
              (c) => c.name === column.name || c.blockId === column.name
            )
          )
          .filter(greaterOrEqualToZero);
      }
    }
    return undefined;
  }, [availableColumns, editor, element]);

  useEditorChangeCallback(selectColumnOrder, sortColumns, {
    injectObservable: columnChanges$,
    debounceTimeMs: 2000,
  });

  const selectedAggregationTypes = useEditorChange(
    useCallback(
      () => element.children[1]?.children?.map((th) => th.aggregation),
      [element.children]
    )
  );

  const selectedRoundings = useEditorChange(
    useCallback(
      () => element.children[1]?.children?.map((th) => th.rounding),
      [element.children]
    )
  );

  useEffect(() => {
    if (availableColumns) {
      setDataColumns(availableColumns);
    }
  }, [availableColumns, setDataColumns]);

  return {
    onDelete,
    onInsertColumn,
    onDeleteColumn,
    onVariableNameChange,
    sortedColumns,
    selectedAggregationTypes,
    selectedRoundings,
  };
};
