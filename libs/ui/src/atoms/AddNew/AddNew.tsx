import { noop } from '@decipad/utils';
import { css } from '@emotion/react';
import { Add } from '../../icons';
import { cssVar, setCssVar } from '../../primitives';

const iconSize = 16;
const buttonPadding = 6;
const buttonWidth = iconSize + buttonPadding * 2;

const addButtonStyles = css(
  setCssVar('currentTextColor', cssVar('weakTextColor')),
  {
    alignSelf: 'center',

    backgroundColor: cssVar('highlightColor'),
    ':hover': {
      backgroundColor: cssVar('strongHighlightColor'),
    },
    borderRadius: '8px',
    padding: `${buttonPadding}px`,

    // Icon sizing
    alignContent: 'center',
    display: 'grid',
    height: `100%`,
    width: `${buttonWidth}px`,
  }
);

interface AddNewProps {
  readonly onAdd?: () => void;
}

export const AddNew: React.FC<React.PropsWithChildren<AddNewProps>> = ({
  onAdd = noop,
}) => (
  <button css={addButtonStyles} onClick={onAdd}>
    <Add />
  </button>
);
