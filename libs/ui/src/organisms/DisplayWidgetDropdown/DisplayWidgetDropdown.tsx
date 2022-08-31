import { FC } from 'react';
import { css } from '@emotion/react';
import { MenuItem } from '../../atoms';
import { MenuList } from '../../molecules';

const triggerStyles = css({
  width: '100%',
  height: 25,
  backgroundColor: '#FAFAFA',
  borderRadius: 8,
  padding: 8,
  fontSize: 12,
  cursor: 'pointer',
});

interface DisplayWidgetDropdownProps {
  dropdownContent: string[];
  openMenu: boolean;
  setOpenMenu: (arg0: boolean) => void;
  selectedId: string;
  setSelectedId: (arg0: string) => void;
}

export const DisplayWidgetDropdown: FC<DisplayWidgetDropdownProps> = ({
  dropdownContent,
  openMenu,
  setOpenMenu,
  selectedId,
  setSelectedId,
}) => {
  return (
    <MenuList
      root
      open={openMenu}
      onChangeOpen={setOpenMenu}
      trigger={<div css={triggerStyles}>{selectedId}</div>}
      dropdown
    >
      {dropdownContent.map((v) => (
        <MenuItem onSelect={() => setSelectedId(v)}>{v}</MenuItem>
      ))}
    </MenuList>
  );
};
