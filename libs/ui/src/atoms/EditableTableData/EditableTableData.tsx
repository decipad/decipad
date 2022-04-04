import { FC, ReactNode } from 'react';
import { css } from '@emotion/react';
import { PlateComponentAttributes } from '@decipad/editor-types';
import {
  cssVar,
  grey600,
  p12Medium,
  p14Medium,
  setCssVar,
} from '../../primitives';
import { table } from '../../styles';
import { tableRowCounter } from '../../utils';

const tdBaseStyles = css(p14Medium, {
  ...table.cellLeftPaddingStyles,
  display: 'grid',
  overflowX: 'hidden',
  alignItems: 'center',

  background: cssVar('backgroundColor'),

  minHeight: table.tdMinHeight,
  verticalAlign: 'middle',
  minWidth: table.tdMinWidth,

  '&:focus-within': {
    borderRadius: '6px',
    boxShadow: `0 0 0 1.5px ${grey600.rgb}`,
    zIndex: 1,
  },

  // Show line numbers on the first cell of each row.
  position: 'relative',
  '&:first-of-type': {
    paddingLeft: table.cellSidePadding,
  },
  '&:first-of-type::before': {
    ...setCssVar('normalTextColor', cssVar('weakTextColor')),
    ...p12Medium,
    backgroundColor: cssVar('backgroundColor'),

    counterIncrement: tableRowCounter,
    content: `counter(${tableRowCounter})`,

    position: 'absolute',
    left: 5,
    // right: `calc(100% - ${lineNumberWidth})`,
    top: '50%',
    transform: 'translateY(-50%)',
  },
});

const tdLineStyles = css({
  lineHeight: table.cellLineHeight,
});

export interface TableDataProps {
  className?: string;
  children?: ReactNode;
  attributes?: PlateComponentAttributes;
}

export const EditableTableData = ({
  attributes,
  className,
  children,
}: TableDataProps): ReturnType<FC> => {
  return (
    <td {...attributes} css={[tdBaseStyles]} className={className}>
      <span css={tdLineStyles}>{children}</span>
    </td>
  );
};
