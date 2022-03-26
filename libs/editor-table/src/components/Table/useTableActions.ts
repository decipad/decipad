import { TableElement } from '@decipad/editor-types';
import { useCallback } from 'react';
import { Transforms } from 'slate';
import { ReactEditor } from 'slate-react';

interface UseTableActionsReturn {
  onChangeVariableName: (newVarName: string) => void;
}

export const useTableActions = (
  editor: ReactEditor,
  element: TableElement
): UseTableActionsReturn => {
  const onChangeVariableName = useCallback(
    (variableName: string) => {
      const path = ReactEditor.findPath(editor, element);
      Transforms.setNodes<TableElement>(editor, { variableName }, { at: path });
    },
    [editor, element]
  );

  return { onChangeVariableName };
};
