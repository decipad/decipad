import { ComponentProps, FC, useState } from 'react';
import { css } from '@emotion/react';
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

type TableColumnHeaderProps = Pick<ComponentProps<typeof TableHeader>, 'type'> &
  Pick<
    ComponentProps<typeof TableColumnMenu>,
    'onChangeColumnType' | 'onRemoveColumn' | 'parseUnit'
  > & {
    readOnly: boolean;
  };

export const TableColumnHeader: FC<TableColumnHeaderProps> = ({
  onChangeColumnType,
  onRemoveColumn,
  parseUnit,
  type = getStringType(),
  readOnly = false,
  children,
}) => {
  const [isMenuOpen, setMenuOpen] = useState(false);
  return (
    <TableHeader
      rightSlot={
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
    >
      {children}
    </TableHeader>
  );
};
