import { ComponentProps, FC, useState } from 'react';
import { css } from '@emotion/react';
import { PlateComponentAttributes } from '@decipad/editor-types';
import { TableHeader } from '../../atoms';
import { getStringType } from '../../utils';

import { TableColumnMenu } from '..';
import { Caret } from '../../icons';

const rightSlotStyles = css({
  display: 'grid',
  '& > svg': {
    height: '16px',
    width: '16px',
  },
});

type TableColumnHeaderProps = Pick<
  ComponentProps<typeof TableHeader>,
  'type' | 'onResizeStart' | 'onResizeStop'
> &
  Pick<
    ComponentProps<typeof TableColumnMenu>,
    'onChangeColumnType' | 'onRemoveColumn' | 'parseUnit'
  > & {
    attributes?: PlateComponentAttributes;
    readOnly?: boolean;
    handleResize?: boolean;
  };

export const TableColumnHeader: FC<TableColumnHeaderProps> = ({
  attributes,
  onChangeColumnType,
  onRemoveColumn,
  parseUnit,
  type = getStringType(),
  readOnly = false,
  handleResize,
  onResizeStart,
  onResizeStop,
  children,
}) => {
  const [isMenuOpen, setMenuOpen] = useState(false);
  return (
    <TableHeader
      attributes={attributes}
      menu={
        !readOnly && (
          <TableColumnMenu
            trigger={
              <button css={rightSlotStyles}>
                <Caret variant="down" />
              </button>
            }
            open={isMenuOpen}
            onChangeOpen={setMenuOpen}
            onChangeColumnType={onChangeColumnType}
            onRemoveColumn={onRemoveColumn}
            parseUnit={parseUnit}
            type={type}
          />
        )
      }
      highlight={isMenuOpen}
      type={type}
      handleResize={handleResize}
      onResizeStart={onResizeStart}
      onResizeStop={onResizeStop}
    >
      {children}
    </TableHeader>
  );
};
