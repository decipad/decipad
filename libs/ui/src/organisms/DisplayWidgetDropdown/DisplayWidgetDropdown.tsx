import { FC, ReactNode } from 'react';
import { css } from '@emotion/react';
import { MenuItem } from '../../atoms';
import { MenuList } from '../../molecules';

const triggerStyles = css({
  width: '100%',
  borderRadius: 8,
  padding: 8,
  fontSize: 24,
  minHeight: 44,
  height: '100%',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
});

interface DropdownWidgetOptions {
  type: 'var' | 'calc';
  id: string;
  text: string;
}

interface DisplayWidgetDropdownProps {
  readonly dropdownContent: Array<DropdownWidgetOptions>;
  readonly openMenu: boolean;
  readonly setOpenMenu: (arg0: boolean) => void;
  readonly selectedId: string;
  readonly setSelectedId: (arg0: string) => void;
  readonly children: ReactNode;
  readonly readOnly: boolean;
}

export const DisplayWidgetDropdown: FC<DisplayWidgetDropdownProps> = ({
  dropdownContent,
  openMenu,
  setOpenMenu,
  setSelectedId,
  children,
  readOnly,
}) => {
  if (readOnly) {
    return <div css={triggerStyles}>{children}</div>;
  }
  return (
    <MenuList
      root
      open={openMenu}
      onChangeOpen={setOpenMenu}
      trigger={
        <div
          css={[
            triggerStyles,
            {
              backgroundColor: '#FAFAFA',
            },
          ]}
        >
          {children}
        </div>
      }
      dropdown
    >
      {dropdownContent.map((v) => (
        <MenuItem onSelect={() => setSelectedId(v.id)}>{v.text}</MenuItem>
      ))}
    </MenuList>
  );
};
