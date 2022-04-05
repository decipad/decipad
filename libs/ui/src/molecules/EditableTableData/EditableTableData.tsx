import { ComponentProps, FC } from 'react';
import { css } from '@emotion/react';
import { p14Medium } from '../../primitives';
import { table } from '../../styles';
import { TableData } from '../../atoms';

const tdLineStyles = css(p14Medium, {
  lineHeight: table.cellLineHeight,
  marginLeft: '12px',
});

export type EditableTableDataProps = ComponentProps<typeof TableData>;

export const EditableTableData = ({
  children,
  ...props
}: EditableTableDataProps): ReturnType<FC> => {
  return (
    <TableData {...props}>
      <span css={tdLineStyles}>{children}</span>
    </TableData>
  );
};
