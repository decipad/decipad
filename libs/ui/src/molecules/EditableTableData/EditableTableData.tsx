import { css } from '@emotion/react';
import { FC, ComponentProps } from 'react';
import { CellInput, TableData } from '../../atoms';
import { table } from '../../styles';

const cellWrapperStyles = css({
  padding: `0 ${table.cellSidePadding}`,
});

type EditableTableDataProps = Pick<
  ComponentProps<typeof CellInput>,
  'format' | 'onChange' | 'validate' | 'value'
>;

export const EditableTableData = ({
  format,
  onChange,
  validate,
  value,
}: EditableTableDataProps): ReturnType<FC> => {
  return (
    <TableData>
      <div css={cellWrapperStyles}>
        <CellInput
          format={format}
          onChange={onChange}
          validate={validate}
          value={value}
          variant="data"
        />
      </div>
    </TableData>
  );
};
