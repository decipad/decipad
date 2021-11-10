import { ComponentProps, FC } from 'react';
import { TableHeader } from '../../molecules';
import { CellInput } from '../../atoms';

const alwaysValid = () => true;

type EditableTableHeaderProps = ComponentProps<typeof TableHeader> &
  Omit<ComponentProps<typeof CellInput>, 'validate'>;

export const EditableTableHeader: FC<EditableTableHeaderProps> = ({
  onChangeColumnType,
  onChange,
  onRemoveColumn,
  type,
  value,
}) => {
  return (
    <TableHeader
      onChangeColumnType={onChangeColumnType}
      onRemoveColumn={onRemoveColumn}
      type={type}
    >
      <CellInput
        onChange={onChange}
        placeholder="Column name"
        validate={alwaysValid}
        value={value}
        variant="header"
      />
    </TableHeader>
  );
};
