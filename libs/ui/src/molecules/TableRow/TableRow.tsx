/* eslint decipad/css-prop-named-variable: 0 */
import { ElementAttributes } from '@decipad/editor-types';
import { css } from '@emotion/react';
import { DropLineDirection } from '@udecode/plate-dnd';
import { FC, forwardRef, ReactNode, RefCallback, RefObject } from 'react';
import { noop } from 'rxjs';
import { useMergedRef } from '../../hooks';
import { draggingOpacity } from '../../organisms/DraggableBlock/DraggableBlock';
import { regularBorder } from '../../organisms/Table/Table';
import { cssVar } from '../../primitives';
import {
  TableCellControls,
  TableCellControlsProps,
} from '../TableCellControls/TableCellControls';
import { componentCssVars } from '../../styles';

const tableRowStyles = (isBeingDragged: boolean) =>
  css({
    opacity: isBeingDragged ? draggingOpacity : 'unset',
    '&:not(:last-child) > td': {
      borderBottom: regularBorder,
    },
  });

const invisibleTableRowStyles = css({
  display: 'none',
});

interface TableRowProps extends TableCellControlsProps {
  readonly attributes?: ElementAttributes;
  readonly children: ReactNode;
  readonly onRemove?: () => void;
  readonly readOnly?: boolean;
  readonly draggable?: boolean;
  readonly isBeingDragged?: boolean;
  readonly dropLine?: DropLineDirection;
  readonly isVisible?: boolean;
  readonly previewMode?: boolean;
  readonly tableCellControls?: false | ReactNode;

  /**
   * Table cell controls ref
   */
  readonly dragRef?: RefCallback<HTMLDivElement>;
  readonly previewRef?: RefObject<HTMLDivElement>;
}

export const TableRow = forwardRef<HTMLTableRowElement, TableRowProps>(
  (
    {
      attributes,
      children,
      onRemove = noop,
      onSelect,
      readOnly = false,
      dragRef,
      previewMode,
      previewRef,
      isBeingDragged = false,
      isVisible = true,
      tableCellControls,
      dropLine,
      onAddRowAbove = noop,
      onAddRowBelow = noop,
    },
    ref
  ): ReturnType<FC> => {
    const trRef = useMergedRef(attributes?.ref, ref, previewRef);

    return (
      <tr
        {...attributes}
        ref={trRef}
        css={[
          tableRowStyles(isBeingDragged),
          !isVisible && invisibleTableRowStyles,
          dropLine === 'bottom' && bottomDroplineStyles,
          dropLine === 'top' && topDroplineStyles,
        ]}
      >
        {!previewMode &&
          tableCellControls !== false &&
          !readOnly &&
          (tableCellControls || (
            <TableCellControls
              ref={dragRef}
              readOnly={readOnly}
              onSelect={onSelect}
              onRemove={onRemove}
              onAddRowAbove={onAddRowAbove}
              onAddRowBelow={onAddRowBelow}
            />
          ))}

        {children}
      </tr>
    );
  }
);

const bottomDroplineStyles = css({
  td: { boxShadow: `0 2px 0 ${componentCssVars('DroplineColor')}` },
});

const topDroplineStyles = css({
  td: { boxShadow: `0 -2px 0 ${componentCssVars('DroplineColor')}` },
});
