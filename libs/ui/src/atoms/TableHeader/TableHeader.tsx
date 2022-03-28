import { FC, useState } from 'react';
import { css } from '@emotion/react';
import { Resizable, ResizeCallback } from 're-resizable';
import { PlateComponentAttributes } from '@decipad/editor-types';
import { noop } from '@decipad/utils';
import { cssVar, p13Medium } from '../../primitives';
import { table } from '../../styles';
import type { TableCellType } from '../../types';
import { getStringType, getTypeIcon } from '../../utils';

const columnStyles = css(p13Medium, {
  display: 'grid',
  gridTemplateColumns: '1fr 10px',
  overflowX: 'hidden',
  alignItems: 'center',

  backgroundColor: cssVar('highlightColor'),
  // Keep hover effect when hovered, focused or the dropdown menu is opened.
  '&:hover, &:focus-within, &[data-highlight="true"]': {
    backgroundColor: cssVar('strongHighlightColor'),
  },

  boxShadow: `inset 0px -2px 0px ${cssVar('strongHighlightColor')}`,

  minHeight: table.thMinHeight,
  paddingLeft: table.cellSidePadding,
  paddingRight: '8px',
  verticalAlign: 'middle',
});

const headerWrapperStyles = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'left',
  gap: '6px',
  minHeight: '100%',
});

const columnTypeStyles = css({
  height: '16px',
  width: '16px',
  display: 'grid',
});

const headerMenuStyles = css({
  alignSelf: 'right',
});
interface Dim {
  width?: number;
}
export interface TableHeaderProps {
  attributes?: PlateComponentAttributes;
  children?: React.ReactNode;
  highlight?: boolean;
  icon?: React.ReactNode;
  type?: TableCellType;
  menu?: React.ReactNode;
  handleResize?: boolean;
  onResizeStart?: () => void;
  onResizeStop?: (width: number) => void;
}

const resizeEventToWidthCallback = (
  cb: (width: number) => void
): ResizeCallback => {
  return (_, __, ___, d: Dim) => {
    if (d.width) {
      cb(d.width);
    }
  };
};

export const TableHeader = ({
  attributes,
  children,
  highlight = false,
  icon,
  type = getStringType(),
  menu,
  handleResize,
  onResizeStart = noop,
  onResizeStop = noop,
}: TableHeaderProps): ReturnType<FC> => {
  const [resizingWidth, setResizingWidth] =
    useState<number | undefined>(undefined);
  const Icon = getTypeIcon(type);
  return (
    <th
      {...attributes}
      css={[columnStyles, { width: resizingWidth }]}
      data-highlight={highlight}
    >
      <div css={headerWrapperStyles}>
        {icon ?? (
          <span contentEditable={false} css={columnTypeStyles}>
            <Icon />
          </span>
        )}
        {children}
      </div>
      <div css={headerMenuStyles} contentEditable={false}>
        {menu}
        {handleResize && (
          <Resizable
            enable={{ right: true }}
            onResizeStart={
              // TODO: uncomment this to enable resizing
              // (_, __, ref) =>
              () => {
                // TODO: handle column resize
                // setResizingWidth(ref.clientWidth);
                onResizeStart();
              }
            }
            onResizeStop={resizeEventToWidthCallback((width) => {
              setResizingWidth(undefined);
              onResizeStop(width);
            })}
            handleStyles={{
              right: {
                marginRight: -4,
                top: -20,
                height: 'calc(100% + 24px)',
                zIndex: 20,
                width: '2px',
                border: '1px solid red',
              },
            }}
          />
        )}
      </div>
    </th>
  );
};
