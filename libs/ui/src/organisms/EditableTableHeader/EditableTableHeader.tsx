import { css } from '@emotion/react';
import { ComponentProps, FC } from 'react';
import { p13Medium } from '../../primitives';
import { TableHeader } from '../../molecules';
import { CellInput } from '../../atoms';

const textStyles = css(p13Medium, {
  padding: '0px 6px',
});

const alwaysValid = () => true;

type EditableTableHeaderProps = ComponentProps<typeof TableHeader> &
  Omit<ComponentProps<typeof CellInput>, 'validate'>;

export const EditableTableHeader: FC<EditableTableHeaderProps> = ({
  onChangeColumnType,
  onChange,
  type,
  value,
}) => {
  return (
    <TableHeader onChangeColumnType={onChangeColumnType} type={type}>
      <CellInput
        css={textStyles}
        value={value}
        onChange={onChange}
        validate={alwaysValid}
      />
    </TableHeader>
  );
};
