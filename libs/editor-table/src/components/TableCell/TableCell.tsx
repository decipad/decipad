/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { useState, useEffect, useCallback, useRef } from 'react';
import {
  ELEMENT_TD,
  ELEMENT_TH,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import { isElementOfType } from '@decipad/editor-utils';
import { isFlagEnabled } from '@decipad/feature-flags';
import { useCellType, useCellAnchor, useCellSelected } from '../../hooks';
import { useMemoPath } from '@decipad/react-utils';
import { findNodePath, getNodeString } from '@udecode/plate-common';
import { setCellText } from '../../utils/setCellText';
import { useTableCellWidth } from '../../hooks/useTableCellWidth';
import { useEditorTableContext } from '@decipad/react-contexts';
import { TableData, CellEditor, CellEditorDefaultRef } from '@decipad/ui';
import { changeColumnType } from '../../utils/changeColumnType';
import { last } from '@decipad/utils';
import { useFocused } from 'slate-react';
import { selectNextCell } from '../../utils/selectNextCell';

declare global {
  interface Window {
    tableCellRenderCount: number;
  }
}

const shouldCountRenders = isFlagEnabled('COUNT_TABLE_CELL_RENDERS');

if (shouldCountRenders) {
  window.tableCellRenderCount = 0;
}

export const TableCell: PlateComponent = ({
  attributes,
  children,
  element,
}) => {
  if (
    !isElementOfType(element, ELEMENT_TH) &&
    !isElementOfType(element, ELEMENT_TD)
  ) {
    throw new Error(
      `TableCell is meant to render table cells, not ${element?.type}`
    );
  }

  if (shouldCountRenders) {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useEffect(() => {
      window.tableCellRenderCount += 1;
    });
  }

  const editor = useTEditorRef();
  const anchor = useCellAnchor();
  const selected = useCellSelected();
  const focused = useFocused();
  const { tableFrozen } = useEditorTableContext();
  const cellType = useCellType(element);
  const path = useMemoPath(findNodePath(editor, element)!);
  const width = useTableCellWidth(element);
  const value = getNodeString(element);
  const [editing, setEditing] = useState(false); // Controlled by CellEditor
  const defaultEditorRef = useRef<CellEditorDefaultRef>(null);

  const setValue = useCallback(
    (newValue: string) => setCellText(editor, path, newValue),
    [editor, path]
  );

  const convertToFormula = useCallback(() => {
    const tablePath = path.slice(0, 1);
    const columnIndex = last(path)!;
    changeColumnType(editor, tablePath, { kind: 'table-formula' }, columnIndex);
  }, [editor, path]);

  const selectNextCellCallback = useCallback(
    () => selectNextCell(editor, path),
    [editor, path]
  );

  useEffect(() => {
    if (!focused || !anchor) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (editing) return;

      const { key, ctrlKey, metaKey, altKey } = event;

      if (ctrlKey || metaKey || altKey) return;

      // Convert to formula on '='
      if (key === '=') {
        event.preventDefault();
        convertToFormula();
        return;
      }

      // The following rules only apply to the default cell editor
      const defaultEditor = defaultEditorRef.current;
      if (!defaultEditor) return;

      // Start editing on enter
      if (key === 'Enter') {
        event.preventDefault();
        defaultEditor.startEditing();
      }

      // Start editing on type
      // Heuristic: Printable characters tend to have length 1
      if (key.length === 1) {
        event.preventDefault();
        defaultEditor.startEditing(key);
      }
    };

    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [anchor, convertToFormula, focused, setValue, editing]);

  return (
    <TableData
      as="td"
      isUserContent
      isFormulaResult={cellType?.kind === 'table-formula'}
      attributes={attributes}
      anchor={anchor}
      selected={selected}
      editing={editing}
      onDoubleClick={() => {
        defaultEditorRef.current?.startEditing();
      }}
    >
      <div contentEditable={false} css={width && { width }}>
        <CellEditor
          isTableFrozen={tableFrozen}
          type={cellType}
          value={value}
          onValueChange={setValue}
          onConvertToFormula={convertToFormula}
          onSelectNextCell={selectNextCellCallback}
          path={path}
          element={element}
          onEditingChange={setEditing}
          defaultEditorRef={defaultEditorRef}
        />
      </div>

      <span css={{ caretColor: 'transparent' }}>{children}</span>
    </TableData>
  );
};
