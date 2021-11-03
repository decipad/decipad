import { css } from '@emotion/react';
import { Children, cloneElement, FC, ReactNode } from 'react';
import { isElement } from 'react-is';
import { TableData } from '../../atoms';
import { EditableTableData } from '../index';

const tdStyles = css({
  // Each row is as tall as the tallest cell, so our rows are at least this high.
  height: '36px',
});

interface TableRowProps {
  readonly children: ReactNode;
  readonly rowNumber: number;
}

export const TableRow = ({
  children,
  rowNumber,
}: TableRowProps): ReturnType<FC> => {
  return (
    <tr>
      {Children.map(children, (child) => {
        if (child == null) {
          return null;
        }
        if (
          isElement(child) &&
          (child.type === TableData || child.type === EditableTableData)
        ) {
          return cloneElement(child, { rowNumber });
        }
        console.error(
          'Received child that is not a table data component',
          child
        );
        throw new Error('Expected all children to be table data components');
      })}
      <td css={tdStyles} />
    </tr>
  );
};
