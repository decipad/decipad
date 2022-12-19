import { FC, ReactNode, useMemo, useState } from 'react';
import { CellValueType } from '@decipad/editor-types';
import { useComputer } from '@decipad/react-contexts';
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
  const result = computer.getBlockIdResult$.use(value)?.result;

  const dropdownOptions = useMemo(() => {
    if (!type || type.kind !== 'dropdown') return [];
    return type.options.map((v) => ({ item: v.value }));
  }, [type]);

  return (
    <div contentEditable={false}>
      <DropdownMenu
        open={open}
        isReadOnly={true}
        setOpen={setOpen}
        items={dropdownOptions}
        onExecute={(i) => {
          onChangeValue(i);
          setOpen(false);
        }}
      >
        <div
          onClick={() => setOpen(!open)}
          css={{ textAlign: 'left', height: 24 }}
        >
          {result && <CodeResult {...result} variant="inline" />}
          <div css={{ display: 'none' }}>{children}</div>
        </div>
      </DropdownMenu>
    </div>
  );
};
