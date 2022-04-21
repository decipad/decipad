import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { FC } from 'react';
import { Minus } from '../../icons';

const buttonStyles = css({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: '100%',
  width: '100%',
});

const iconWrapperStyles = css({
  height: '20px',
  width: '20px',
});
interface RemoveTableRowButtonProps {
  readonly onRemove?: () => void;
}

// TODO test and stories
export const RemoveTableRowButton: FC<RemoveTableRowButtonProps> = ({
  onRemove = noop,
}) => (
  <button css={buttonStyles} onClick={onRemove}>
    <span css={iconWrapperStyles}>
      <Minus />
    </span>
  </button>
);
