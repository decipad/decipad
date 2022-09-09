import { CellValueType } from '@decipad/editor-types';
import { FC, ReactNode, useMemo } from 'react';
import { BooleanEditor } from './BooleanEditor';
import { DateEditor } from './DateEditor';

const editorComponents: Record<string, FC<CellEditorProps>> = {
  boolean: BooleanEditor,
  date: DateEditor,
};

interface CellEditorProps {
  open?: boolean;
  children: ReactNode;
  type?: CellValueType;
  value?: string;
  onChangeValue?: (
    value: string | undefined // only booleans for now
  ) => void;
}

export const CellEditor: FC<CellEditorProps> = ({
  open,
  value,
  type,
  onChangeValue,
  children,
}) => {
  const EditorComponent = useMemo(
    () => type && editorComponents[type?.kind],
    [type]
  );

  return EditorComponent ? (
    <EditorComponent
      open={open}
      type={type}
      value={value}
      onChangeValue={onChangeValue}
    >
      {children}
    </EditorComponent>
  ) : (
    <>{children}</>
  );
};
