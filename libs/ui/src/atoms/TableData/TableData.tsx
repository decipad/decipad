import { css } from '@emotion/react';
import { FC, ReactNode } from 'react';
import { cssVar, grey400, p12Medium, setCssVar, white } from '../../primitives';

const tdStyles = css({
  padding: '0 12px',
  verticalAlign: 'middle',

  '&:focus-within': {
    borderRadius: '6px',
    boxShadow: `0 0 0 1.5px ${grey400.rgb}`,
  },

  // Show line numbers on the first cell of each row.
  position: 'relative',
  '&[data-rownumber]:first-of-type': {
    paddingLeft: '34px',
  },
  '&[data-rownumber]:first-of-type::before': {
    ...setCssVar('normalTextColor', cssVar('weakTextColor')),
    ...p12Medium,
    backgroundColor: white.rgb,
    content: 'attr(data-rownumber)',
    position: 'absolute',
    right: 'calc(100% - 22px)',
    top: '50%',
    transform: 'translateY(-50%)',
  },
});

export interface TableDataProps {
  className?: string;
  children?: ReactNode;
  rowNumber?: number;
}

export const TableData = ({
  className,
  children,
  rowNumber,
}: TableDataProps): ReturnType<FC> => {
  return (
    <td css={tdStyles} className={className} data-rownumber={rowNumber}>
      {children}
    </td>
  );
};
