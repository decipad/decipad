/* eslint decipad/css-prop-named-variable: 0 */
import { PlateComponentAttributes } from '@decipad/editor-types';
import { css } from '@emotion/react';
import { FC, HTMLAttributes, forwardRef } from 'react';
import { componentCssVars, cssVar, p12Medium } from '../../primitives';
import { table } from '../../styles';
import {
  innerTablesNoBottomBorderStyles,
  innerTablesNoTopBorderStyles,
  tdBaseStyles,
  tdHorizontalPadding,
} from '../../styles/table';
import { tableRowCounter } from '../../utils';
import { useMergedRef } from '../../hooks';

const lineNumberWidth = '22px';

const tdPlaceholderStyles = css({
  // Show line numbers on the first cell of each row.
  position: 'relative',
  minWidth: '0',

  '&:first-of-type': {
    paddingLeft: table.firstTdPaddingLeft,
    // Treat the edge of the padding as the edge of the cell
    '--td-padding-left': 0,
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
  /**
   * Since the padding-left of a table cell varies depending on whether it's
   * the first cell of a row, `--td-padding-left` is used to tell the default
   * cell editor and formula result cells how much padding-left to account for.
   */
  '--td-padding-left': `${tdHorizontalPadding}px`,
  paddingLeft: tdHorizontalPadding,
  paddingRight: tdHorizontalPadding,
});

const nonEditableStyles = css({
  backgroundColor: 'transparent',
});

const formulaResultStyles = css({
  backgroundColor: cssVar('backgroundSubdued'),
});

const selectedStyles = ({ isFormulaResult }: { isFormulaResult: boolean }) =>
  css({
    backgroundColor: isFormulaResult
      ? cssVar('backgroundHeavy')
      : componentCssVars('TableSelectionBackgroundColor'),
  });

const anchorStyles = css({
  boxShadow: `0 0 0 2px ${componentCssVars('TableFocusColor')} inset`,
});

const editingStyles = css({
  filter: componentCssVars('TableEditingShadowFilter'),
  zIndex: 1,
  padding: 0,
  // Make sure that the cell editor input uses all available height
  height: 0,
  '& *': {
    minHeight: '100%',
    height: '100%',
  },
});

// const draggableStyles = css({
//   ':hover': {
//     '.drag-handle': {
//       display: 'block',
//     },
//   },
// });

export interface TableDataProps extends HTMLAttributes<HTMLTableCellElement> {
  as?: 'td' | 'div';
  isUserContent?: boolean;
  isFormulaResult?: boolean;
  attributes?: PlateComponentAttributes;
  showPlaceholder?: boolean;
  selected?: boolean;
  anchor?: boolean;
  editing?: boolean;
  rowSpan?: number;
}

export const TableData = forwardRef(
  (
    {
      as: Component = 'div',
      isUserContent = false,
      isFormulaResult = false,
      attributes,
      showPlaceholder = true,
      selected,
      anchor,
      editing,
      rowSpan,
      children,
      ...props
    }: TableDataProps,
    ref
  ): ReturnType<FC> => {
    const existingRef =
      attributes && 'ref' in attributes ? attributes.ref : undefined;
    const tdRef = useMergedRef(existingRef, ref);

    return (
      <Component
        {...attributes}
        ref={tdRef}
        rowSpan={rowSpan}
        css={[
          isUserContent && editableStyles,
          tdBaseStyles,
          showPlaceholder && tdPlaceholderStyles,
          isFormulaResult && formulaResultStyles,
          selected && selectedStyles({ isFormulaResult }),
          anchor && anchorStyles,
          editing && editingStyles,
          !isUserContent && nonEditableStyles,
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
        // Used in e2e tests
        data-selected={selected || anchor}
        {...props}
      >
        {children}
      </Component>
    );
  }
);
