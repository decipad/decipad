import React, { PropsWithChildren, useState } from 'react';
import { EditingBubble, EditorBubblesContext, useResult } from '@decipad/react-contexts';
import { organisms } from '@decipad/ui';

type BubbleEditorProps = PropsWithChildren<{}>;

export const BubbleEditor: React.FC<BubbleEditorProps> = ({ children }) => {
  const [editing, setEditing] = useState<EditingBubble>();

  const blockId = editing?.blockId || '';

  const result = useResult(blockId);
  const codeResult = result?.results?.[0];

  return (
    <EditorBubblesContext.Provider value={{ editing, setEditing, codeResult }}>
      {children}

      {editing && (
        <organisms.BubbleEditor
          defaultValue={editing.initialValue}
          onChange={(value) => editing.updateValue(value)}
          onClose={() => setEditing(undefined)}
        />
      )}
    </EditorBubblesContext.Provider>
  );
};
