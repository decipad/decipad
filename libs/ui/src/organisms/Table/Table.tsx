import { FC, ReactNode } from 'react';
import { css } from '@emotion/react';
import { tableRowCounter } from '../../utils';
import { setCssVar } from '../../primitives';

const tableBaseStyles = css({
  // NOTE: border radius on the table does not work with `borderCollapse: collapse`,
  // that's why we need `borderCollapse: separate` on the table and to style <th>
  // and <td> separately for borders and border radius.
  borderCollapse: 'inherit',
  borderSpacing: '0',
  tableLayout: 'fixed',
  counterReset: tableRowCounter,
});

type Border = 'all' | 'inner';

interface TableProps {
  border?: Border;
  children?: ReactNode;
}

export const Table = ({
  border: b = 'all',
  children,
}: TableProps): ReturnType<FC> => (
  <table
    css={[
      tableBaseStyles,
      b === 'all' && setCssVar('outerBorder', 'unset'),
      b === 'inner' && setCssVar('outerBorder', 'none'),
    ]}
  >
    {children}
  </table>
);
