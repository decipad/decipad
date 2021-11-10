import { css } from '@emotion/react';
import { FC, ComponentProps } from 'react';
import { p14Medium } from '../../primitives';
import { CellInput, TableData } from '../../atoms';

const textStyles = css(p14Medium, {
  padding: '8px 0',
});

type EditableTableDataProps = Omit<
  ComponentProps<typeof TableData>,
  'children'
> &
  Omit<ComponentProps<typeof CellInput>, 'className'>;

export const EditableTableData = ({
  onChange,
  validate,
  value,
}: EditableTableDataProps): ReturnType<FC> => {
  return (
    <TableData>
      <CellInput
        css={textStyles}
        onChange={onChange}
        validate={validate}
        value={value}
      />
    </TableData>
  );
};
