/* eslint-disable no-underscore-dangle */
import {
  ELEMENT_DATA_VIEW_TH,
  MyEditor,
  DataViewElement,
  DataViewHeader,
  DataViewHeaderRowElement,
} from '@decipad/editor-types';
import {
  useElementMutatorCallback,
  withPath,
  insertNodes,
} from '@decipad/editor-utils';
import { useCallback, useMemo } from 'react';
import {
  findNodePath,
  getNode,
  isText,
  withoutNormalizing,
  hasNode,
} from '@udecode/plate';
import { SerializedType } from '@decipad/computer';
import { nanoid } from 'nanoid';
import { Observable, Subject } from 'rxjs';
import { Path } from 'slate';
import {
  createDeleteText,
  createMoveNodes,
  createRemoveNodes,
  createSetNodes,
} from '@decipad/editor-ops';
import { Column } from '../types';

export interface TableActions {
  onDelete: () => void;
  onVariableNameChange: (newName: string) => void;
  setDataColumns: (columns: Column[]) => void;
  onMoveColumn: (colIndex: number, newColIndex: number) => void;
  onInsertColumn: (columnName: string, serializedType: SerializedType) => void;
  onDeleteColumn: (dataViewHeaderPath: Path) => void;
  columnChanges$: Observable<undefined>;
}

export const useDataViewActions = (
  editor: MyEditor,
  element: DataViewElement | undefined
): TableActions => {
  const onDelete = useCallback(() => {
    const deleteText = createDeleteText('useDataViewActions');

    withPath(editor, element, (path) => {
      deleteText(editor, { at: path });
    });
  }, [editor, element]);

  const columnChanges$ = useMemo(
    () => new Subject<undefined>(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [editor, element]
  );

  const setDataColumns = useCallback(
    (columns: Column[]) => {
      const setNodes = createSetNodes('useDataViewActions');
      const headerRow: DataViewHeaderRowElement | undefined =
        element?.children[1];
      const headerRowPath = headerRow && findNodePath(editor, headerRow);
      if (!headerRowPath) {
        return;
      }
      const existingColumns: DataViewHeader[] | undefined =
        headerRow.children.filter((node) => !isText(node));

      withoutNormalizing(editor, () => {
        const setColumnTypes = () => {
          if (!existingColumns) {
            return;
          }
          for (const existingColumn of existingColumns) {
            const matchingDataColumn = columns.find((column) =>
              column.blockId != null
                ? column.blockId === existingColumn.name
                : column.name === existingColumn.name
            );
            const columnPath = findNodePath(editor, existingColumn);
            if (
              matchingDataColumn &&
              columnPath &&
              hasNode(editor, columnPath)
            ) {
              if (
                matchingDataColumn.type.kind !== 'anything' &&
                matchingDataColumn.type.kind !== 'type-error' &&
                existingColumn.cellType.kind !== matchingDataColumn.type.kind
              ) {
                setNodes(
                  editor,
                  {
                    cellType: matchingDataColumn.type,
                    aggregation: undefined,
                  },
                  { at: columnPath }
                );
              }
            }
          }
        };
        if (editor.withoutCapturingUndo) {
          editor.withoutCapturingUndo(setColumnTypes);
        } else {
          setColumnTypes();
        }
      });
    },
    [editor, element?.children]
  );

  const setVarName = useElementMutatorCallback(editor, element, 'varName');

  const clearColumns = useCallback(() => {
    if (!editor.withoutCapturingUndo) {
      return;
    }
    const moveNodes = createMoveNodes('useDataViewActions');
    const removeNodes = createRemoveNodes('useDataViewActions');

    editor.withoutCapturingUndo(() => {
      withoutNormalizing(editor, () => {
        const headerRow = element?.children[1];
        const headerRowPath = headerRow && findNodePath(editor, headerRow);
        if (!headerRowPath) {
          return;
        }
        const existingColumns: DataViewHeader[] | undefined =
          headerRow.children.filter((node) => !isText(node));
        if (!existingColumns) {
          return;
        }
        for (const existingColumn of existingColumns) {
          const columnPath = findNodePath(editor, existingColumn);
          if (columnPath && hasNode(editor, columnPath)) {
            removeNodes(editor, { at: columnPath });
          }
        }
      });
    });
  }, [editor, element?.children]);

  const onVariableNameChange = useCallback(
    (varName: string) => {
      withoutNormalizing(editor, () => {
        clearColumns();
        setVarName(varName);
      });
    },
    [clearColumns, editor, setVarName]
  );

  const onMoveColumn = useCallback(
    (fromColIndex: number, toColIndex: number) => {
      if (fromColIndex === toColIndex) {
        return;
      }
      const moveNodes = createMoveNodes('useDataViewActions');

      const headerRow = element?.children[1];
      const headerRowPath = headerRow && findNodePath(editor, headerRow);
      if (headerRowPath) {
        const fromPath = [...headerRowPath, fromColIndex];
        const toPath = [...headerRowPath, toColIndex];
        if (hasNode(editor, fromPath) && hasNode(editor, toPath)) {
          withoutNormalizing(editor, () => {
            moveNodes(editor, { at: fromPath, to: toPath });
          });
          columnChanges$.next(undefined);
        }
      }
    },
    [columnChanges$, editor, element?.children]
  );

  const onInsertColumn = useCallback(
    (columnName: string, serializedType: SerializedType) => {
      const headerRow = element?.children[1];
      const headerRowPath = headerRow && findNodePath(editor, headerRow);

      if (headerRowPath) {
        const maybeRemoveFirstText = () => {
          const firstHeaderRowPath = [...headerRowPath, 0];
          const firstHeaderRowChild = getNode(editor, firstHeaderRowPath);
          if (firstHeaderRowChild && isText(firstHeaderRowChild)) {
            removeNodes(editor, { at: firstHeaderRowPath });
            return true;
          }
          return false;
        };

        withoutNormalizing(editor, () => {
          let childLength = headerRow.children.length;
          if (maybeRemoveFirstText()) {
            childLength -= 1;
          }
          const path = [...headerRowPath, childLength];
          insertNodes(
            editor,
            {
              id: nanoid(),
              type: ELEMENT_DATA_VIEW_TH,
              cellType: serializedType,
              name: columnName,
              children: [{ text: '' }],
            },
            { at: path }
          );
        });
      }
    },
    [editor, element?.children]
  );

  const onDeleteColumn = useCallback(
    (dataViewHeaderPath: Path) => {
      const removeNodes = createRemoveNodes('useDataViewActions');
      removeNodes(editor, { at: dataViewHeaderPath });
    },
    [editor]
  );

  return {
    onDelete,
    onVariableNameChange,
    setDataColumns,
    onMoveColumn,
    onInsertColumn,
    onDeleteColumn,
    columnChanges$: useMemo(
      () => columnChanges$.asObservable(),
      [columnChanges$]
    ),
  };
};
