import { FC, ReactNode, useMemo, useState } from 'react';
import {
  CellValueType,
  ELEMENT_VARIABLE_DEF,
  useTEditorRef,
} from '@decipad/editor-types';
import { useComputer } from '@decipad/react-contexts';
import { assertElementType } from '@decipad/editor-utils';
import { CodeResult, DropdownMenu } from '../../organisms';

export interface DropdownEditorPros {
  children?: ReactNode;
  value?: string;
  type?: CellValueType;
  parentType?: 'table' | 'input';
  onChangeValue: (value: string | undefined) => void;
}

export const DropdownEditor: FC<DropdownEditorPros> = ({
  children,
  onChangeValue,
  type,
  value = '',
}) => {
  const [open, setOpen] = useState(false);
  const computer = useComputer();
  const editor = useTEditorRef();

  const result = computer.getBlockIdResult$.use(value)?.result;

  const dropdownOptions = useMemo(() => {
    if (!type || type.kind !== 'dropdown') return [];

    const dropdown = editor.children.find((child) => child.id === type.id);
    assertElementType(dropdown, ELEMENT_VARIABLE_DEF);
    if (dropdown.variant !== 'dropdown') return [];

    return dropdown.children[1].options;
  }, [type, editor.children]);

  return (
    <div contentEditable={false}>
      <DropdownMenu
        open={open}
        isReadOnly={true}
        setOpen={setOpen}
        items={dropdownOptions.map((v) => ({ item: v.value }))}
        onExecute={(i) => {
          const id = dropdownOptions.find((v) => v.value === i);
          if (!id) return;
          onChangeValue(id.id);
          setOpen(false);
        }}
      >
        <div
          onClick={() => setOpen(!open)}
          css={{ textAlign: 'left', minHeight: '16px' }}
        >
          {result && <CodeResult {...result} variant="inline" />}
          <div css={{ display: 'none' }}>{children}</div>
        </div>
      </DropdownMenu>
    </div>
  );
};
