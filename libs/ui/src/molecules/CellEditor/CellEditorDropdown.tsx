import type { CellProps } from './types';
import { assertCellType } from './assertCellType';
import { CodeResult, DropdownMenu } from '../../organisms';
import { useState } from 'react';

export const CellEditorDropdown = (cellProps: CellProps) => {
  const { cellType, dropdownOptions, onChange } = cellProps;
  assertCellType(cellType!, 'dropdown');

  const [open, setOpen] = useState(false);

  return (
    <div>
      <DropdownMenu
        open={open}
        setOpen={setOpen}
        onExecute={(i) => {
          onChange?.(i.item);
          setOpen(false);
        }}
        groups={
          dropdownOptions?.options.map((o) => ({
            item: o[0],
            itemName: o[1],
          })) ?? []
        }
      >
        {dropdownOptions?.result ? (
          <CodeResult
            value={dropdownOptions.result.value}
            type={dropdownOptions.result.type}
          />
        ) : (
          'Click'
        )}
      </DropdownMenu>
    </div>
  );
};
