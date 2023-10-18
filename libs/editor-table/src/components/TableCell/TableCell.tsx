/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { useEffect, useCallback, useRef } from 'react';
import {
  ELEMENT_TD,
  ELEMENT_TH,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import { isElementOfType } from '@decipad/editor-utils';
import { isFlagEnabled } from '@decipad/feature-flags';
import { useCellType, useIsCellSelected, useIsCellFocused } from '../../hooks';
import { useMemoPath } from '@decipad/react-utils';
import { findNodePath, getNodeString } from '@udecode/plate';
import { setCellText } from '../../utils/setCellText';
import { useTableCellWidth } from '../../hooks/useTableCellWidth';
import { useEditorTableContext } from '@decipad/react-contexts';
import { TableData, CellEditor, CellEditorDefaultRef } from '@decipad/ui';
import { changeColumnType } from '../../utils/changeColumnType';
import { last } from '@decipad/utils';
import { useDropdownConsumer } from '../../hooks/useDropdownConsumer';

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
  const selected = useIsCellSelected(element) ?? false;
  const focused = useIsCellFocused();
  const { tableFrozen } = useEditorTableContext();
  const cellType = useCellType(element);
  const path = useMemoPath(findNodePath(editor, element)!);
  const width = useTableCellWidth(element);
  const value = getNodeString(element);
  const defaultEditorRef = useRef<CellEditorDefaultRef>(null);

  const dropdownStuff = useDropdownConsumer({ blockId: value, cellType });

  const setValue = useCallback(
    (newValue: string) => setCellText(editor, path, newValue),
    [editor, path]
  );

  const convertToFormula = useCallback(() => {
    const tablePath = path.slice(0, 1);
    const columnIndex = last(path)!;
    changeColumnType(editor, tablePath, { kind: 'table-formula' }, columnIndex);
  }, [editor, path]);

  return (
    <TableData
      as="td"
      isUserContent
      attributes={attributes}
      selected={selected}
      focused={focused}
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
          path={path}
          element={element}
          defaultEditorRef={defaultEditorRef}
          dropdownOptions={{
            result: dropdownStuff.dropdownResult,
            options: dropdownStuff.dropdownOptions.map((o) => [o.id, o.value]),
          }}
        />
      </div>

      <span css={{ caretColor: 'transparent' }}>{children}</span>
    </TableData>
  );
};
