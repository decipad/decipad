import { css } from '@emotion/react';
import { FC, ComponentProps } from 'react';
import { CellInput, TableData } from '../../atoms';

const cellWrapperStyles = css({
  padding: '0 12px',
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
      <div css={cellWrapperStyles}>
        <CellInput
          onChange={onChange}
          validate={validate}
          value={value}
          variant="data"
        />
      </div>
    </TableData>
  );
};
