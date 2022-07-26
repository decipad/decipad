import React, { PropsWithChildren, useCallback, useState } from 'react';
import {
  EditingBubble,
  EditorBubblesContext,
  useResult,
} from '@decipad/react-contexts';
import { organisms } from '@decipad/ui';

type BubbleEditorProps = PropsWithChildren<{}>;

export const BubbleEditor: React.FC<BubbleEditorProps> = ({ children }) => {
  const [editing, setEditingPlain] = useState<EditingBubble>();

  const blockId = editing?.blockId || '';

  const result = useResult(blockId);
  const codeResult = result?.results?.[0];

  const setEditing = useCallback(
    (value: EditingBubble) => {
      setEditingPlain(undefined);
      setTimeout(() => setEditingPlain(value), 0);
    },
    [setEditingPlain]
  );

  return (
    <EditorBubblesContext.Provider value={{ editing, setEditing, codeResult }}>
      {children}

      {editing && (
        <organisms.BubbleEditor
          defaultExpr={editing.expression}
          defaultName={editing.variableName}
          onChangeName={(variableName) => {
            setEditingPlain((old) => (!old ? old : { ...old, variableName }));
            editing.updateValue(`${variableName} = ${editing.expression}`);
          }}
          onChangeExpr={(expression) => {
            setEditingPlain((old) => (!old ? old : { ...old, expression }));
            editing.updateValue(`${editing.variableName} = ${expression}`);
          }}
          onClose={() => setEditingPlain(undefined)}
        />
      )}
    </EditorBubblesContext.Provider>
  );
};
