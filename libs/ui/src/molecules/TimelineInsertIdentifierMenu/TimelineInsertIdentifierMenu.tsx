import { FC, useState } from 'react';
import { useIsEditorReadOnly } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { Add } from '../../icons';
import { cssVar } from '../../primitives';
import { hideOnPrint } from '../../styles/editor-layout';
import { AvailableIdentifier } from './types';
import { TimelineInsertIdentifierMenuList } from './TimelineInsertIdentifierMenuList';

export interface TimelineInsertIdentifierMenuProps {
  availableIdentifiers: AvailableIdentifier[];
  onInsertIdentifier: (identifier: AvailableIdentifier) => void;
}

const menuButtonStyles = css({
  backgroundColor: `${cssVar('highlightColor')}`,
  width: '36px',
  height: '36px',
  borderRadius: '8px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  '& svg': {
    width: '1rem',
    height: '1rem',
  },
});

export const TimelineInsertIdentifierMenu: FC<
  TimelineInsertIdentifierMenuProps
> = ({ availableIdentifiers, onInsertIdentifier }) => {
  const [menuIsOpen, setMenuIsOpen] = useState(false);

  const handleMenuClick = () => {
    setMenuIsOpen(!menuIsOpen);
  };
  const readOnly = useIsEditorReadOnly();

  return (
    <div>
      {!readOnly &&
        (menuIsOpen ? null : (
          <button
            data-testid="add-data-view-column-button"
            aria-roledescription="Add column"
            onClick={() => handleMenuClick()}
            css={[menuButtonStyles, hideOnPrint]}
          >
            <Add />
          </button>
        ))}

      <TimelineInsertIdentifierMenuList
        menuIsOpen={menuIsOpen}
        setMenuIsOpen={setMenuIsOpen}
        availableIdentifiers={availableIdentifiers}
        onInsertIdentifier={onInsertIdentifier}
      />
    </div>
  );
};
