import { FC, ReactNode, useState } from 'react';
import { MenuList } from '..';
import {
  AvailableColorStatus,
  ColorStatusNames,
  TColorStatus,
} from '../../utils';
import { ColorStatusCircle, MenuItem } from '../../atoms';

export interface NotebookStatusDropdownProps {
  readonly status: TColorStatus;
  readonly trigger: ReactNode;

  readonly onChangeStatus: (status: TColorStatus) => void;
}

export const NotebookStatusDropdown: FC<NotebookStatusDropdownProps> = ({
  status,
  trigger,
  onChangeStatus,
}) => {
  const [statusOpen, setStatusOpen] = useState(false);

  return (
    <MenuList
      root
      dropdown
      align="end"
      side="bottom"
      sideOffset={10}
      open={statusOpen}
      onChangeOpen={setStatusOpen}
      trigger={trigger}
    >
      {AvailableColorStatus.map((label) => (
        <MenuItem
          key={label}
          icon={<ColorStatusCircle name={label} />}
          onSelect={() => {
            onChangeStatus(label as TColorStatus);
            setStatusOpen(!statusOpen);
          }}
          selected={status === label}
        >
          <span>{ColorStatusNames[label]}</span>
        </MenuItem>
      ))}
    </MenuList>
  );
};
