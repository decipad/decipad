import { forwardRef, useState } from 'react';
import { MenuItem } from '../../atoms';
import { DragHandle, Trash } from '../../icons/index';
import {
  mouseMovingOverTransitionDelay,
  shortAnimationDuration,
} from '../../primitives/index';
import { MenuList } from '../MenuList/MenuList';

export interface TableCellControlsProps {
  readonly onSelect?: () => void;
  readonly onRemove?: () => void;
  readonly readOnly?: boolean;
}

export interface MenuButtonProps {
  readonly setMenuIsOpen: (menuIsOpen: boolean) => void;
  readonly menuIsOpen: boolean;
}
export const TableCellControls = forwardRef<
  HTMLTableHeaderCellElement,
  TableCellControlsProps
>(({ readOnly, onSelect, onRemove }, ref) => {
  const [menuIsOpen, setMenuIsOpen] = useState(false);

  const handleMenuClick = () => {
    onSelect && onSelect();
    // setMenuIsOpen(menuIsOpen!);
  };
  const menuButton = (
    <button
      onClick={() => handleMenuClick()}
      css={{ gridArea: 'handle', cursor: 'grab', width: '16px' }}
    >
      <DragHandle />
    </button>
  );

  return (
    <th
      contentEditable={false}
      ref={ref}
      css={{
        opacity: menuIsOpen ? 1 : 0,
        '*:hover > &': {
          opacity: 'unset',
        },
        transition: `opacity ${shortAnimationDuration} ease-in-out ${mouseMovingOverTransitionDelay}`,
        verticalAlign: 'middle',
        marginRight: '6px',
      }}
    >
      {!readOnly ? (
        <MenuList
          root
          open={menuIsOpen}
          onChangeOpen={setMenuIsOpen}
          trigger={menuButton}
          dropdown
        >
          {onRemove ? (
            <MenuItem
              icon={<Trash />}
              onSelect={() => onRemove()}
              selected={false}
            >
              Delete
            </MenuItem>
          ) : null}
        </MenuList>
      ) : null}
    </th>
  );
});
