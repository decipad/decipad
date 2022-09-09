import { FC, ReactNode } from 'react';
import { css } from '@emotion/react';
import { MenuItem } from '../../atoms';
import { MenuList } from '../../molecules';

const triggerStyles = css({
  width: '100%',
  backgroundColor: '#FAFAFA',
  borderRadius: 8,
  padding: 8,
  fontSize: 24,
  minHeight: 44,
  height: '100%',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
});

interface DisplayWidgetDropdownProps {
  dropdownContent: Array<{ id: string; text: string }>;
  openMenu: boolean;
  setOpenMenu: (arg0: boolean) => void;
  selectedId: string;
  setSelectedId: (arg0: string) => void;
  children: ReactNode;
}

export const DisplayWidgetDropdown: FC<DisplayWidgetDropdownProps> = ({
  dropdownContent,
  openMenu,
  setOpenMenu,
  setSelectedId,
  children,
}) => {
  return (
    <MenuList
      root
      open={openMenu}
      onChangeOpen={setOpenMenu}
      trigger={<div css={triggerStyles}>{children}</div>}
      dropdown
    >
      {dropdownContent.map((v) => (
        <MenuItem onSelect={() => setSelectedId(v.id)}>{v.text}</MenuItem>
      ))}
    </MenuList>
  );
};
