import { FC, useContext } from 'react';
import { css } from '@emotion/react';
import { p13Medium, strongOpacity, transparency } from '../../primitives';
import { table } from '../../styles';
import {
  AvailableSwatchColor,
  baseSwatches,
  TableStyleContext,
} from '../../utils';

const columnStyles = css(p13Medium, {
  alignItems: 'center',
  paddingLeft: table.cellSidePadding,
  paddingRight: '8px',
  verticalAlign: 'middle',
});

const headerWrapperStyles = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'left',
  gap: '6px',
  position: 'relative',
  minHeight: table.thMinHeight,
});

const childrenWrapperStyles = css({
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textAlign: 'left',
});

export interface TableHeaderProps {
  children?: React.ReactNode;
  rowSpan?: number;
}

export const PowerTableHeader = ({
  children,
  rowSpan = 1,
}: TableHeaderProps): ReturnType<FC> => {
  const { color } = useContext(TableStyleContext);

  return (
    <th
      css={[
        columnStyles,
        css({
          backgroundColor:
            color &&
            transparency(
              baseSwatches[color as AvailableSwatchColor],
              strongOpacity
            ).rgba,
          // Keep hover effect when hovered, focused or the dropdown menu is opened.
          '&:hover, &:focus-within, &[data-highlight="true"]': {
            backgroundColor:
              color && baseSwatches[color as AvailableSwatchColor].rgb,
          },

          boxShadow:
            color &&
            `inset 0px -2px 0px ${
              baseSwatches[color as AvailableSwatchColor].rgb
            }`,
        }),
      ]}
      rowSpan={rowSpan}
    >
      <div css={headerWrapperStyles}>
        <div css={childrenWrapperStyles}>{children}</div>
      </div>
    </th>
  );
};
