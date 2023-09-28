import { Toggle } from '@decipad/ui';
import type { CellProps } from '../../types';
import { useIsCellEditable } from '../../hooks/useIsCellEditable';

export const TableCellBoolean = (cellProps: CellProps) => {
  const {
    value,
    onChange,
  } = cellProps;

  const editable = useIsCellEditable(cellProps);

  return (
    <Toggle
      active={value === 'true'}
      onChange={(newValue) => onChange(newValue ? 'true' : 'false')}
      parentType="table"
      disabled={!editable}
    />
  );
};
