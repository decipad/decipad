import { css } from '@emotion/react';
import { FC } from 'react';
import { Path } from 'slate';
import { table } from '../../styles';
import { Column } from '../../types';
import { SmartColumnCell } from '../SmartColumnCell/SmartColumnCell';

const smartRowStyles = css({
  border: 0,
});

const smartRowCellStyles = css({
  border: 0,
});

interface SmartRowProps {
  tableName: string;
  tablePath?: Path;
  columns: Column[];
}

export const SmartRow: FC<SmartRowProps> = ({
  tableName,
  tablePath,
  columns,
}) => {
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
      <th></th>
      {columns.map((column, index) => (
        <th css={smartRowCellStyles} key={index}>
          <SmartColumnCell
            tableName={tableName}
            tablePath={tablePath}
            columnIndex={index}
            column={column}
          ></SmartColumnCell>
        </th>
      ))}
    </tr>
  );
};
