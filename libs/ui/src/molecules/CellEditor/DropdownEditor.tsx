import { FC, ReactNode, useState } from 'react';
import { DropdownMenu } from '../../organisms';
import { CellValueType } from '@decipad/editor-types';

export interface DropdownEditorPros {
  children?: ReactNode;
  value?: string;
  type?: CellValueType;
  parentType?: 'table';
  onChangeValue: (value: string | undefined) => void;
}

export const DropdownEditor: FC<DropdownEditorPros> = ({
  children,
  onChangeValue,
  type,
}) => {
  if (type?.kind !== 'dropdown') {
    throw new Error("Dropdown Editor should only handle type dropdown");
  }

  const [open, setOpen] = useState(false);

  return (
    <div contentEditable={false} onClick={() => setOpen(!open)}>
      <DropdownMenu
        open={open}
        isReadOnly={true}
        dropdownOpen={setOpen}
        items={type.options.map(v => ({
          item: v,
        }))}
        onExecute={(i) => {
          onChangeValue(i);
        }}
      />
      {children}
    </div>
  );
};
