/* eslint decipad/css-prop-named-variable: 0 */
import {
  AnyElement,
  PlateComponentAttributes,
  CellValueType,
} from '@decipad/editor-types';
import { Path } from 'slate';
import { css } from '@emotion/react';
import {
  FC,
  HTMLAttributes,
  ReactNode,
  forwardRef,
  useRef,
  useMemo,
} from 'react';
import { componentCssVars, p12Medium } from '../../primitives';
import { table } from '../../styles';
import {
  innerTablesNoBottomBorderStyles,
  innerTablesNoTopBorderStyles,
  tdBaseStyles,
} from '../../styles/table';
import { tableRowCounter } from '../../utils';
import type { CellProps } from './types';
import { cellPlugins } from './cell-plugins';
import { TableDataDefaultRef, TableDataDefault } from './TableDataDefault';
import { useMergedRef } from '../../hooks';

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

const editableStyles = css({
  paddingLeft: '12px',
  paddingRight: '12px',
});

const selectedStyles = css({
  backgroundColor: componentCssVars('TableSelectionBackgroundColor'),
});

const focusedStyles = css({
  boxShadow: `0 0 0 2px ${componentCssVars('TableFocusColor')} inset`,
});

// const draggableStyles = css({
//   ':hover': {
//     '.drag-handle': {
//       display: 'block',
//     },
//   },
// });

export interface TableDataProps extends HTMLAttributes<HTMLTableCellElement> {
  isTableFrozen?: boolean;
  isUserContent?: boolean;
  attributes?: PlateComponentAttributes;
  showPlaceholder?: boolean;
  selected?: boolean;
  focused?: boolean;
  type?: CellValueType;
  rowSpan?: number;
  value?: string;
  onValueChange?: (value: string) => void;
  onConvertToFormula?: () => void;
  firstChildren?: ReactNode;
  width?: number;
  path?: Path;
  element?: AnyElement;
}

export const TableData = forwardRef(
  (
    {
      isTableFrozen = false,
      isUserContent = false,
      attributes,
      showPlaceholder = true,
      selected,
      focused,
      type,
      rowSpan,
      value = '',
      onValueChange,
      onConvertToFormula,
      children,
      firstChildren,
      width,
      path,
      element,
      ...props
    }: TableDataProps,
    ref
  ): ReturnType<FC> => {
    const existingRef =
      attributes && 'ref' in attributes ? attributes.ref : undefined;
    const tdRef = useMergedRef(existingRef, ref);

    const defaultDataRef = useRef<TableDataDefaultRef>(null);

    const activePlugins = useMemo(() => {
      return cellPlugins.filter(({ query }) => query(type));
    }, [type]);

    const CustomComponent = useMemo(() =>
      activePlugins.find(({ customCell }) => customCell)?.customCell
    , [activePlugins, type]);

    const cellComponent = useMemo(() => {
      // Remount component when cell type changes (since hooks may change)
      const key = element ? `${element.id}-${type?.kind}` : type?.kind;

      const props: CellProps = {
        isUserContent,
        isTableFrozen,
        element,
        path,
        cellType: type,
        plugins: activePlugins,
        value,
        onChange: onValueChange,
        onConvertToFormula,
      };

      if (CustomComponent) {
        return <CustomComponent key={key} {...props} />;
      }

      return <TableDataDefault key={key} ref={defaultDataRef} {...props} />;
    }, [
      isUserContent,
      isTableFrozen,
      element,
      path,
      type,
      activePlugins,
      value,
      onValueChange,
      onConvertToFormula,
      CustomComponent,
      defaultDataRef,
    ]);

    return (
      <td
        {...attributes}
        ref={tdRef}
        rowSpan={rowSpan}
        css={[
          isUserContent && editableStyles,
          tdBaseStyles,
          showPlaceholder && tdPlaceholderStyles,
          selected && selectedStyles,
          focused && focusedStyles,
          // draggable && draggableStyles,
          {
            table: {
              height: '100%',
              // fixme: there's an issue we can't set height to 100%
              // because it's a table inside a td
              ...innerTablesNoTopBorderStyles,
              ...innerTablesNoBottomBorderStyles,
            },
          },
        ]}
        onDoubleClick={() => {
          defaultDataRef.current?.startEditing();
        }}
        {...props}
      >
        <div contentEditable={false} css={width && { width }}>
          {cellComponent}
        </div>

        <span css={{ caretColor: 'transparent' }}>{children}</span>
      </td>
    );
  }
);
