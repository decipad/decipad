/* eslint decipad/css-prop-named-variable: 0 */
import { getExprRef, Result } from '@decipad/computer';
import {
  CellValueType,
  TableCellElement,
  TableHeaderCategory,
} from '@decipad/editor-types';
import { css } from '@emotion/react';
import { FC, ReactNode, useMemo, useState } from 'react';
import { Caret } from '../../icons';
import { CodeResult, DropdownMenu } from '../../organisms';
import { SelectItems } from '../../atoms';

const dropdownPill = css({
  display: 'flex',
  alignItems: 'center',
});

export interface DropdownEditorProps {
  children?: ReactNode;
  value?: string;
  type?: CellValueType;
  parentType?: 'table' | 'input';
  onChangeValue: (value: string | undefined) => void;
  /* The category this editor will use */
  category?: TableHeaderCategory;
  /* Currently selected result from category */
  dropdownResult?: Result.Result;
  onAddOption?: (newOption: string) => void;
  element?: TableCellElement;
}

export const DropdownEditor: FC<DropdownEditorProps> = ({
  children,
  onChangeValue,
  onAddOption,
  dropdownResult,
  category,
  element,
}) => {
  const [open, setOpen] = useState(false);

  const dropdownGroups = useMemo(
    () =>
      category?.categoryItems.map(
        (i): SelectItems => ({
          item: i.value,
        })
      ),
    [category?.categoryItems]
  );

  return (
    <div contentEditable={false} aria-roledescription="dropdown-editor">
      <DropdownMenu
        open={open}
        isReadOnly={false}
        setOpen={setOpen}
        groups={dropdownGroups || []}
        isEditingAllowed={true}
        addOption={onAddOption}
        onExecute={(i) => {
          const id = category?.categoryItems.find((v) => v.value === i.item);
          if (!id) return;
          onChangeValue(getExprRef(id.id));
          setOpen(false);
        }}
      >
        <div onClick={() => setOpen(!open)} css={dropdownPill}>
          {dropdownResult && (
            <CodeResult
              {...dropdownResult}
              variant="inline"
              element={element}
            />
          )}
          <div css={{ width: 16, height: 16, marginLeft: 'auto' }}>
            <Caret variant={open ? 'up' : 'down'} />
          </div>
          <div css={{ display: 'none' }}>{children}</div>
        </div>
      </DropdownMenu>
    </div>
  );
};
