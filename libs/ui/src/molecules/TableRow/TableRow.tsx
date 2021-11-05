import { css } from '@emotion/react';
import { Children, cloneElement, FC, ReactNode } from 'react';
import { isElement } from 'react-is';
import { TableData } from '../../atoms';
import { Minus } from '../../icons';
import { noop } from '../../utils';
import { EditableTableData } from '../index';

const tdStyles = css({
  // Each row is as tall as the tallest cell, so our rows are at least this high.
  height: '36px',
});

const buttonStyles = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',

  height: '100%',
  width: '100%',

  zIndex: 100,

  '&:hover, &:focus': {
    outline: 0,
  },

  '& > svg': {
    height: '20px',
    width: '20px',
  },
});

interface TableRowProps {
  readonly children: ReactNode;
  readonly onRemove?: () => void;
  readonly rowNumber: number;
}

export const TableRow = ({
  children,
  onRemove = noop,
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
      <TableData css={tdStyles}>
        <button css={buttonStyles} onClick={onRemove}>
          <Minus />
        </button>
      </TableData>
    </tr>
  );
};
