import { ReactElement, useState } from 'react';
import { useIsEditorReadOnly } from '@decipad/react-contexts';
import { css } from '@emotion/react';
import { SerializedType } from '@decipad/computer';
import { MenuItem } from '../../atoms';
import { Add } from '../../icons';
import { cssVar } from '../../primitives';
import { hideOnPrint } from '../../styles/editor-layout';
import { MenuList } from '../MenuList/MenuList';
import { getTypeIcon } from '../../utils/table';

export interface Identifier {
  name: string;
  blockId: string;
  type: SerializedType;
  subIdentifiers?: Array<Identifier>;
}

export interface TimelineMenuProps {
  availableIdentifiers: Identifier[];
  onInsertColumn: (identifier: Identifier) => void;
}

const dataViewMenuWrapperStyles = css({
  margin: '8px',
});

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

const iconTypeStyles = css({
  display: 'inline-block',
  marginRight: '10px',
  verticalAlign: 'middle',
  svg: {
    width: '16px',
    height: '16px',
  },
});

export const TimelineMenu = ({
  availableIdentifiers,
  onInsertColumn,
}: TimelineMenuProps): ReactElement<TimelineMenuProps> => {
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
      <div css={dataViewMenuWrapperStyles}>
        <MenuList
          root
          trigger={<div />}
          open={menuIsOpen}
          onChangeOpen={setMenuIsOpen}
          dropdown
        >
          {availableIdentifiers.map((availableIdentifier, index) => {
            const Icon = getTypeIcon(availableIdentifier.type);

            return (
              <MenuItem
                testid={`data-view-menu-item-${availableIdentifier.name}`}
                key={index}
                onSelect={() => onInsertColumn(availableIdentifier)}
              >
                {availableIdentifier.type.kind !== 'anything' && (
                  <div css={iconTypeStyles}>
                    {' '}
                    <Icon />
                  </div>
                )}
                {availableIdentifier.name}
              </MenuItem>
            );
          })}
        </MenuList>
      </div>
    </div>
  );
};
