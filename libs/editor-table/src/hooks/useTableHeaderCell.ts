import {
  TableHeaderElement,
  ColumnMenuDropdown,
  ELEMENT_VARIABLE_DEF,
  TableElement,
  useTEditorRef,
  TableCellType,
  CellValueType,
} from '@decipad/editor-types';
import { useContext, useEffect, useMemo, useState } from 'react';
import {
  EditorChangeContext,
  useComputer,
  useIsEditorReadOnly,
} from '@decipad/react-contexts';
import {
  assertElementType,
  usePathMutatorCallback,
  useEnsureValidVariableName,
  useNodePath,
} from '@decipad/editor-utils';
import { getNode } from '@udecode/plate';
import { Path } from 'slate';
import { useSelected } from 'slate-react';
import { concat, of } from 'rxjs';
import { dequal } from 'dequal';
import { ConnectDragSource, ConnectDropTarget } from 'react-dnd';
import { Unit } from '@decipad/computer';
import { DropDirection } from '@decipad/editor-components';
import { useDragColumn } from './useDragColumn';
import {
  useColumnDropDirection,
  useDropColumn,
  useTableActions,
  useColumnInferredType,
} from '.';
import { ColumnInferredTypeContext } from '../contexts/ColumnInferredTypeContext';

const getColumnDropDirection = (dir: DropDirection) =>
  dir == null || dir === 'left' || dir === 'right' ? dir : undefined;

export interface UseTableHeaderCellResult {
  readOnly: boolean;
  focused: boolean;
  onChangeColumnType: (columnIndex: number, cellType: TableCellType) => void;
  onRemoveColumn: (columnId: string) => void;
  dragSource: ConnectDragSource;
  isDragging: boolean;
  isOver: boolean;
  dropTarget: ConnectDropTarget;
  dropDirection: 'left' | 'right' | undefined;
  parseUnit: (text: string) => Promise<Unit[] | null>;
  errorMessage: string | undefined;
  columnIndex: number | undefined;
  path: Path | undefined;
  inferredType: CellValueType | undefined;
  dropDownNames: ColumnMenuDropdown[];
}

export const useTableHeaderCell = (
  element: TableHeaderElement
): UseTableHeaderCellResult => {
  const computer = useComputer();
  const editor = useTEditorRef();
  const path = useNodePath(element);
  const nThChild = path?.[path.length - 1];
  const tablePath = path && Path.parent(Path.parent(path));
  const table = tablePath && getNode<TableElement>(editor, tablePath);
  const { onChangeColumnType, onRemoveColumn } = useTableActions(editor, table);
  const focused = useSelected();
  const readOnly = useIsEditorReadOnly();

  const { dragSource, isDragging } = useDragColumn(editor, element);
  const [{ isOver }, dropTarget] = useDropColumn(editor, element);
  const dropDirection = useColumnDropDirection(editor, element);

  const parseUnit = useMemo(
    () => computer.getUnitFromText.bind(computer),
    [computer]
  );

  const editorChanges = useContext(EditorChangeContext);

  const [cols, setCols] = useState<ColumnMenuDropdown[]>([]);

  const mutateDropdownType = usePathMutatorCallback(editor, path, 'cellType');

  useEffect(() => {
    const editorChanges$ = concat(of(undefined), editorChanges);
    const sub = editorChanges$.subscribe(() => {
      const dropdowns = editor.children.filter(
        (c) => c.type === ELEMENT_VARIABLE_DEF && c.variant === 'dropdown'
      );
      const dropdownContent = dropdowns.map((d) => {
        assertElementType(d, ELEMENT_VARIABLE_DEF);
        return {
          id: d.id,
          value: d.children[0].children[0].text,
          type:
            d.coerceToType?.kind === 'string'
              ? ('string' as const)
              : ('number' as const),
        };
      });

      if (element.cellType.kind === 'dropdown') {
        const selectedDropdown = dropdownContent.find((d) => {
          if (element.cellType.kind === 'dropdown') {
            return element.cellType.id === d.id;
          }
          return undefined;
        });
        if (
          selectedDropdown?.type !== element.cellType.type &&
          selectedDropdown
        ) {
          mutateDropdownType({
            kind: 'dropdown',
            id: selectedDropdown.id,
            type: selectedDropdown.type,
          });
        }
      }

      if (!dequal(cols, dropdownContent)) {
        setCols(dropdownContent);
      }
    });
    return () => {
      sub.unsubscribe();
    };
  }, [
    editor.children,
    editorChanges,
    element.cellType,
    mutateDropdownType,
    cols,
  ]);

  const columnResult = computer.getBlockIdResult$.use(element.id);
  const errorMessage = useEnsureValidVariableName(
    element,
    [columnResult?.id],
    'Column'
  );

  const inferredType = useColumnInferredType(element);
  console.log(`inferred type for child ${nThChild} is`, inferredType);
  const columnInferredTypeContext = useContext(ColumnInferredTypeContext);
  useEffect(() => {
    if (nThChild != null) {
      console.log(`setting column ${nThChild} type to `, inferredType);
      columnInferredTypeContext.setColumnType(nThChild, inferredType);
    }
  }, [columnInferredTypeContext, inferredType, nThChild]);

  return useMemo(
    () => ({
      readOnly,
      focused,
      onChangeColumnType,
      onRemoveColumn,
      dragSource,
      isDragging,
      isOver,
      dropTarget,
      dropDirection: getColumnDropDirection(dropDirection),
      parseUnit,
      errorMessage,
      columnIndex: nThChild,
      path,
      inferredType,
      dropDownNames: cols,
    }),
    [
      cols,
      dragSource,
      dropDirection,
      dropTarget,
      errorMessage,
      focused,
      inferredType,
      isDragging,
      isOver,
      nThChild,
      onChangeColumnType,
      onRemoveColumn,
      parseUnit,
      path,
      readOnly,
    ]
  );
};
