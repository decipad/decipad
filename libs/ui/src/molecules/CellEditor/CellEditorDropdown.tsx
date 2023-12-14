/* eslint decipad/css-prop-named-variable: 0 */
import type { CellProps } from './types';
import { assertCellType } from './assertCellType';
import { CodeResult, DropdownMenu } from '../../organisms';
import { useMemo, useState } from 'react';
import { SelectItems } from '../../atoms';
import { useDropdownConsumer } from '@decipad/editor-hooks';
import { Caret } from '../../icons';

export const CellEditorDropdown = (cellProps: CellProps) => {
  const { cellType, onChange, value } = cellProps;
  assertCellType(cellType!, 'dropdown');

  const dropdownOptions = useDropdownConsumer({ blockId: value, cellType });

  const [open, setOpen] = useState(false);

  const groups: Array<SelectItems> = useMemo(
    () =>
      dropdownOptions?.options.map((option) => ({
        item: option.id,
        itemName: option.value,
      })) ?? [],
    [dropdownOptions?.options]
  );

  return (
    <div data-testid="dropdown-editor">
      <DropdownMenu
        open={open}
        setOpen={setOpen}
        onExecute={(i) => {
          onChange?.(i.item);
          setOpen(false);
        }}
        groups={groups}
      >
        <div css={{ display: 'flex', alignItems: 'center' }}>
          {dropdownOptions?.result && (
            <CodeResult
              value={dropdownOptions.result.value}
              type={dropdownOptions.result.type}
            />
          )}
          <div css={{ width: 16, height: 16, marginLeft: 'auto' }}>
            <Caret variant={open ? 'up' : 'down'} />
          </div>
        </div>
      </DropdownMenu>
    </div>
  );
};
