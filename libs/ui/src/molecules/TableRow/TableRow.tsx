import { Children, FC, ReactNode, RefObject } from 'react';
import { css } from '@emotion/react';
import { noop } from '@decipad/utils';
import { PlateComponentAttributes } from '@decipad/editor-types';

import { ConnectDragSource } from 'react-dnd';
import { DropLineDirection } from '@udecode/plate';
import { TableData } from '../../atoms';
import { DragHandle, Minus } from '../../icons';
import { table } from '../../styles';
import {
  mouseMovingOverTransitionDelay,
  shortAnimationDuration,
} from '../../primitives/index';
import { useMergedRef } from '../../hooks/index';
import { draggingOpacity } from '../../organisms/DraggableBlock/DraggableBlock';
import { tableControlWidth } from '../../styles/table';

const buttonStyles = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: '100%',
  width: '100%',
  paddingLeft: '12px',
  paddingRight: '12px',
});

const iconWrapperStyles = css({
  height: '20px',
  width: '20px',
});

interface TableRowProps {
  readonly attributes?: PlateComponentAttributes;
  readonly children: ReactNode;
  readonly onRemove?: () => void;
  readonly readOnly?: boolean;

  readonly isBeingDragged?: boolean;
  readonly dropLine?: DropLineDirection;

  readonly dragSource?: ConnectDragSource;
  readonly blockRef?: RefObject<HTMLDivElement>;
  readonly previewRef?: RefObject<HTMLDivElement>;
}

export const TableRow = ({
  attributes,
  children,
  onRemove = noop,
  readOnly = false,
  dragSource,
  blockRef,
  previewRef,
  isBeingDragged,
}: TableRowProps): ReturnType<FC> => {
  const trRef = useMergedRef(attributes?.ref, blockRef);
  const dragRef = useMergedRef(previewRef, dragSource);

  return (
    <tr
      {...attributes}
      ref={trRef}
      css={css({
        position: 'relative',
        display: 'grid',
        gridTemplate: table.rowTemplate(
          Children.toArray(children).length,
          !!readOnly
        ),
        opacity: isBeingDragged ? draggingOpacity : 'unset',
      })}
    >
      <th
        contentEditable={false}
        ref={dragRef}
        css={{
          position: 'sticky',
          left: `-${tableControlWidth}`,
          zIndex: 1,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',

          opacity: 0,
          '*:hover > &': {
            opacity: 'unset',
          },
          transition: `opacity ${shortAnimationDuration} ease-in-out ${mouseMovingOverTransitionDelay}`,
        }}
      >
        {!readOnly && (
          <button css={{ gridArea: 'handle', width: 16 }}>
            <DragHandle />
          </button>
        )}
      </th>
      {children}
      {!readOnly && (
        <TableData as="td">
          <button css={buttonStyles} onClick={onRemove}>
            <span css={iconWrapperStyles}>
              <Minus />
            </span>
          </button>
        </TableData>
      )}
    </tr>
  );
};
