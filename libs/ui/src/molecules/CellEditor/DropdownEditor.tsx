import { FC, ReactNode, useState } from 'react';
import { CellValueType } from '@decipad/editor-types';
import { Result } from '@decipad/computer';
import { CodeResult, DropdownMenu } from '../../organisms';

export interface DropdownEditorPros {
  children?: ReactNode;
  value?: string;
  type?: CellValueType;
  parentType?: 'table' | 'input';
  onChangeValue: (value: string | undefined) => void;
  dropdownOptions?: Array<{ id: string; value: string }>;
  dropdownResult?: Result.Result;
}

export const DropdownEditor: FC<DropdownEditorPros> = ({
  children,
  onChangeValue,
  dropdownResult,
  dropdownOptions,
}) => {
  const [open, setOpen] = useState(false);
  return (
    <div contentEditable={false} data-testid="dropdown-editor">
      <DropdownMenu
        open={open}
        isReadOnly={true}
        setOpen={setOpen}
        items={dropdownOptions?.map((v) => ({ item: v.value })) || []}
        onExecute={(i) => {
          const id = dropdownOptions?.find((v) => v.value === i);
          if (!id) return;
          onChangeValue(id.id);
          setOpen(false);
        }}
      >
        <div
          onClick={() => setOpen(!open)}
          css={{ textAlign: 'left', minHeight: '16px' }}
        >
          {dropdownResult && (
            <CodeResult {...dropdownResult} variant="inline" />
          )}
          <div css={{ display: 'none' }}>{children}</div>
        </div>
      </DropdownMenu>
    </div>
  );
};
