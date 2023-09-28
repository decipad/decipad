/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { useEffect, useRef, useCallback, useMemo } from 'react';
import {
  ELEMENT_TD,
  ELEMENT_TH,
  PlateComponent,
  useTEditorRef,
} from '@decipad/editor-types';
import { isElementOfType } from '@decipad/editor-utils';
import { isFlagEnabled } from '@decipad/feature-flags';
import { useCellType } from '../../hooks';
import { useMemoPath } from '@decipad/react-utils';
import { css } from '@emotion/react';
import { tdBaseStyles } from '../../../../ui/src/styles/table';
import { table } from '../../../../ui/src/styles';
import { componentCssVars, p12Medium } from '../../../../ui/src/primitives';
import { tableRowCounter } from '../../../../ui/src/utils';
import { findNodePath, getNodeString } from '@udecode/plate';
import { useIsCellSelected, useIsCellFocused } from '../../hooks';
import { setCellText } from '../../utils/setCellText';
import type { CellProps } from '../../types';
import { cellPlugins } from '../../cell-plugins';
import { TableCellDefaultRef, TableCellDefault } from './TableCellDefault';
import { useTableCellWidth } from '../../hooks/useTableCellWidth';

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
  const cellType = useCellType(element);
  const defaultCellRef = useRef<TableCellDefaultRef>(null);
  const path = useMemoPath(findNodePath(editor, element)!);
  const width = useTableCellWidth(element);
  const value = getNodeString(element);

  const setValue = useCallback((newValue: string) =>
    setCellText(editor, path, newValue),
    [editor, path]);

  const activePlugins = useMemo(() => {
    return cellPlugins.filter(({ query }) => query(cellType));
  }, [cellType]);

  const CustomCell = useMemo(() =>
    activePlugins.find(({ customCell }) => customCell)?.customCell
  , [activePlugins, cellType]);

  const cellComponent = useMemo(() => {
    // Remount component when cell type changes (since hooks may change)
    const key = `${element.id}-${cellType?.kind}`;

    const props: CellProps = {
      element,
      path,
      cellType,
      plugins: activePlugins,
      value,
      onChange: setValue,
    };

    if (CustomCell) {
      return <CustomCell key={key} {...props} />;
    }

    return <TableCellDefault key={key} ref={defaultCellRef} {...props} />;
  }, [
    element,
    path,
    cellType,
    activePlugins,
    value,
    setValue,
    CustomCell,
    defaultCellRef,
  ]);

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
        defaultCellRef.current?.startEditing();
      }}
    >
      <div contentEditable={false} css={width && { width }}>
        {cellComponent}
      </div>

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
