/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { useState, useEffect, useRef, MutableRefObject, KeyboardEvent, useCallback, forwardRef, useImperativeHandle, ComponentType } from 'react';
import {
  ELEMENT_TD,
  ELEMENT_TH,
  PlateComponent,
  TableCellElement,
  useTEditorRef,
} from '@decipad/editor-types';
import { isElementOfType } from '@decipad/editor-utils';
import { isFlagEnabled } from '@decipad/feature-flags';
import { CodeResult, TableData } from '@decipad/ui';
import { dndStore } from '@udecode/plate-dnd';
import { useCellType, useColumnDropDirection } from '../../hooks';
import { useTableCell } from '../../hooks/useTableCell';
import { sanitizeColumnDropDirection } from '../../utils';
import { isCellAlignRight } from '../../utils/isCellAlignRight';
import { TableCellDropColumnEffect } from './TableCellDropColumnEffect';
import { TableCellFormulaTableData } from './TableCellFormulaTableData';
import { RefPipe } from '@decipad/react-utils';
import { css } from '@emotion/react';
import { tdBaseStyles } from '../../../../ui/src/styles/table';
import { table } from '../../../../ui/src/styles';
import { componentCssVars, p12Medium } from '../../../../ui/src/primitives';
import { tableRowCounter } from '../../../../ui/src/utils';
import {findNodePath, getNodeString, replaceNodeChildren, useIsCellSelected} from '@udecode/plate';
import {useSelected} from 'slate-react';
import {setNodes} from 'slate';
import {replace} from 'lodash';
import {changeColumnType} from '../../utils/changeColumnType';
import {last} from '@decipad/utils';
import {useTableColumnFormulaResultForCell} from '@decipad/editor-hooks';
import {SerializedType} from '@decipad/language';

declare global {
  interface Window {
    tableCellRenderCount: number;
  }
}

const editableStyles = css({
  paddingLeft: '12px',
  paddingRight: '12px',
});

const lineNumberWidth = '22px';

const tdPlaceholderStyles = css({
  // Show line numbers on the first cell of each row.
  position: 'relative',
  minWidth: '0',

  '&:first-of-type': {
    paddingLeft: table.firstTdPaddingLeft,
  },

  '&:first-of-type::before': {
    ...p12Medium,
    backgroundColor: 'transparent',

    counterIncrement: tableRowCounter,
    content: `counter(${tableRowCounter})`,

    position: 'absolute',
    right: `calc(100% - ${lineNumberWidth})`,
    top: '50%',
    transform: 'translateY(-50%)',
    fontVariantNumeric: 'tabular-nums',
    userSelect: 'none',
  },
});

const selectedStyles = css({
  backgroundColor: componentCssVars('TableSelectionBackgroundColor'),
});

const focusedStyles = css({
  boxShadow: `0 0 0 2px ${componentCssVars('TableFocusColor')} inset`,
});

const shouldCountRenders = isFlagEnabled('COUNT_TABLE_CELL_RENDERS');

if (shouldCountRenders) {
  window.tableCellRenderCount = 0;
}

let startTime: number | null = null;

interface CellTextEditingProps {
  initialValue: string;
  valueRef: MutableRefObject<string>;
  onConfirm: () => void;
  onCancel: () => void;
  onConvertToFormula: () => void;
}

const CellTextEditing = ({
  initialValue,
  valueRef,
  onConfirm,
  onCancel,
  onConvertToFormula,
}: CellTextEditingProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(initialValue);

  // Auto-focus
  useEffect(() => {
    setTimeout(() => {
      inputRef.current!.select();
    }, 0);
  }, []);

  // Keep `valueRef` up-to-date
  useEffect(() => {
    valueRef.current = value;
  }, [value]);

  const handleKeyDown = (event: KeyboardEvent) => {
    switch (event.key) {
      // Must convert to formula inside keydown handler to auto-focus formula
      case '=':
        if (value.length === 0) {
          onConvertToFormula();
        }
        break;
      case 'Enter':
        onConfirm();
        break;
      case 'Escape':
        valueRef.current = initialValue;
        onCancel();
        break;
    }
  };

  return (
    <input
      css={{
        width: '100%',
      }}
      ref={inputRef}
      type="text"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onKeyDown={handleKeyDown}
      // onBlur={onConfirm}
    />
  );
};

interface CellTextReadOnlyProps {
  cellText: string;
}

const CellTextReadOnly = ({
  cellText,
}: CellTextReadOnlyProps) => {
  return (
    <div
      css={{
        '::selection': {
          backgroundColor: 'transparent',
        },
      }}
    >
      {cellText || <>&nbsp;</>}
    </div>
  );
};

interface ModalCellTextEditorProps {
  element: TableCellElement;
}

interface ModalCellTextEditorRef {
  startEditing: () => void;
}

const ModalCellTextEditor = forwardRef<
  ModalCellTextEditorRef,
  ModalCellTextEditorProps
>(({ element }, ref) => {
  const editor = useTEditorRef();
  const focused = useSelected();
  const [editing, setEditing] = useState(false);
  const cellText = getNodeString(element);
  const editingCellTextRef = useRef(cellText);

  const setCellText = useCallback((text: string) => {
    replaceNodeChildren(
      editor,
      {
        at: findNodePath(editor, element)!,
        nodes: { text },
        removeOptions: {
          voids: true,
        },
      }
    );
  }, [editor, element]);

  const startEditing = useCallback(() => {
    editingCellTextRef.current = cellText;
    setEditing(true);
  }, [cellText]);

  const cancelEdit = useCallback(() => {
    setEditing(false);
  }, []);

  const confirmEdit = useCallback(() => {
    setCellText(editingCellTextRef.current);
    setEditing(false);
  }, [setCellText]);

  const convertToFormula = useCallback(() => {
    const path = findNodePath(editor, element)!;
    const tablePath = path.slice(0, 1);
    const columnIndex = last(path)!;
    changeColumnType(editor, tablePath, { kind: 'table-formula' }, columnIndex);
    cancelEdit();
  }, [editor, element, cancelEdit]);

  // Stop editing when focus is lost
  useEffect(() => {
    if (!focused && editing) {
      confirmEdit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focused]);

  useImperativeHandle(ref, () => ({ startEditing }));

  return editing ? (
    <CellTextEditing
      initialValue={cellText}
      valueRef={editingCellTextRef}
      onConfirm={confirmEdit}
      onCancel={cancelEdit}
      onConvertToFormula={convertToFormula}
    />
  ) : (
    <CellTextReadOnly
      cellText={cellText}
    />
  );
});

interface SpecialCellProps {
  element: TableCellElement;
}

const FormulaCell = ({
  element,
}: SpecialCellProps) => {
  // Causes re-renders even when the result is the same
  const formulaResult = useTableColumnFormulaResultForCell(element);

  return formulaResult && (
    <CodeResult
      parentType={{ kind: 'table' } as SerializedType}
      {...formulaResult}
      element={element}
    />
  );
};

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
      if (startTime === null) {
        startTime = performance.now();
        console.log('start', startTime);
      }
      window.tableCellRenderCount += 1;
      if (window.tableCellRenderCount === 24048) {
        const endTime = performance.now();
        console.log('end', endTime);
        console.log('diff', endTime - startTime!);
      }
    });
  }

  const selected = useIsCellSelected(element) ?? false;
  const focused = useSelected();
  const cellType = useCellType(element);
  const modalCellTextEditorRef = useRef<ModalCellTextEditorRef>(null);

  return (
    <td
      {...attributes}
      css={[
        /*isUserContent && */editableStyles,
        tdBaseStyles,
        /*showPlaceholder && */tdPlaceholderStyles,
        // disabled && tdDisabledStyles,
        selected && selectedStyles,
        focused && focusedStyles,
        // alignRight && alignRightStyles,
        // draggable && draggableStyles,
        // !isEditable && nonContentEditableStyles,
        // {
        //   table: {
        //     height: '100%',
        //     // fixme: there's an issue we can't set height to 100%
        //     // because it's a table inside a td
        //     ...innerTablesNoTopBorderStyles,
        //     ...innerTablesNoBottomBorderStyles,
        //   },
        // },
      ]}
      onDoubleClick={() => {
        modalCellTextEditorRef.current?.startEditing();
      }}
    >
      <span contentEditable={false}>
        {cellType?.kind === 'table-formula' ? (
          <FormulaCell element={element} />
        ) : (
          <ModalCellTextEditor
            ref={modalCellTextEditorRef}
            element={element as TableCellElement}
          />
        )}
      </span>

      <span css={{ caretColor: 'transparent' }}>{children}</span>
    </td>
  );

  // const [tableDataElementPipe] = useState(
  //   () => new RefPipe<HTMLTableCellElement | null>()
  // );

  // const {
  //   selected,
  //   editable,
  //   disabled,
  //   selectedCells,
  //   focused,
  //   unit,
  //   cellType,
  //   nodeText,
  //   onChangeValue,
  //   collapsed,
  //   showParseError,
  //   parseErrorMessage,
  //   dropdownOptions,
  //   dropdownResult,
  //   width,
  // } = useTableCell(element);

  // const editor = useTEditorRef();
  // const dropDirection = useColumnDropDirection(editor, element);
  // const isDragging = dndStore.use.isDragging();

  // if (cellType?.kind === 'table-formula') {
  //   // IMPORTANT NOTE: do not remove the children elements from rendering.
  //   // Even though they're one element with an empty text property, their absence triggers
  //   // an uncaught exception in slate-react.
  //   // Also, be careful with the element structure:
  //   // https://github.com/ianstormtaylor/slate/issues/3930#issuecomment-723288696
  //   return (
  //     <TableCellFormulaTableData
  //       element={element}
  //       attributes={attributes}
  //       selected={selected}
  //       dropDirection={sanitizeColumnDropDirection(dropDirection)}
  //     >
  //       {children}
  //     </TableCellFormulaTableData>
  //   );
  // }

  // return (
  //   <>
  //     {isDragging && (
  //       <TableCellDropColumnEffect
  //         element={element}
  //         dropTargetPipe={tableDataElementPipe}
  //       />
  //     )}

  //     <TableData
  //       ref={tableDataElementPipe.toRef()}
  //       isEditable={editable}
  //       disabled={disabled}
  //       width={width}
  //       isUserContent
  //       as="td"
  //       attributes={attributes}
  //       selected={selected}
  //       focused={selectedCells && selectedCells.length > 1 ? false : focused}
  //       collapsed={collapsed}
  //       unit={unit}
  //       type={cellType}
  //       value={nodeText}
  //       onChangeValue={onChangeValue}
  //       alignRight={isCellAlignRight(cellType)}
  //       parseError={showParseError ? parseErrorMessage : undefined}
  //       dropDirection={sanitizeColumnDropDirection(dropDirection)}
  //       dropdownOptions={{
  //         dropdownOptions,
  //         dropdownResult,
  //       }}
  //       element={element}
  //     >
  //       {children}
  //     </TableData>
  //   </>
  // );
};
