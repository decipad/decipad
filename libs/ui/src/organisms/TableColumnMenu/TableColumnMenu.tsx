import { ComponentProps, ReactNode } from 'react';
import { deserializeUnit, stringifyUnits } from '@decipad/language';
import Fraction from '@decipad/fraction';
import { All, Number, Placeholder, Shapes, Text, Trash } from '../../icons';
import { UnitMenuItem, MenuItem, TriggerMenuItem } from '../../atoms';
import { MenuList } from '../../molecules';
import { noop } from '../../utils';
import {
  getDateType,
  getNumberType,
  getStringType,
  TableCellType,
} from '../../lib/table';

interface TableColumnMenuProps
  extends Pick<ComponentProps<typeof MenuList>, 'onOpenChange'>,
    Pick<ComponentProps<typeof UnitMenuItem>, 'parseUnit'> {
  readonly onChangeColumnType?: (type: TableCellType) => void;
  readonly onRemoveColumn?: () => void;
  readonly trigger: ReactNode;
  readonly type: TableCellType;
}

export const TableColumnMenu: React.FC<TableColumnMenuProps> = ({
  onChangeColumnType = noop,
  onOpenChange,
  onRemoveColumn = noop,
  parseUnit,
  trigger,
  type,
}) => (
  <MenuList onOpenChange={onOpenChange} trigger={trigger}>
    <MenuList
      trigger={<TriggerMenuItem icon={<Shapes />}>Change type</TriggerMenuItem>}
    >
      <UnitMenuItem
        onSelect={(unit) => {
          onChangeColumnType({ kind: 'number', unit });
        }}
        parseUnit={parseUnit}
      />
      {type.kind === 'number' && type.unit != null && (
        <MenuItem icon={<All />} selected>
          {stringifyUnits(deserializeUnit(type.unit), new Fraction(1))}
        </MenuItem>
      )}
      <MenuItem
        icon={<Number />}
        onSelect={() => onChangeColumnType(getNumberType())}
        selected={type.kind === 'number' && type.unit == null}
      >
        Number
      </MenuItem>
      <MenuItem
        icon={<Text />}
        onSelect={() => onChangeColumnType(getStringType())}
        selected={type.kind === 'string'}
      >
        Text
      </MenuItem>
      <MenuList
        trigger={<TriggerMenuItem icon={<Placeholder />}>Date</TriggerMenuItem>}
      >
        <MenuItem
          icon={<Placeholder />}
          onSelect={() => onChangeColumnType(getDateType('year'))}
          selected={type.kind === 'date' && type.date === 'year'}
        >
          Year
        </MenuItem>
        <MenuItem
          icon={<Placeholder />}
          onSelect={() => onChangeColumnType(getDateType('month'))}
          selected={type.kind === 'date' && type.date === 'month'}
        >
          Month
        </MenuItem>
        <MenuItem
          icon={<Placeholder />}
          onSelect={() => onChangeColumnType(getDateType('day'))}
          selected={type.kind === 'date' && type.date === 'day'}
        >
          Day
        </MenuItem>
        <MenuItem
          icon={<Placeholder />}
          onSelect={() => onChangeColumnType(getDateType('minute'))}
          selected={type.kind === 'date' && type.date === 'minute'}
        >
          Time
        </MenuItem>
      </MenuList>
    </MenuList>
    <MenuItem icon={<Trash />} onSelect={() => onRemoveColumn()}>
      Remove column
    </MenuItem>
  </MenuList>
);
