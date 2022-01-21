import { ComponentProps, FC, useState } from 'react';
import { css } from '@emotion/react';
import { CellInput, TableHeader } from '../../atoms';
import { getStringType, getTypeIcon } from '../../utils';

import { TableColumnMenu } from '..';
import { identifierNamePattern } from '../../utils/language';

const triggerStyles = css({
  cursor: 'pointer',
  display: 'flex',

  padding: '6px 0',

  '& > svg': {
    height: '16px',
    width: '16px',
  },
});

type EditableTableHeaderProps = Pick<
  ComponentProps<typeof TableHeader>,
  'type'
> &
  Pick<
    ComponentProps<typeof TableColumnMenu>,
    'onChangeColumnType' | 'onRemoveColumn' | 'parseUnit'
  > &
  Pick<ComponentProps<typeof CellInput>, 'onChange' | 'value'>;

export const EditableTableHeader: FC<EditableTableHeaderProps> = ({
  onChangeColumnType,
  onChange,
  onRemoveColumn,
  parseUnit,
  type = getStringType(),
  value,
}) => {
  const [isMenuOpen, setMenuOpen] = useState(false);

  const Icon = getTypeIcon(type);

  return (
    <TableHeader
      icon={
        <TableColumnMenu
          trigger={
            <button css={triggerStyles}>
              <Icon />
            </button>
          }
          open={isMenuOpen}
          onChangeOpen={setMenuOpen}
          onChangeColumnType={onChangeColumnType}
          onRemoveColumn={onRemoveColumn}
          parseUnit={parseUnit}
          type={type}
        />
      }
      highlight={isMenuOpen}
      type={type}
    >
      <CellInput
        onChange={onChange}
        placeholder="ColumnName"
        transform={(newValue) =>
          newValue.match(identifierNamePattern)?.join('') ?? ''
        }
        value={value}
        variant="header"
      />
    </TableHeader>
  );
};
