import { Toggle } from '@decipad/ui';
import type { CellProps } from '../../types';

export const TableCellBoolean = ({
  value,
  onChange
}: CellProps) => {
  return (
    <Toggle
      active={value === 'true'}
      onChange={(newValue) => onChange(newValue ? 'true' : 'false')}
      parentType="table"
    />
  );
};
