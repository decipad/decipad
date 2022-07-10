import { css } from '@emotion/react';
import { FC } from 'react';
import { table } from '../../styles';
import { Column } from '../../types';
import { SmartColumnCell } from '../SmartColumnCell/SmartColumnCell';

interface SmartRowProps {
  columns: Column[];
}

const smartRowStyles = css({
  border: 0,
});

const smartRowCellStyles = css({
  border: 0,
});

export const SmartRow: FC<SmartRowProps> = ({ columns }) => {
  return (
    <tr
      css={[
        smartRowStyles,
        css({
          position: 'relative',
          display: 'grid',
          gridTemplate: table.rowTemplate(columns.length, true),
        }),
      ]}
    >
      <th colSpan={1}></th>
      {columns.map((column, index) => (
        <th css={smartRowCellStyles} key={index}>
          <SmartColumnCell column={column}></SmartColumnCell>
        </th>
      ))}
    </tr>
  );
};
