import { Children, FC, ReactNode, useContext } from 'react';
import { css } from '@emotion/react';
import { PlateComponentAttributes } from '@decipad/editor-types';
import { strongOpacity, transparency } from '../../primitives';
import {
  AvailableSwatchColor,
  baseSwatches,
  TableStyleContext,
} from '../../utils';
import { table } from '../../styles';

export interface PowerTableColumnHeaderRowProps {
  attributes?: PlateComponentAttributes;
  children?: ReactNode;
}

export const PowerTableColumnHeaderRow = ({
  attributes,
  children,
}: PowerTableColumnHeaderRowProps): ReturnType<FC> => {
  const { color } = useContext(TableStyleContext);

  return (
    <tr
      {...attributes}
      contentEditable={false}
      css={[
        css({
          display: 'grid',
          gridTemplate: table.rowTemplate(
            Children.toArray(children).length,
            true
          ),
        }),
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
      {children}
    </tr>
  );
};
