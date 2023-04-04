import { ElementAttributes } from '@decipad/editor-types';
import { css } from '@emotion/react';
import { DropLineDirection } from '@udecode/plate-dnd';
import { FC, forwardRef, ReactNode, RefCallback, RefObject } from 'react';
import { noop } from 'rxjs';
import { useMergedRef } from '../../hooks';
import { draggingOpacity } from '../../organisms/DraggableBlock/DraggableBlock';
import { regularBorder } from '../../organisms/Table/Table';
import {
  TableCellControls,
  TableCellControlsProps,
} from '../TableCellControls/TableCellControls';
import { cssVar } from '../../primitives';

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

const footerRowStyles = css({
  backgroundColor: cssVar('tableFooterBackgroundColor'),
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
  readonly isFooterRow?: boolean;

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
      isFooterRow = false,
      tableCellControls,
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
          isFooterRow && footerRowStyles,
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
