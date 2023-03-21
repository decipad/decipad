import { MenuItem } from '../../atoms';
import { MenuList } from '../MenuList/MenuList';
import { getTypeIcon } from '../../utils/table';
import { FC, useState } from 'react';
import { css } from '@emotion/react';
import { noop } from '@decipad/utils';
import { AvailableIdentifier } from './types';

const dataViewMenuWrapperStyles = css({
  margin: '8px',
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

interface TimelineInsertIdentifierMenuListProps {
  menuIsOpen: boolean;
  setMenuIsOpen?: (isOpen: boolean) => void;
  availableIdentifiers: AvailableIdentifier[];
  onInsertIdentifier: (identifier: AvailableIdentifier) => void;
  isRoot?: boolean;
}

export const TimelineInsertIdentifierMenuList: FC<
  TimelineInsertIdentifierMenuListProps
> = ({
  menuIsOpen,
  setMenuIsOpen = noop,
  availableIdentifiers,
  onInsertIdentifier,
  isRoot = true,
}) => {
  const [openSubMenu, setOpenSubMenu] = useState<number | undefined>();
  return (
    <div css={dataViewMenuWrapperStyles}>
      <MenuList
        root={isRoot}
        trigger={<div />}
        itemTrigger={isRoot ? undefined : <div />}
        open={menuIsOpen}
        onChangeOpen={setMenuIsOpen}
        dropdown
      >
        {availableIdentifiers.map((availableIdentifier, index) => {
          const Icon = getTypeIcon(availableIdentifier.type);

          if (availableIdentifier.subIdentifiers.length) {
            return (
              <TimelineInsertIdentifierMenuList
                availableIdentifiers={availableIdentifier.subIdentifiers}
                setMenuIsOpen={(isOpen) => {
                  if (isOpen) {
                    setOpenSubMenu(index);
                  }
                }}
                menuIsOpen={openSubMenu === index}
                onInsertIdentifier={onInsertIdentifier}
              />
            );
          }

          return (
            <MenuItem
              testid={`data-view-menu-item-${availableIdentifier.name}`}
              key={index}
              onSelect={() => onInsertIdentifier(availableIdentifier)}
            >
              {availableIdentifier.type?.kind !== 'anything' && (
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
  );
};
