import {
  ComponentProps,
  ElementType,
  FC,
  PropsWithChildren,
  useState,
} from 'react';
import { css } from '@emotion/react';
import { TableHeader } from '../../atoms';
import { getStringType } from '../../utils';

import { TableColumnMenu } from '..';
import { Caret } from '../../icons';

const rightSlotStyles = css({
  display: 'grid',
  alignItems: 'center',
  width: '16px',
  height: '16px',
});

type TableColumnHeaderProps = PropsWithChildren<
  Pick<ComponentProps<typeof TableHeader>, 'type'> &
    Pick<
      ComponentProps<typeof TableColumnMenu>,
      'onChangeColumnType' | 'onRemoveColumn' | 'parseUnit'
    > & {
      as?: ElementType;
      empty?: boolean;
      focused?: boolean;
      readOnly?: boolean;
    }
>;

export const TableColumnHeader: FC<TableColumnHeaderProps> = ({
  onChangeColumnType,
  onRemoveColumn,
  parseUnit,
  type = getStringType(),
  readOnly = false,
  children,
  ...props
}) => {
  const [isMenuOpen, setMenuOpen] = useState(false);
  return (
    <TableHeader
      {...props}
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
    >
      {children}
    </TableHeader>
  );
};
