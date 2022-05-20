import { FC, ReactNode, useContext } from 'react';
import { css } from '@emotion/react';
import type { SerializedType } from '@decipad/computer';
import { PlateComponentAttributes } from '@decipad/editor-types';
import { p13Medium, strongOpacity, transparency } from '../../primitives';
import { table } from '../../styles';
import {
  AvailableSwatchColor,
  baseSwatches,
  getTypeIcon,
  TableStyleContext,
} from '../../utils';

const columnStyles = css(p13Medium, {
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
  position: 'relative',
});

const columnTypeStyles = css({
  display: 'grid',
  alignItems: 'center',
  width: '12px',
  height: '12px',
});

const childrenWrapperStyles = css({
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textAlign: 'left',
});

export interface PowerTableColumnHeaderProps {
  name: string;
  type: SerializedType;
  attributes?: PlateComponentAttributes;
  children?: ReactNode;
}

export const PowerTableColumnHeader = ({
  name,
  type,
  attributes,
  children,
}: PowerTableColumnHeaderProps): ReturnType<FC> => {
  const { color } = useContext(TableStyleContext);
  const Icon = getTypeIcon(type);

  return (
    <th
      {...attributes}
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
    >
      <div css={headerWrapperStyles}>
        <span contentEditable={false} css={columnTypeStyles}>
          <Icon />
        </span>
        {name}
        <div css={childrenWrapperStyles}>{children}</div>
      </div>
    </th>
  );
};
