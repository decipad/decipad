import { css } from '@emotion/react';
import { FC } from 'react';
import {
  baseSwatches,
  OpaqueColor,
  p13Medium,
  strongOpacity,
  transparency,
} from '../../primitives';
import { table } from '../../styles';
import type { TableCellType } from '../../types';
import { getStringType, getTypeIcon } from '../../utils';

const columnStyles = css(p13Medium, {
  display: 'grid',
  overflowX: 'hidden',
  alignItems: 'center',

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
  display: 'grid',
  alignItems: 'center',
  width: '16px',
  height: '16px',
});

export interface TableHeaderProps {
  children?: React.ReactNode;
  highlight?: boolean;
  icon?: React.ReactNode;
  type?: TableCellType;
  rightSlot?: React.ReactNode;
  color?: OpaqueColor;
}

export const TableHeader = ({
  children,
  highlight = false,
  icon,
  type = getStringType(),
  color = baseSwatches.Catskill,
  rightSlot,
}: TableHeaderProps): ReturnType<FC> => {
  const Icon = getTypeIcon(type);
  return (
    <th
      css={[
        columnStyles,
        css({
          backgroundColor: transparency(color, strongOpacity).rgba,
          // Keep hover effect when hovered, focused or the dropdown menu is opened.
          '&:hover, &:focus-within, &[data-highlight="true"]': {
            backgroundColor: color.rgb,
          },

          boxShadow: `inset 0px -2px 0px ${color.rgb}`,
        }),
      ]}
      data-highlight={highlight}
    >
      <div css={headerWrapperStyles}>
        {icon ?? (
          <span css={columnTypeStyles}>
            <Icon />
          </span>
        )}
        {children}
        {rightSlot}
      </div>
    </th>
  );
};
