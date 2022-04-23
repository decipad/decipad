import { FC, ReactNode } from 'react';
import { css } from '@emotion/react';
import { cssVar, p12Medium, p14Medium, setCssVar } from '../../primitives';
import { table } from '../../styles';
import { tableRowCounter } from '../../utils';

const lineNumberWidth = '22px';

const tdBaseStyles = css(p14Medium, {
  display: 'grid',
  overflowX: 'hidden',
  alignItems: 'center',

  background: cssVar('backgroundColor'),

  minHeight: table.tdMinHeight,
  verticalAlign: 'middle',

  lineHeight: table.cellLineHeight,
  paddingRight: '12px',

  '&:focus-within': {
    borderRadius: '6px',
    boxShadow: `0 0 0 1.5px ${cssVar('normalTextColor')}`,
    zIndex: 1,
  },

  // Show line numbers on the first cell of each row.
  position: 'relative',
});

const firstOfTypeStyles = css({
  paddingLeft: '34px',
  '&:first-of-type': {
    paddingLeft: lineNumberWidth + 12,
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

const editableStyles = css({
  paddingLeft: '12px',
});

export interface TableDataProps {
  isFirstOfType?: boolean;
  isEditable?: boolean;
  className?: string;
  children?: ReactNode;
}

export const TableData = ({
  className,
  isFirstOfType = false,
  isEditable = false,
  children,
}: TableDataProps): ReturnType<FC> => {
  return (
    <div
      css={[
        tdBaseStyles,
        isEditable && editableStyles,
        isFirstOfType && firstOfTypeStyles,
      ]}
      className={className}
    >
      {children}
    </div>
  );
};
