import { css } from '@emotion/react';
import { FC, ReactNode } from 'react';
import { blue50, cssVar, p12Medium, p14Medium, setCssVar } from '../../primitives';
import { table } from '../../styles';
import { tableRowCounter } from '../../utils';

const lineNumberWidth = '22px';

const tdBaseStyles = css(p14Medium, {
  display: 'grid',
  overflowX: 'hidden',
  alignItems: 'center',
  userSelect: 'none',

  background: cssVar('backgroundColor'),

  minHeight: table.tdMinHeight,
  verticalAlign: 'middle',

  '&:focus-within': {
    borderRadius: '6px',
    boxShadow: `0 0 0 1.5px ${cssVar('normalTextColor')}`,
    zIndex: 1,
  },

  // Show line numbers on the first cell of each row.
  position: 'relative',
  '&:first-of-type': {
    paddingLeft: lineNumberWidth,
  },
  '&:first-of-type::before': {
    ...setCssVar('normalTextColor', cssVar('weakTextColor')),
    ...p12Medium,
    backgroundColor: cssVar('backgroundColor'),

    counterIncrement: tableRowCounter,
    content: `counter(${tableRowCounter})`,

    position: 'absolute',
    right: `calc(100% - ${lineNumberWidth})`,
    top: '50%',
    transform: 'translateY(-50%)',
    fontVariantNumeric: 'tabular-nums',
  },
});

export interface TableDataProps {
  className?: string;
  children?: ReactNode;
  onMouseDown?: () => void;
  onMouseUp?: () => void;
  selected: boolean;
}

export const TableData = ({
  className,
  children,
  onMouseDown,
  onMouseUp,
  selected
}: TableDataProps): ReturnType<FC> => {
  const styles = selected ? css(tdBaseStyles, {backgroundColor: blue50.rgb}) : tdBaseStyles; 
  return (
    <td
      css={[styles]}
      className={className}
      onMouseDown={onMouseDown}
      onMouseUp={onMouseUp}
    >
      {children}
    </td>
  );
};
