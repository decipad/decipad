/* eslint-disable @typescript-eslint/no-non-null-assertion */
import { useState, useEffect, useRef, MutableRefObject, KeyboardEvent, useCallback, forwardRef, useImperativeHandle, ComponentType, useMemo } from 'react';
import {
  CellValueType,
  ELEMENT_TD,
  ELEMENT_TH,
  PlateComponent,
  TableCellElement,
  TableHeaderElement,
  useTEditorRef,
} from '@decipad/editor-types';
import { isElementOfType } from '@decipad/editor-utils';
import { isFlagEnabled } from '@decipad/feature-flags';
import { CodeResult, TableData, Toggle } from '@decipad/ui';
import { dndStore } from '@udecode/plate-dnd';
import { useCellType, useColumnDropDirection } from '../../hooks';
import { useTableCell } from '../../hooks/useTableCell';
import { sanitizeColumnDropDirection } from '../../utils';
import { isCellAlignRight } from '../../utils/isCellAlignRight';
import { TableCellDropColumnEffect } from './TableCellDropColumnEffect';
import { TableCellFormulaTableData } from './TableCellFormulaTableData';
import { RefPipe, useCanUseDom, useOverridableState, useMemoPath } from '@decipad/react-utils';
import { css } from '@emotion/react';
import { tdBaseStyles } from '../../../../ui/src/styles/table';
import { table } from '../../../../ui/src/styles';
import { componentCssVars, p12Medium } from '../../../../ui/src/primitives';
import { tableRowCounter } from '../../../../ui/src/utils';
import {findNodePath, getNodeString, replaceNodeChildren, useIsCellSelected} from '@udecode/plate';
import {useSelected} from 'slate-react';
import {Path} from 'slate';
import {replace} from 'lodash';
import {changeColumnType} from '../../utils/changeColumnType';
import {last} from '@decipad/utils';
import {useTableColumnFormulaResultForCell} from '@decipad/editor-hooks';
import {SerializedType} from '@decipad/language';
import {useComputer} from '@decipad/react-contexts';
import DatePicker from 'react-datepicker';
import {dateFormatForGranularity} from 'libs/ui/src/utils/dateFormatForGranularity';
import {format, parse} from 'date-fns';
import { setCellText } from '../../utils/setCellText';
import { SyntaxErrorHighlight } from '../../../../ui/src/molecules';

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

// -- CELL PLUGIN SYSTEM --

type CellPlugin = {
  // Determine whether the plugin is active
  query: (cellType?: CellValueType) => boolean;

  // Use a custom component to render the cell (defaults to modal editor)
  customCell?: ComponentType<CellProps>;

  // Should the cell be editable?
  useEditable?: (editable: boolean, props: CellProps) => boolean;

  // Transform the modal read-only value
  useTransformValue?: (value: string, cellProps: CellProps) => string;

  // Set the text-align of the modal read-only value
  useTextAlign?: (
    align: React.CSSProperties['textAlign'],
    cellProps: CellProps
  ) => React.CSSProperties['textAlign'];

  // Control how the modal read-only value is rendered
  useRenderAboveReadOnly?: (
    children: React.ReactNode,
    cellProps: CellProps,
  ) => React.ReactNode;

  // Control how the modal text editor is rendered
  useRenderAboveTextEditor?: (
    children: React.ReactNode,
    cellTextEditingProps: CellTextEditingProps,
  ) => React.ReactNode;
};

type PipeableCellPluginOptions = keyof CellPlugin &
    'useEditable'
  | 'useTransformValue'
  | 'useTextAlign'
  | 'useRenderAboveReadOnly'
  | 'useRenderAboveTextEditor';

interface CellProps {
  element: TableCellElement | TableHeaderElement;
  path: Path,
  cellType?: CellValueType,
  plugins: CellPlugin[];
  value: string;
  onChange: (value: string) => void;
}

interface CellTextEditingProps {
  cellProps: CellProps;
  value: string;
  onChange: (value: string) => void;
  onConfirm: () => void;
  onCancel: () => void;
  onConvertToFormula: () => void;
}

// -- CELL PLUGIN UTILS --

const matchCellKind = (kind?: string) => (cellType?: CellValueType) => cellType ?
  (
    (cellType.kind === kind) ||
    (('seriesType' in cellType) && cellType.seriesType === kind)
  ) : false;

const usePipedPluginOption = <
  K extends PipeableCellPluginOptions,
  F extends Exclude<CellPlugin[K], undefined>
>(plugins: CellPlugin[], key: K): F => useMemo(() => (...args: any) => {
  const [initialValue, ...restArgs] = args;

  return plugins.reduce((value, plugin) => {
    const pluginOption = plugin[key];

    if (pluginOption) {
      return (pluginOption as any)(value, ...restArgs);
    }

    return value;
  }, initialValue);
}, [plugins, key]) as F;

// -- DEFAULT CELL --

const CellTextEditing = (props: CellTextEditingProps) => {
  const {
    cellProps: {
      value: initialValue,
      plugins,
    },
    value,
    onChange,
    onConfirm,
    onCancel,
    onConvertToFormula,
  } = props;

  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-focus
  useEffect(() => {
    setTimeout(() => {
      inputRef.current?.select();
    }, 0);
  }, []);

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
        onChange(initialValue);
        onCancel();
        break;
    }
  };

  const useRenderAboveTextEditor = usePipedPluginOption(plugins, 'useRenderAboveTextEditor');

  return useRenderAboveTextEditor(
    <input
      css={{
        width: '100%',
      }}
      ref={inputRef}
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={handleKeyDown}
      // onBlur={onConfirm}
    />,
    props,
  );
};

const CellTextReadOnly = (props: CellProps) => {
  const { value, plugins } = props;

  const useTextAlign = usePipedPluginOption(plugins, 'useTextAlign');
  const useTransformValue = usePipedPluginOption(plugins, 'useTransformValue');
  const useRenderAboveReadOnly = usePipedPluginOption(plugins, 'useRenderAboveReadOnly');

  const transformedValue = useTransformValue(value, props);
  const textAlign = useTextAlign('left', props);
  const valueElement = transformedValue || <>&nbsp;</>;
  const renderedValue = useRenderAboveReadOnly(valueElement, props);

  return (
    <div
      css={{
        textAlign,
        // Prevent visible selection when interacting with pointer
        '::selection': {
          backgroundColor: 'transparent',
        },
      }}
    >
      {renderedValue}
    </div>
  );
};

interface ModalTextCellRef {
  startEditing: () => void;
}

const ModalTextCell = forwardRef<
  ModalTextCellRef,
  CellProps
>((cellProps, ref) => {
  const {
    path,
    plugins,
    value: initialValue,
    onChange,
  } = cellProps;

  const editor = useTEditorRef();
  const focused = useSelected();

  const useEditable = usePipedPluginOption(plugins, 'useEditable');
  const editable = useEditable(true, cellProps);

  const [editing, setEditing] = useState(false);
  const [value, _setValue] = useOverridableState(initialValue);
  const valueRef = useRef(value);

  const setValue = useCallback((newValue: string) => {
    valueRef.current = newValue;
    _setValue(newValue);
  }, []);

  const startEditing = useCallback(() => editable && setEditing(true), [editable]);
  const cancelEdit = useCallback(() => setEditing(false), []);

  const confirmEdit = useCallback(() => {
    onChange(valueRef.current);
    setEditing(false);
  }, []);

  const convertToFormula = useCallback(() => {
    const tablePath = path.slice(0, 1);
    const columnIndex = last(path)!;
    changeColumnType(editor, tablePath, { kind: 'table-formula' }, columnIndex);
    cancelEdit();
  }, [editor, path, cancelEdit]);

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
      value={value}
      cellProps={cellProps}
      onChange={setValue}
      onConfirm={confirmEdit}
      onCancel={cancelEdit}
      onConvertToFormula={convertToFormula}
    />
  ) : (
    <CellTextReadOnly {...cellProps} />
  );
});

// -- FORMULA CELL --

const FormulaCell = ({
  element,
}: CellProps) => {
  // Causes re-renders even when the result is the same
  const formulaResult = useTableColumnFormulaResultForCell(element);

  if (!formulaResult) return null;

  return (
    <CodeResult
      parentType={{ kind: 'table' } as SerializedType}
      {...formulaResult}
      element={element}
    />
  );
};

// -- BOOLEAN CELL --

const BooleanCell = ({
  value,
  onChange
}: CellProps) => {
  return (
    <Toggle
      active={value === 'true'}
      onChange={(newValue) => onChange(newValue ? 'true' : 'false')}
      parentType="table"
    />
  );
};

// -- DATE CELL WRAPPER --

const DatePickerWrapper = ({
  cellProps: {
    value,
    cellType,
  },
  children,
  onChange,
  onConfirm,
}: CellTextEditingProps & {
  children: React.ReactNode;
}) => {
  // Should always be true, but TypeScript doesn't know that
  const isDate = cellType?.kind === 'date';

  const dateFormat = useMemo(() => dateFormatForGranularity(cellType), [cellType]);

  const dateValue = useMemo(() => {
    if (dateFormat) {
      const d = parse(value, dateFormat, new Date());
      return d != null && !Number.isNaN(d.valueOf()) ? d : undefined;
    }
    return undefined;
  }, [dateFormat, value]);

  const setDateValue = useCallback(
    (newDateValue: Date | null) => {
      if (newDateValue != null && dateFormat) {
        onChange(format(newDateValue, dateFormat));

        // Close the cell editor when a date is selected
        onConfirm();
      }
    },
    [dateFormat, onChange, onConfirm],
  );

  const showTimeSelect = isDate && [
    'hour',
    'minute',
    'second',
    'millisecond',
  ].includes(cellType.date);

  const showMonthYearPicker = isDate && cellType.date === 'month';
  const showYearPicker = isDate && cellType.date === 'year';

  const portalId = useCanUseDom() ? 'date-picker-portal' : undefined;

  /**
   * Putting the children in customInput causes onChange to be called whenever
   * the input is changed to a valid date. The empty fragment and maxHeight
   * remove DatePicker's default input without breaking its ARIA live region.
   */
  return (
    <>
      <div css={{ maxHeight: 0 }}>
        <DatePicker
          open
          dateFormat={dateFormat || 'yyyy-MM-dd'}
          selected={dateValue}
          onChange={setDateValue}
          customInput={<></>}
          showTimeSelect={showTimeSelect}
          showMonthYearPicker={showMonthYearPicker}
          showYearPicker={showYearPicker}
          portalId={portalId}
          todayButton="Today"
          timeClassName={() => 'deci-datepicker-selectable'}
        />
      </div>

      {children}
    </>
  );
};

// -- CELL PLUGINS --

const numberPlugin: CellPlugin = {
  query: matchCellKind('number'),
  useTextAlign: () => 'right',
  useTransformValue: (value, { cellType }) => {
    const computer = useComputer();

    const unit: string | undefined = useMemo(() => {
      if (
        cellType?.kind === 'number'
        && cellType.unit
        && value
        && !Number.isNaN(Number(value))
      ) {
        return computer.formatUnit(cellType.unit);
      }

      if (cellType?.kind === 'constant') {
        return cellType.constant.name;
      }

      return undefined;
    }, [cellType, value, computer]);

    return unit ? `${value} ${unit}` : value;
  },
};

const formulaPlugin: CellPlugin = {
  query: matchCellKind('table-formula'),
  customCell: FormulaCell,
};

const booleanPlugin: CellPlugin = {
  query: matchCellKind('boolean'),
  customCell: BooleanCell,
};

const datePlugin: CellPlugin = {
  query: matchCellKind('date'),
  useRenderAboveTextEditor: (children, cellProps) => (
    <DatePickerWrapper {...cellProps}>
      {children}
    </DatePickerWrapper>
  ),
};

const seriesPlugin: CellPlugin = {
  query: matchCellKind('series'),
  useEditable: (prevEditable, { path }) => {
    if (!prevEditable) return false;
    const rowIndex = path[path.length - 2];
    return rowIndex === 2;
  },
  useRenderAboveReadOnly: (children, { element }) => {
    const computer = useComputer();

    const parseError = computer.getBlockIdResult$.useWithSelector(
      (elm) => elm?.error,
      element.id
    );

    const parseErrorMessage =
      typeof parseError === 'string' ? parseError : parseError?.message;

    return (
      <SyntaxErrorHighlight
        variant="custom"
        error={parseErrorMessage}
        hideError={!parseErrorMessage}
      >
        {children}
      </SyntaxErrorHighlight>
    );
  },
};

const cellPlugins: CellPlugin[] = [
  numberPlugin,
  formulaPlugin,
  booleanPlugin,
  datePlugin,
  seriesPlugin,
];

// -- TABLE CELL COMPONENT --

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

  const editor = useTEditorRef();
  const selected = useIsCellSelected(element) ?? false;
  const focused = useSelected();
  const cellType = useCellType(element);
  const modalTextCellRef = useRef<ModalTextCellRef>(null);

  const path = useMemoPath(
    useMemo(() => findNodePath(editor, element)!, [editor, element])
  );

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

    return <ModalTextCell key={key} ref={modalTextCellRef} {...props} />;
  }, [
    element,
    path,
    cellType,
    activePlugins,
    value,
    setValue,
    CustomCell,
    modalTextCellRef,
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
        modalTextCellRef.current?.startEditing();
      }}
    >
      <span contentEditable={false}>
        {cellComponent}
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
