import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { DragEvent, FC } from 'react';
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
  readonly tableName: string;
  readonly tablePath?: Path;
  readonly columns: Column[];
  readonly onDragStartSmartCell?: (
    expression?: string | null
  ) => (e: DragEvent<HTMLDivElement>) => void;
}

export const SmartRow: FC<SmartRowProps> = ({
  tableName,
  tablePath,
  columns,
  onDragStartSmartCell = () => noop,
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
            onDragStartSmartCell={onDragStartSmartCell}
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
