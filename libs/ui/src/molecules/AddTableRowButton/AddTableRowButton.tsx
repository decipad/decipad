import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { FC } from 'react';
import { Create } from '../../icons';
import { cssVar, p13Medium, setCssVar } from '../../primitives';
import { table } from '../../styles';

const tdStyles = css({
  backgroundColor: cssVar('backgroundColor'),
  '&:hover, &:focus-within': {
    backgroundColor: cssVar('highlightColor'),
  },
  height: '36px',
});

const buttonStyles = css(p13Medium, {
  ...setCssVar('currentTextColor', cssVar('weakTextColor')),

  cursor: 'pointer',

  display: 'flex',
  alignItems: 'center',
  gap: '6px',
  width: '100%',
  height: '100%',
  padding: `0 ${table.tdHorizontalPadding}`,
});

const iconWrapperStyles = css({
  ...setCssVar('strongTextColor', cssVar('weakTextColor')),

  height: '16px',
  width: '16px',
});

interface AddTableRowButtonProps {
  readonly onAddRow?: () => void;
}

export const AddTableRowButton = ({
  onAddRow = noop,
}: AddTableRowButtonProps): ReturnType<FC> => {
  return (
    <>
      <th></th>
      <th css={tdStyles} key="firstcol">
        <button css={buttonStyles} onClick={onAddRow}>
          <span css={iconWrapperStyles}>
            <Create />
          </span>
          <span>Add row</span>
        </button>
      </th>
    </>
  );
};
