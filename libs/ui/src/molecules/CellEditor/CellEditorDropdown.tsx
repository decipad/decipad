import type { CellProps } from './types';
import { assertCellType } from './assertCellType';
import { CodeResult, DropdownMenu } from '../../organisms';
import { useMemo, useState } from 'react';
import { SelectItems } from '../../atoms';

export const CellEditorDropdown = (cellProps: CellProps) => {
  const { cellType, dropdownOptions, onChange } = cellProps;
  assertCellType(cellType!, 'dropdown');

  const [open, setOpen] = useState(false);

  const groups = useMemo(
    (): Array<SelectItems> =>
      dropdownOptions?.options.map((option) => ({
        item: option.id,
        itemName: option.value,
      })) ?? [],
    [dropdownOptions?.options]
  );

  return (
    <div>
      <DropdownMenu
        open={open}
        setOpen={setOpen}
        onExecute={(i) => {
          onChange?.(i.item);
          setOpen(false);
        }}
        groups={groups}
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
